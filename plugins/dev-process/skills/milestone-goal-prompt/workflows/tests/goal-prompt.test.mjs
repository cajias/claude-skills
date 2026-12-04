import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { runWorkflow, stripMetaBlock } from "./harness.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = path.join(HERE, "..", "goal-prompt.js");

const baseArgs = { repo: "owner/proj", milestone: "1" };

const ISSUES = {
  milestoneTitle: "Local end-to-end verification backbone",
  issues: [
    { number: "22", title: "Wire the harness", summary: "s", labels: [] },
    { number: "23", title: "Add the probe", summary: "s", labels: [] },
  ],
};
const VERIFY = {
  command: "cargo xtask e2e",
  justification: "real runner; scripts/e2e-test.sh cannot fail",
  canFail: true,
  rejected: ["scripts/e2e-test.sh"],
};
const analysisFor = (n) => ({
  number: n,
  title: `Issue ${n}`,
  intent: "do the thing",
  bddScenario: { given: "g", when: "w", then: "t" },
  dependsOn: [],
  blocked: false,
});
const directive = (text = "D") => ({ directive: text, charCount: text.length });

/**
 * Route a mocked agent call by its label. `critics` is consulted per round so
 * a test can make the panel dirty then clean.
 */
function router({ critics = () => ({ findings: [] }), issues = ISSUES } = {}) {
  let round = 0;
  const perRound = new Map();
  return (prompt, opts) => {
    const label = (opts && opts.label) || "";
    if (label === "survey:issues") return issues;
    if (label === "survey:verify-cmd") return VERIFY;
    if (label.startsWith("analyze:#")) {
      return analysisFor(label.split("#")[1]);
    }
    if (label === "assemble:directive") return directive();
    if (label.startsWith("critic:")) {
      const lens = label.split(":")[1];
      // Count a round once all three lenses for it have been served.
      const n = perRound.get(lens) || 0;
      perRound.set(lens, n + 1);
      round = Math.max(round, n + 1);
      return critics(n + 1, lens);
    }
    if (label.startsWith("revise:")) return directive("D-revised");
    return null;
  };
}

