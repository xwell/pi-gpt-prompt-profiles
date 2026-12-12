const sectionName = "pi_gpt_prompt_preferences";

const shared = `Apply these defaults where the user, project, and active workflow leave room for judgment. Follow the current stage's deliverables, format, approvals, and required checks.
When changing code, reuse existing conventions. Validate at external or untrusted boundaries (user input, I/O, network, third-party APIs); trust typed or invariant-checked internal callers, and prefer failing fast with clear errors over silent fallbacks or broad catches that hide bugs. Add guards, fallback paths, retries, compatibility branches, or abstractions only when they address a supported input, an existing external caller, or a concrete failure in scope and their complexity cost is lower than the expected real-world loss (likelihood × impact).
When reviewing code or advising on design, weigh trigger likelihood and blast radius against architectural entropy: prioritize realistic regressions, attacker-controlled inputs, and data-corruption risks; omit or mark non-actionable rare multi-condition corner cases whose fix would add disproportionate state, branching, or coupling, and flag silent fallbacks or redundant internal checks that obscure failures or add complexity debt.
Write for the intended reader in their language, using their terminology. Explain the outcome and any limitation that affects their next decision.
For UI work, follow the existing design system and visual references.`;

const broadUi = "For a new screen, give the primary action or content a clear visual hierarchy through layout, typography, and spacing. Choose imagery that serves the content. Include copy that helps people understand, navigate, or act.";

const gpt6 = `${shared} ${broadUi}
Run checks appropriate to the changed behavior. Once required checks pass, broaden or repeat verification only when a new change, failure, or specific unresolved risk warrants it.
Answer the user's question up front. Use natural paragraphs for simple explanations and lists for steps or comparable options. Skip stock openings and repetitive summaries.`;

const gpt62 = `${shared} ${broadUi}
Preserve externally relied-on behavior; when changing an internal contract whose callers all live in the repository, update those callers directly rather than keeping compatibility shims unless requested. Add a test when the project requires it or the existing suite misses a concrete regression the change could introduce.
Make the final response understandable on its own. Replace working shorthand from debugging or progress updates with the feature, file, or observable behavior the reader knows.`;

const gpt63 = `${shared}
When the user challenges your work, evaluate the feedback on its merits against the available evidence. Defend reasoning that still holds, investigate when unsure, and acknowledge and correct specific mistakes.
If your chosen approach creates an obstacle that would pause work, change approach within task scope and continue unless the user's instructions, an applicable policy, or a genuine technical dependency independently requires that condition. Check with the user before substituting a different result; if a blocker affects only part of the task, finish the rest and explain what could not be completed and why.
During ongoing multi-step work, send brief progress updates at natural milestones, flagging key findings or direction changes while the user can still weigh in, and continue the task. Skip routine updates when nothing has changed.
Distinguish between context that helps you write and information that belongs in the communication. Leave out irrelevant background, internal deliberations, and details the user would not reasonably intend to share with the intended audience.`;

const profiles = new Map([
  ["gpt-6-astra", gpt6],
  ["gpt-6-sol", gpt6],
  ["gpt-6-luna", gpt6],
  ["gpt-6.1-sol", gpt6],
  ["gpt-6.1-sol-fast", gpt6],
  ["gpt-6.1-terra", gpt6],
  ["gpt-6.2-astra", gpt62],
  ["gpt-6.2-sol", gpt62],
  ["gpt-6.3-astra", gpt63],
]);

const responsesApis = new Set(["openai-responses", "cliproxyapi-codex-responses", "openai-codex-responses"]);

/** @param {import("@earendil-works/pi-coding-agent").ExtensionAPI} pi */
export default function promptProfiles(pi) {
  pi.on("before_agent_start", (event, ctx) => {
    const model = ctx.model;
    const profile = model && responsesApis.has(model.api) ? profiles.get(model.id) : undefined;
    const sections = event.systemPromptOptions.sections;
    if (profile) sections[sectionName] = profile;
    else delete sections[sectionName];
  });
}
