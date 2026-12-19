const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME });
  try {
    const p = await browser.newPage();
    p.setDefaultTimeout(6000);
    const errors = [],
      events = [];
    p.on("pageerror", (e) => errors.push(String(e)));
    p.on("console", async (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 160));
      if (m.type() === "info" && m.args()[0])
        events.push(
          await m
            .args()[0]
            .jsonValue()
            .catch(() => null),
        );
    });
    await p.goto("http://127.0.0.1:3000/dev/swe", { timeout: 60000 });
    const click = (s) => p.getByText(s, { exact: true }).first().click();
    const level = (i) => p.getByLabel("Scenario").selectOption(String(i));
    const start = () => click("Start shift");
    const end = async () => {
      await click("Finish day");
      await p
        .getByText(/ complete$/)
        .first()
        .waitFor();
    };
    async function incident() {
      await click("Inspect Metrics");
      await click("Inspect Logs");
      await p.getByLabel("Log level").selectOption("ERROR");
      await p.getByLabel("Search logs").fill("timeout");
      await p
        .getByText(/Payment timeout after/)
        .first()
        .waitFor();
      await click("Inspect Deploys");
      await p
        .getByText(/#482 ·/)
        .first()
        .click();
      await p
        .getByText(/PAYMENT_TIMEOUT_MS/)
        .first()
        .waitFor();
      await click("Identify the cause");
      await p.getByLabel("Cause").selectOption("482");
      await click("Rollback");
      await click("Apply fix");
      await p.getByText("Logs", { exact: true }).last().click();
      await p
        .getByText(/Checkout recovered/)
        .first()
        .waitFor();
      await p
        .locator("textarea")
        .fill("Orders failing\nRolled back\nMonitor errors");
      await click("Send three lines");
      await end();
    }
    async function pm() {
      for (const q of [
        "What is the base time?",
        "How much per item?",
        "What if the cart is empty?",
        "What format should I return?",
      ])
        await click(q);
      await p.getByText("4 of 4 requirements found").waitFor();
      await click("Save brief");
    }
    async function build(loop = false) {
      await p.locator(".monaco-editor").first().waitFor();
      async function test(body) {
        await p.evaluate(
          (body) =>
            window.monaco.editor
              .getModels()[0]
              .setValue("function estimate(items){" + body + "}"),
          body,
        );
        await click("Run tests");
      }
      if (loop) {
        await test("while(true){}");
        await p
          .getByText(/Stopped after/)
          .first()
          .waitFor();
      }
      await test("return items ? 25+5*items : 0");
      await click("Continue");
    }
    async function review() {
      await p
        .getByText(/return items \? 25/)
        .first()
        .waitFor();
      await click("Reply / resolve");
      await click("Reply / resolve");
      await click("Check CI");
      await p.getByText(/Test failed ·/).waitFor();
      await build();
    }
    async function deploy(blind = false) {
      if (blind) await p.getByText("Tests", { exact: true }).last().click();
      await click("Deploy to 10%");
      if (!blind) {
        await click("Watch metrics");
        await p.getByText("Metrics checked").waitFor({ timeout: 10000 });
      }
      await p.locator("[type=range]").press("End");
      await click("Promote to 100%");
      await click("Finish deployment");
    }
    try {
      await start();
      await incident();
      console.log("incident ok");
      await level(0);
      await start();
      await p.getByRole("button", { name: /Hint/ }).click();
      await p
        .getByText(/const price = order/)
        .first()
        .click();
      await p
        .getByText("bill = bill + discount;", { exact: false })
        .first()
        .click();
      await click("Continue");
      await end();
      console.log("first ok");
      await level(1);
      await start();
      await pm();
      await build(true);
      await end();
      console.log("feature ok");
      await level(3);
      await start();
      await review();
      await deploy();
      await end();
      console.log("deploy ok");
      await level(4);
      await start();
      await pm();
      await end();
      await click("Tuesday");
      await start();
      await build();
      await end();
      await click("Wednesday");
      await start();
      await p
        .getByRole("alert")
        .filter({ hasText: "Orders failing" })
        .waitFor({ timeout: 18000 });
      await incident();
      await click("Thursday");
      await start();
      await review();
      await end();
      await click("Friday");
      await start();
      await deploy(true);
      await p.locator("textarea").fill("Watch error rates early.");
      await end();
      const completed = events.filter((e) => e?.kind === "completed");
      if (completed.length !== 36)
        throw Error("Missing or duplicate completions: " + completed.length);
      for (const task of completed) {
        const group = events.filter(
          (e) =>
            e?.scenarioId === task.scenarioId &&
            e?.sessionId === task.sessionId &&
            e?.eventId === task.eventId,
        );
        if (
          group.filter((e) => e.kind === "started").length !== 1 ||
          !group.some((e) => e.kind === "action")
        )
          throw Error("Telemetry " + task.eventId);
        if (
          task.data?.score !== undefined &&
          !(task.data.score >= 0 && task.data.score <= 100)
        )
          throw Error("Score " + task.eventId);
      }
      const scored = completed.filter((t) => typeof t.data?.score === "number");
      if (scored.length !== 15) throw Error("Result count " + scored.length);
      const bug = scored.find((e) => e.eventId === "spot_bug");
      if (bug.data.score !== 80 || bug.data.hintsUsed !== 1)
        throw Error("Wrong tap or hint");
      const canary = scored
        .filter((t) => t.eventId === "canary_deploy")
        .map((t) => t.data.score);
      if (canary.join() !== "100,50") throw Error("Canary scores " + canary);
      console.log("week and telemetry ok");
      await p.setViewportSize({ width: 375, height: 800 });
      await level(2);
      await click("Logs");
      await p.getByText("No recent logs.").waitFor();
      await click("Code");
      await start();
      await click("Inspect Logs");
      await click("Code");
      if (await p.evaluate(() => document.documentElement.scrollWidth > 375))
        throw Error("overflow");
      console.log(
        "phone ok",
        events.filter((e) => e?.kind === "completed").length,
      );
      if (errors.length) throw Error("console errors");
    } finally {
      console.log(errors.slice(0, 4));
    }
  } finally {
    await browser.close();
  }
})();