test("meta declares name, description and four phases", async () => {
  const raw = await readFile(SCRIPT, "utf8");
  const metaSrc = raw.slice(0, raw.indexOf("};") + 2);
  assert.match(metaSrc, /export const meta = \{/);
  assert.match(metaSrc, /name: "milestone-goal-prompt"/);
  assert.match(metaSrc, /description:/);
  for (const p of ["Survey", "Analyze", "Assemble", "Verify"]) {
    assert.ok(metaSrc.includes(`"${p}"`), `meta.phases missing ${p}`);
  }
  // Pure literal: no interpolation or spread inside the meta block.
  assert.ok(!/\$\{|\.\.\./.test(metaSrc), "meta must be a pure literal");
});

test("stripping meta leaves a runnable body", async () => {
  const raw = await readFile(SCRIPT, "utf8");
  const stripped = stripMetaBlock(raw);
  assert.ok(!stripped.includes("export const meta"));
  assert.ok(stripped.includes("phase("));
});

test("missing args throws an informative error naming what to pass", async () => {
  for (const args of [undefined, {}, { repo: "o/p" }, { milestone: "1" }]) {
    const { error } = await runWorkflow({ scriptPath: SCRIPT, args });
    assert.ok(error, `expected a throw for args=${JSON.stringify(args)}`);
    assert.match(error.message, /requires args \{repo, milestone\}/);
    assert.match(error.message, /Invoke as: Workflow\(/);
  }
});

test("accepts a JSON-string args payload", async () => {
  const { error } = await runWorkflow({
    scriptPath: SCRIPT,
    args: JSON.stringify(baseArgs),
    mockAgent: router(),
  });
  assert.equal(error, null);
});

test("clean panel converges after two dry rounds without revising", async () => {
  const { result, error, logs } = await runWorkflow({
    scriptPath: SCRIPT,
    args: baseArgs,
    mockAgent: router(),
  });
  assert.equal(error, null);
  assert.equal(result.rounds, 2, "two dry rounds should stop the loop");
  assert.equal(result.findingsApplied, 0);
  assert.equal(result.converged, true);
  assert.equal(result.directive, "D");
  assert.ok(logs.some((l) => /dry streak 2\/2/.test(l)));
});

test("a dirty round revises, then two dry rounds stop the loop", async () => {
  const { result, error } = await runWorkflow({
    scriptPath: SCRIPT,
    args: baseArgs,
    mockAgent: router({
      critics: (round, lens) =>
        round === 1 && lens === "completeness"
          ? {
              findings: [
                {
                  summary: "DoD gate missing lint",
                  severity: "blocking",
                  fix: "add lint",
                },
              ],
            }
          : { findings: [] },
    }),
  });
  assert.equal(error, null);
  assert.equal(result.rounds, 3, "1 dirty + 2 dry");
  assert.equal(result.findingsApplied, 1);
  assert.equal(result.converged, true);
  assert.equal(result.directive, "D-revised");
});

test("a repeated finding is deduped so the loop still converges", async () => {
  const same = {
    findings: [{ summary: "Same gap", severity: "advisory", fix: "f" }],
  };
  const { result, error } = await runWorkflow({
    scriptPath: SCRIPT,
    args: baseArgs,
    mockAgent: router({ critics: () => same }),
  });
  assert.equal(error, null);
  // Round 1 is new; rounds 2-3 are the identical finding, deduped to dry.
  assert.equal(result.rounds, 3);
  assert.equal(result.findingsApplied, 1, "the repeat must not re-apply");
  assert.equal(result.converged, true);
});

test("persistently NEW findings hit the 4-round cap and report non-convergence", async () => {
  let n = 0;
  const { result, error, logs } = await runWorkflow({
    scriptPath: SCRIPT,
    args: baseArgs,
    mockAgent: router({
      critics: () => ({
        findings: [
          {
            summary: `distinct gap ${(n += 1)}`,
            severity: "blocking",
            fix: "f",
          },
        ],
      }),
    }),
  });
  assert.equal(error, null);
  assert.equal(result.rounds, 4, "hard cap");
  assert.equal(result.converged, false);
  assert.ok(logs.some((l) => /4-round cap/.test(l)));
});

test("an empty milestone returns early without assembling", async () => {
  const { result, error, phases } = await runWorkflow({
    scriptPath: SCRIPT,
    args: baseArgs,
    mockAgent: router({ issues: { milestoneTitle: "Empty", issues: [] } }),
  });
  assert.equal(error, null);
  assert.equal(result.directive, null);
  assert.deepEqual(result.issues, []);
  assert.equal(result.rounds, 0);
  assert.ok(!phases.includes("Assemble"), "must not reach Assemble");
});

test("a failed survey throws rather than emitting a hollow directive", async () => {
  const { error } = await runWorkflow({
    scriptPath: SCRIPT,
    args: baseArgs,
    mockAgent: (prompt, opts) =>
      (opts && opts.label) === "survey:issues" ? null : VERIFY,
  });
  assert.ok(error);
  assert.match(error.message, /Survey failed/);
});

test("issue count over the cap is logged, never silently truncated", async () => {
  const many = {
    milestoneTitle: "Big",
    issues: Array.from({ length: 5 }, (_, i) => ({
      number: String(i + 1),
      title: `t${i + 1}`,
    })),
  };
  const { result, error, logs } = await runWorkflow({
    scriptPath: SCRIPT,
    args: { ...baseArgs, config: { maxIssues: 2 } },
    mockAgent: router({ issues: many }),
  });
  assert.equal(error, null);
  assert.equal(result.issues.length, 2);
  assert.ok(
    logs.some((l) => /exceeds cap 2/.test(l) && /NOT\s+covered/.test(l)),
    "truncation must be logged as incomplete coverage",
  );
});

test("blocked issues are surfaced in the result", async () => {
  const { result, error } = await runWorkflow({
    scriptPath: SCRIPT,
    args: baseArgs,
    mockAgent: (prompt, opts) => {
      const label = (opts && opts.label) || "";
      if (label === "survey:issues") return ISSUES;
      if (label === "survey:verify-cmd") return VERIFY;
      if (label === "analyze:#22")
        return {
          ...analysisFor("22"),
          blocked: true,
          blockedReason: "needs #24",
        };
      if (label === "analyze:#23") return analysisFor("23");
      if (label === "assemble:directive") return directive();
      if (label.startsWith("critic:")) return { findings: [] };
      return null;
    },
  });
  assert.equal(error, null);
  assert.deepEqual(result.blocked, [{ number: "22", reason: "needs #24" }]);
});

test("a critic that fails to report is called out as unverified", async () => {
  const { error, logs } = await runWorkflow({
    scriptPath: SCRIPT,
    args: baseArgs,
    mockAgent: (prompt, opts) => {
      const label = (opts && opts.label) || "";
      if (label === "critic:correctness") return null;
      return router()(prompt, opts);
    },
  });
  assert.equal(error, null);
  assert.ok(
    logs.some((l) => /UNVERIFIED, not clean/.test(l)),
    "a dead critic must not read as a clean lens",
  );
  assert.ok(
    logs.some((l) => /streak does not advance/.test(l)),
    "an unverified lens must not buy a dry round",
  );
});

test("a permanently dead critic never converges, even with the others clean", async () => {
  const { result, error } = await runWorkflow({
    scriptPath: SCRIPT,
    args: baseArgs,
    mockAgent: (prompt, opts) => {
      const label = (opts && opts.label) || "";
      if (label === "critic:correctness") return null;
      return router()(prompt, opts);
    },
  });
  assert.equal(error, null);
  assert.equal(
    result.converged,
    false,
    "unverified lens must block convergence",
  );
  assert.equal(result.rounds, 4, "should exhaust the cap instead");
});

test("the workflow never reaches for forbidden sandbox APIs", async () => {
  const raw = await readFile(SCRIPT, "utf8");
  for (const bad of [
    "Date.now",
    "Math.random",
    "new Date",
    "require(",
    "readFile",
  ]) {
    assert.ok(!raw.includes(bad), `workflow must not use ${bad}`);
  }
});

// The close-out only survives compression because BOTH the must-retain list and
// the completeness lens carry it. Assert the prompts the workflow actually sent
// (the harness records every one) rather than scraping the source — a source
// scan has to re-simulate string concatenation and fails open when a sentinel
// moves. Both sites read from one CLOSE_OUT constant, so this also pins that.
test("both prompt sites carry the automation-recommender close-out", async () => {
  const { error, agentCalls } = await runWorkflow({
    scriptPath: SCRIPT,
    args: baseArgs,
    mockAgent: router(),
  });
  assert.equal(error, null);

  const promptFor = (label) => {
    const call = agentCalls.find((c) => c.opts && c.opts.label === label);
    assert.ok(call, `no agent call labelled ${label}`);
    return call.prompt;
  };

  for (const label of ["assemble:directive", "critic:completeness"]) {
    const prompt = promptFor(label);
    // Each string pins a clause that can be weakened independently: the fully
    // namespaced command (a bare skill name still passes under the wrong
    // plugin), the unconditional trigger, the adopt-only restriction, the
    // no-auto-install rule, the profiler framing, and the missing-skill path.
    for (const required of [
      "/claude-code-setup:claude-automation-recommender",
      "after the gate is green",
      "candidate guards",
      "adopt only what guards",
      "Never auto-install",
      "read-only repo profiler",
      "available-skills listing",
    ]) {
      assert.ok(
        prompt.includes(required),
        `${label} prompt must carry "${required}"`,
      );
    }
  }
});

// The gate enumerates commands the loop must run, so both sites have to name
// the SAME resolvable ones. They drifted before: the lens asked about a bare
// `/ponytail` while the gate required `/ponytail:ponytail`, so a directive
// using either passed, and `/security-audit` named a command that resolves
// nowhere — a gate row that can never go green.
test("both prompt sites name the same resolvable gate commands", async () => {
  const { error, agentCalls } = await runWorkflow({
    scriptPath: SCRIPT,
    args: baseArgs,
    mockAgent: router(),
  });
  assert.equal(error, null);

  for (const label of ["assemble:directive", "critic:completeness"]) {
    const prompt = agentCalls.find((c) => c.opts && c.opts.label === label)
      .prompt;
    for (const required of [
      "/code-review",
      "/security-review",
      "/ponytail:ponytail",
    ]) {
      assert.ok(
        prompt.includes(required),
        `${label} prompt must name ${required}`,
      );
    }
    // The retired name and the un-namespaced form must not come back.
    assert.ok(
      !prompt.includes("/security-audit"),
      `${label} names /security-audit, which resolves to no skill`,
    );
    assert.ok(
      !/\/ponytail(?!:)/.test(prompt),
      `${label} uses a bare /ponytail; the gate requires /ponytail:ponytail`,
    );
  }
});

// The gate's build/test/lint rows must come from the target repo. This skill
// was extracted from a Rust workspace, and those literals leaked into the
// normative text once already — a `cargo` row in a Python repo is a gate row
// that can never go green. Only the completeness lens can catch it, so pin the
// prompt that asks, then prove the finding reaches the reviser.
test("a gate row naming a foreign toolchain is flagged and revised", async () => {
  const finding = {
    summary: "DoD gate names cargo commands in a repo with no Cargo.toml",
    severity: "blocking",
    fix: "fill the build/test/lint rows from this repo's own build files",
  };
  const { result, error, agentCalls } = await runWorkflow({
    scriptPath: SCRIPT,
    args: baseArgs,
    mockAgent: router({
      critics: (round, lens) =>
        round === 1 && lens === "completeness"
          ? { findings: [finding] }
          : { findings: [] },
    }),
  });
  assert.equal(error, null);
  assert.equal(result.findingsApplied, 1);
  assert.equal(result.directive, "D-revised");

  const lens = agentCalls.find(
    (c) => c.opts && c.opts.label === "critic:completeness",
  ).prompt;
  assert.match(
    lens,
    /THIS repo's real commands/,
    "the completeness lens must ask whether the gate rows are this repo's",
  );
  const revise = agentCalls.find(
    (c) => c.opts && c.opts.label === "revise:round-1",
  ).prompt;
  assert.ok(revise.includes(finding.summary) && revise.includes(finding.fix));
});

test("a directive missing the milestone exit-test row is flagged and revised", async () => {
  const finding = {
    summary: "no milestone exit behavior test named",
    severity: "blocking",
    fix: "name the end-to-end test this milestone unlocks and require it green",
  };
  const { result, error, agentCalls } = await runWorkflow({
    scriptPath: SCRIPT,
    args: baseArgs,
    mockAgent: router({
      critics: (round, lens) =>
        round === 1 && lens === "completeness"
          ? { findings: [finding] }
          : { findings: [] },
    }),
  });
  assert.equal(error, null);
  assert.equal(result.findingsApplied, 1);
  assert.equal(result.directive, "D-revised");

  const revise = agentCalls.find(
    (c) => c.opts && c.opts.label === "revise:round-1",
  ).prompt;
  assert.ok(revise.includes(finding.summary) && revise.includes(finding.fix));
});

// The exit-test row is a criterion with no enforcement until a /goal blocks
// stopping on it, so a printed sequence that omits the /goal block has to reach
// the reviser like any other blocking gap.
test("a printed output missing the /goal block is flagged and revised", async () => {
  const finding = {
    summary: "printed sequence has no /goal block, only /clear + the plain prompt",
    severity: "blocking",
    fix: "emit /goal between them, conditioned on the named exit test running green",
  };
  const { result, error, agentCalls } = await runWorkflow({
    scriptPath: SCRIPT,
    args: baseArgs,
    mockAgent: router({
      critics: (round, lens) =>
        round === 1 && lens === "completeness"
          ? { findings: [finding] }
          : { findings: [] },
    }),
  });
  assert.equal(error, null);
  assert.equal(result.findingsApplied, 1);
  assert.equal(result.directive, "D-revised");

  const revise = agentCalls.find(
    (c) => c.opts && c.opts.label === "revise:round-1",
  ).prompt;
  assert.ok(revise.includes(finding.summary) && revise.includes(finding.fix));
});

// Same single-source guarantee as the close-out: the stop-gate lives in one
// constant interpolated into both prompt sites, so neither can be weakened
// alone. Its clauses are separately droppable, so pin each one.
test("both prompt sites carry the /goal stop-gate", async () => {
  const { error, agentCalls } = await runWorkflow({
    scriptPath: SCRIPT,
    args: baseArgs,
    mockAgent: router(),
  });
  assert.equal(error, null);

  for (const label of ["assemble:directive", "critic:completeness"]) {
    const prompt = agentCalls.find((c) => c.opts && c.opts.label === label)
      .prompt;
    for (const required of [
      "/goal stop-gate",
      "exit behavior test runs green",
      "advisory",
      // /goal is a built-in, so no listing can confirm it — the doctrine is
      // "emit it always, tell the user it was unconfirmable", not "pre-check".
      "always emit the /goal block",
      "could not be confirmed",
      "never silently drop it",
      "the /clear block and the plain STEP 3 prompt",
    ]) {
      assert.ok(
        prompt.includes(required),
        `${label} prompt must carry "${required}"`,
      );
    }
  }
});

// Same single-source guarantee as the close-out above: the milestone exit
// criterion lives in one constant and is interpolated into both prompt sites,
// so neither can be weakened alone.
test("both prompt sites carry the milestone exit-test requirement", async () => {
  const { error, agentCalls } = await runWorkflow({
    scriptPath: SCRIPT,
    args: baseArgs,
    mockAgent: router(),
  });
  assert.equal(error, null);

  for (const label of ["assemble:directive", "critic:completeness"]) {
    const prompt = agentCalls.find((c) => c.opts && c.opts.label === label)
      .prompt;
    // Each clause can be dropped independently: the exist/run/green triple,
    // the reason inherited greens do not count, and the write-it-first path.
    for (const required of [
      "milestone exit test",
      "EXIST, RUN and be GREEN",
      "inherited green tests prove nothing",
      "writing it RED-first is the loop's first act",
    ]) {
      assert.ok(
        prompt.includes(required),
        `${label} prompt must carry "${required}"`,
      );
    }
  }
});

// The declined list used to have no destination, so the recommender's
// mostly-repeat output got re-evaluated from scratch every pass. Memory is that
// destination, and it rides the same CLOSE_OUT constant — pin it separately so
// the memory half cannot be dropped while the recommender half still passes.
test("both prompt sites carry the memory-consolidation close-out", async () => {
  const { error, agentCalls } = await runWorkflow({
    scriptPath: SCRIPT,
    args: baseArgs,
    mockAgent: router(),
  });
  assert.equal(error, null);

  for (const label of ["assemble:directive", "critic:completeness"]) {
    const prompt = agentCalls.find((c) => c.opts && c.opts.label === label)
      .prompt;
    // Strings unique to the memory clause. "declined" alone would pass on the
    // pre-existing "record the rest as declined", so pin the phrasing that
    // only exists once memory is the destination.
    for (const required of [
      "durable learnings to memory",
      "recommendations you declined and why",
      "recognizes repeats",
      "skip one-offs",
    ]) {
      assert.ok(
        prompt.includes(required),
        `${label} prompt must carry "${required}"`,
      );
    }
  }
});

// STEP 3 is a plain prompt: it carries the directive fields but no slash command,
// so it survives the autoresearch plugin being uninstalled.
test("SKILL.md STEP 3 is a plain prompt with the directive fields and no /autoresearch", async () => {
  const skill = await readFile(path.join(HERE, "..", "..", "SKILL.md"), "utf8");
  const step3 = skill.slice(skill.indexOf("STEP 3 — paste this:"));
  const line = step3.split("\n")[1];
  for (const f of ["Goal:", "Scope:", "Metric:", "Verify:", "Iterations:"]) {
    assert.ok(line.includes(f), `STEP 3 line missing ${f}`);
  }
  // With no plugin driving the loop, /goal plus the trailing ultracode keyword is what iterates.
  assert.match(line, /Iterations: \d+ ultracode\s*$/, "STEP 3 must end with ultracode");
  assert.ok(!line.startsWith("/"), "STEP 3 must not start with a slash command");
  assert.ok(!/autoresearch/i.test(skill), "SKILL.md must not mention autoresearch");
});

test("workflow prompts never tell the user to paste an /autoresearch block", async () => {
  const { agentCalls } = await runWorkflow({
    scriptPath: SCRIPT,
    args: baseArgs,
    mockAgent: router(),
  });
  assert.ok(agentCalls.length > 0);
  for (const c of agentCalls) {
    assert.ok(!/autoresearch/i.test(c.prompt), `prompt for ${c.opts && c.opts.label}`);
  }
});
