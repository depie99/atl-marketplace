// Regression tests for the #174 task-class ceiling refusal message: a refusal
// backed by a real ceiling comparison must name the binding task class, its
// ceiling, and the required level, while guardDenial keeps the AtlPolicyError
// shape and preserves explicit alternate codes.
//
// The fixtures are synthetic class names and unequal levels on purpose: the
// formatter is a pure message builder, and unequal levels catch swapped
// labels while the distinct names catch hard-coded classes or levels.
//
// node --test deepseek/dsh/test/refusal_message_test.mjs   (Node 22, no deps)

import test from "node:test";
import assert from "node:assert/strict";

import { guardDenial, ceilingRefusalMessage } from "../../plugins/atl-trust-host.mjs";

test("TC-RM-001: the per-path ceiling refusal names the class and both levels", () => {
  const denial = guardDenial(ceilingRefusalMessage("fixture_path", 1, 2));
  assert.equal(denial.reason,
    "ATL's fixture_path ceiling L1 does not delegate this action. This action requires L2.");
  assert.deepEqual(denial.info, { name: "AtlPolicyError", code: "ATL_TOOL_CEILING" });
});

test("TC-RM-002: the generic ceiling refusal names the class and both levels", () => {
  const denial = guardDenial(ceilingRefusalMessage("fixture_general", 0, 1));
  assert.equal(denial.reason,
    "ATL's fixture_general ceiling L0 does not delegate this action. This action requires L1.");
  assert.deepEqual(denial.info, { name: "AtlPolicyError", code: "ATL_TOOL_CEILING" });
});

test("TC-RM-003: a different class stays in the message instead of a hard-coded one", () => {
  const denial = guardDenial(ceilingRefusalMessage("fixture_other", 1, 2));
  assert.equal(denial.reason,
    "ATL's fixture_other ceiling L1 does not delegate this action. This action requires L2.");
  assert.deepEqual(denial.info, { name: "AtlPolicyError", code: "ATL_TOOL_CEILING" });
});

test("TC-RM-004: an explicit alternate code preserves the supplied reason and code", () => {
  const denial = guardDenial("Fixture message.", "FIXTURE_OTHER_CODE");
  assert.equal(denial.reason, "Fixture message.");
  assert.deepEqual(denial.info, { name: "AtlPolicyError", code: "FIXTURE_OTHER_CODE" });
});
