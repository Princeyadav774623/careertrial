const assert = require("node:assert/strict");
const { stripTypeScriptTypes } = require("node:module");
const { readFileSync } = require("node:fs");
async function load(name) {
  const code = stripTypeScriptTypes(
    readFileSync("src/sims/swe/" + name + ".ts", "utf8"),
  );
  return import(
    "data:text/javascript;base64," + Buffer.from(code).toString("base64")
  );
}
(async () => {
  const { score } = await load("scoring");
  function check(type, actions, seconds, expected) {
    const a = { facts: [], total: 4, passes: 0, ...actions };
    const result = score(
      { id: type, type, skills: [] },
      a,
      seconds,
      3,
      "Completed.",
    );
    assert.equal(result.score, expected);
    assert.equal(result.hintsUsed, 3);
  }
  check("spot_bug", { wrong: 9 }, 1, 20);
  check("spot_bug", { wrong: 0 }, 1, 100);
  check("pm_message", { facts: [0, 2] }, 1, 50);
  check("code_task", { passes: 2 }, 59, 60);
  check("code_task", { passes: 2 }, 60, 50);
  check("incident_decision", { deploy: 482, fix: "Hotfix" }, 89, 100);
  check("incident_decision", { deploy: 482, fix: "Rollback" }, 90, 80);
  const { grade } = await load("team");
  global.fetch = async () => Response.json({ text: "" });
  assert.equal(
    (
      await grade(
        "Checkout failed.\nPayment timeout.\nOrders failed.",
        "Rollback",
      )
    ).score,
    35,
  );
  global.fetch = async (url, { body }) => {
    assert.equal(url, "/api/llm");
    assert.equal(JSON.parse(body).json, true);
    return Response.json({
      text: JSON.stringify({ score: 78, note: "Reported impact." }),
    });
  };
  assert.equal((await grade("Update", "Hotfix")).score, 78);
  console.log("Scoring and rubric checks passed");
})();
