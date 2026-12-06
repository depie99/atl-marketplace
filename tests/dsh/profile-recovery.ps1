$ErrorActionPreference = 'Continue'

function Invoke-Dsh([string[]]$DshArgs) {
  $output = (& $env:ATL_DSH_CLI @DshArgs 2>&1 | Out-String)
  if ($LASTEXITCODE -ne 0) { throw "DSH profile command failed ($LASTEXITCODE): $output" }
}
function Get-Hash([string]$Path) {
  $sha = [System.Security.Cryptography.SHA256]::Create()
  try {
    $stream = [System.IO.File]::OpenRead($Path)
    try { return ([System.BitConverter]::ToString($sha.ComputeHash($stream))).Replace('-', '') }
    finally { $stream.Dispose() }
  } finally { $sha.Dispose() }
}
function Assert-PluginVersion([string]$Expected) {
  $manifest = Get-Content -LiteralPath (Join-Path $profilePath 'node_modules/@depie99/atl-plugin/package.json') -Raw | ConvertFrom-Json
  if ($manifest.version -ne $Expected) { throw "Expected ATL $Expected; found $($manifest.version)." }
}

if (-not (Test-Path -LiteralPath $env:ATL_OLD_ARCHIVE) -or -not (Test-Path -LiteralPath $env:ATL_CANDIDATE_ARCHIVE)) {
  throw 'Both local package archives are required.'
}
$profileName = 'atl-recovery-drill'
$profilePath = Join-Path $env:DSH_HOME "profiles/$profileName"
$backupPath = $env:ATL_BACKUP_PATH
if (Test-Path -LiteralPath $profilePath) { throw 'Disposable profile already exists; refusing to overwrite it.' }
if ((Resolve-Path -LiteralPath $env:DSH_HOME).Path -notlike "$env:TEMP\atl-dsh-profile-recovery-*") {
  throw 'DSH_HOME must be the generated disposable test home.'
}

Invoke-Dsh @('--profile', $profileName, '--from-default-profile', 'web', '--dump-config')
$dataDir = Join-Path $profilePath 'atl-recovery-fixtures'
New-Item -ItemType Directory -Path $dataDir -Force | Out-Null
$credentialFixture = Join-Path $dataDir 'credentials.json'
$workspaceFixture = Join-Path $dataDir 'workspace.json'
$patchFixture = Join-Path $profilePath 'cordis.patch.yml'
Set-Content -LiteralPath $credentialFixture -Value '{"fixture":"not-a-real-credential"}' -NoNewline
Set-Content -LiteralPath $workspaceFixture -Value '{"fixture":"disposable-workspace"}' -NoNewline
Set-Content -LiteralPath $patchFixture -Value '[]' -NoNewline
$before = @{
  credentials = Get-Hash $credentialFixture
  workspace = Get-Hash $workspaceFixture
  patch = Get-Hash $patchFixture
}

Invoke-Dsh @('plugin', '--profile', $profileName, 'add', $env:ATL_OLD_ARCHIVE)
Assert-PluginVersion '0.6.24'
Copy-Item -LiteralPath $profilePath -Destination $backupPath -Recurse
if (-not (Test-Path -LiteralPath (Join-Path $backupPath 'node_modules/@depie99/atl-plugin/package.json'))) {
  throw 'Backup omitted the installed plugin.'
}

Invoke-Dsh @('plugin', '--profile', $profileName, 'add', $env:ATL_CANDIDATE_ARCHIVE)
Assert-PluginVersion '0.6.25-native.8'
if ((Get-Hash $credentialFixture) -ne $before.credentials -or
    (Get-Hash $workspaceFixture) -ne $before.workspace -or
    (Get-Hash $patchFixture) -ne $before.patch) {
  throw 'Upgrade changed disposable profile data.'
}

# Simulate a failed post-upgrade validation, then restore the complete profile
# backup while DSH is stopped. This is the documented rollback procedure.
Set-Content -LiteralPath $credentialFixture -Value 'damaged fixture' -NoNewline
Set-Content -LiteralPath $patchFixture -Value '# damaged fixture' -NoNewline
Remove-Item -LiteralPath $profilePath -Recurse -Force
Copy-Item -LiteralPath $backupPath -Destination $profilePath -Recurse
Assert-PluginVersion '0.6.24'
if ((Get-Hash $credentialFixture) -ne $before.credentials -or
    (Get-Hash $workspaceFixture) -ne $before.workspace -or
    (Get-Hash $patchFixture) -ne $before.patch) {
  throw 'Backup restore did not recover all disposable profile data.'
}
Invoke-Dsh @('--profile', $profileName, '--dump-config')
Write-Output 'PASS disposable DSH 0.6.24 to 0.6.25-native.8 upgrade, profile backup, and restore.'
