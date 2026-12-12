import assert from "node:assert/strict";
import test from "node:test";
import register from "../index.js";

for (const [provider, api] of [
  ["cpa", "openai-responses"],
  ["cliproxyapi", "cliproxyapi-codex-responses"],
  ["openai-codex", "openai-codex-responses"],
]) {
  test(`${provider}: stable across prompts, replaces on switch, preserves workflow sections`, () => {
    let start;
    register({ on(event, handler) {
      assert.equal(event, "before_agent_start");
      start = handler;
    } });
    const workflow = { trellis: "Current phase", openspec: "Proposal format" };
    const sections = { ...workflow };
    function run(model, prompt) {
      assert.equal(start({ prompt, systemPromptOptions: { sections } }, { model }), undefined);
      return sections.pi_gpt_prompt_preferences;
    }
    const model = (id) => ({ provider, api, id });
    const first = run(model("gpt-6-astra"), "Review code");
    assert.match(first, /broaden or repeat verification only when/);
    assert.match(first, /architectural entropy/);
    for (const id of ["gpt-6-sol", "gpt-6-luna", "gpt-6.1-sol", "gpt-6.1-sol-fast", "gpt-6.1-terra"]) {
      assert.equal(run(model(id), "Design a page"), first);
    }
    const second = run(model("gpt-6.2-astra"), "Design a page");
    assert.match(second, /understandable on its own/);
    assert.match(second, /update those callers directly rather than keeping compatibility shims/);
    assert.match(second, /clear visual hierarchy/);
    assert.notEqual(first, second);
    assert.equal(run(model("gpt-6.2-sol"), "Fix the API"), second);
    const third = run(model("gpt-6.3-astra"), "Review code");
    assert.match(third, /architectural entropy/);
    assert.match(third, /existing design system and visual references/);
    assert.doesNotMatch(third, /clear visual hierarchy/);
    assert.match(third, /evaluate the feedback on its merits/);
    assert.match(third, /change approach within task scope/);
    assert.match(third, /progress updates at natural milestones/);
    assert.match(third, /Distinguish between context that helps you write/);
    assert.notEqual(third, first);
    assert.notEqual(third, second);
    assert.equal(run(model("gpt-6.3-astra"), "Design a page"), third);
    for (const other of [
      undefined,
      model("gpt-5.6-sol"),
      model("gpt-6.3-sol"),
      { ...model("gpt-6.2-sol"), api: "other" },
      { ...model("gpt-6.3-astra"), api: "other" },
    ]) {
      run(model("gpt-6.3-astra"));
      assert.equal(run(other), undefined);
      assert.deepEqual(sections, workflow);
    }
  });
}
