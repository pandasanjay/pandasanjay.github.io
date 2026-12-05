---
title: "The AI Code Review Spiral: Losing System Understanding"
date: 2026-12-04
tags: [ai-sdlc, code-review, system-design, engineering]
aiPolished: true
takeaway: "When engineers prompt AI before understanding the system, PRs spiral into 5+ rounds of AI-fixing-AI comments—turning senior engineers into permanent bottlenecks."
---

Working in an AI-driven SDLC, I've started noticing a pattern in my day-to-day reviews—when engineers lean on AI without understanding the system, it kicks off a spiral I'm seeing more often:

- **Taking the story, skipping the system:** I see engineers pick up a ticket and jump straight to prompting AI, trying to implement the story without building a mental model of how the system actually works.
- **Unable to guide the AI:** Because they don't know what the right solution should look like in our codebase, they can't steer the AI or spot wrong assumptions—so whatever the AI generates gets pushed straight to a PR.
- **Using AI on the review side to catch the gaps:** When it lands in review, the reviewer (including me) also ends up using AI to scan the diff, uncover missing edge cases, and leave detailed comments.
- **Fixing comments without understanding:** Instead of stepping back to understand *why* those gaps matter, the engineer feeds the review comments right back into AI, applies the fixes, and asks for another review.
- **5+ rounds to merge a single story:** What used to take 1–2 rounds now drags into 5+ rounds of AI-generated patches chasing AI-generated comments—slowing delivery while the engineer still walks away without understanding the change.
- **AI slop as a byproduct:** In my experience, this cycle of unsteered AI generation and AI review produces "AI slop"—code that looks complete on the surface but drifts further from our actual architecture.
- **Senior and Lead engineers become the bottleneck:** Instead of the team sharing system understanding, I'm seeing the Lead or Senior engineer end up carrying the mental model of the codebase—and becoming the bottleneck on every PR.

From what I'm seeing, when understanding gets skipped during implementation, every merged story leaves us in a worse spot for the next one—and the spiral just keeps compounding.

*Related: <a href="/notes/ai-sdlc-code-review-is-a-bottleneck/" target="_blank" rel="noopener noreferrer">AI SDLC - Code Review Is a Bottleneck</a> looks at the other side of this problem—why faster AI code generation is pushing the real bottleneck onto reviewers.* 

Do you face a similar kind of issue in your team? How do you overcome it?

<div class="explore-divider">Explore Further</div>

<details class="calm-drawer details-fact-check">
<summary><span class="drawer-left"><span class="drawer-chev" aria-hidden="true">▸</span><span class="drawer-text"><span class="drawer-title">Does the data back this up?</span><span class="drawer-hint">Research &amp; Fact Check · Strongly supported across 5 studies (2025–2026)</span></span></span><span class="drawer-tag"><span class="prov-dot prov-dot--ai" aria-hidden="true"></span>AI-Researched</span></summary>

<div class="verdict-strip"><span class="verdict-label">Verdict</span><span>Core spiral mechanics are strongly backed by 2025–2026 benchmarks; exact "5+ rounds" ping-pong counts remain team-level and anecdotal.</span></div>

<div class="stat-row">
  <div class="stat-card"><div class="stat-num">-17%</div><div class="stat-desc">Comprehension &amp; debugging score under full AI delegation (Anthropic RCT)</div></div>
  <div class="stat-card"><div class="stat-num">4.6×</div><div class="stat-desc">Longer review pickup wait; 32.7% vs. 84.4% merge rate (LinearB, 8.1M PRs)</div></div>
  <div class="stat-card"><div class="stat-num">+56.1%</div><div class="stat-desc">Jump in PR review time across 655 firms using AI agents (Harvard)</div></div>
</div>

Empirical studies and large-scale engineering benchmarks from 2025–2026 strongly validate the core mechanics of this spiral, with one caveat on exact round counts:

- **Full delegation erodes comprehension and debugging skill:** In Anthropic's randomized experiment (<a href="https://arxiv.org/abs/2601.20245" target="_blank" rel="noopener noreferrer"><em>How AI Impacts Skill Formation</em>, Shen &amp; Tamkin, 2026</a>), developers learning a new library with AI scored **17% lower** on post-task comprehension and debugging quizzes than those coding manually—with the sharpest drop in **code reading and debugging**. Participants who *fully delegated* tasks finished faster, but at the direct cost of learning how the system worked.
- **Unsteered AI code misses cross-system context:** Analyzing **623 million code changes** from 2023–2026, GitClear's <a href="https://www.gitclear.com/the_ai_code_quality_maintainability_gap" target="_blank" rel="noopener noreferrer"><em>The Maintainability Gap: AI Code Quality in 2026</em></a> found that **cross-file function calls (reuse) fell 35%**, **refactoring line moves dropped 70%**, **code block duplication rose 81%**, **error-masking constructs rose 47%**, and **two-week code churn increased 15%**—showing that AI defaults to localized patches rather than integrating cleanly into the existing architecture.
- **AI-authored PRs carry significantly more logic &amp; correctness gaps:** CodeRabbit's <a href="https://www.coderabbit.ai/blog/state-of-ai-vs-human-code-generation-report" target="_blank" rel="noopener noreferrer"><em>State of AI vs Human Code Generation</em></a> (Dec 2025), examining **470 GitHub PRs** (320 AI-co-authored vs. 150 human-only), found **~1.7× more issues per PR** (10.83 vs. 6.45), including **75% more logic and correctness errors**, **1.4–1.7× more critical/major findings**, and **3×+ readability issues**.
- **More code, much slower review &amp; lower merge rates:** LinearB's <a href="https://linearb.io/resources/software-engineering-benchmarks-report" target="_blank" rel="noopener noreferrer"><em>2026 Software Engineering Benchmarks Report</em></a> (8.1M+ PRs across 4,800+ organizations) shows AI PRs wait **4.6× longer** before review pickup and have a **32.7%** 30-day acceptance rate compared to **84.4%** for manual PRs. Similarly, a Harvard/Jellyfish study of 655 firms (<a href="https://fion.ac/jellyfish.pdf" target="_blank" rel="noopener noreferrer">Chen &amp; Stratton, Nov 2026</a>) found PR volume rose **35.7%** while **PR review time jumped 56.1%** and resolved Jira issues rose a statistically insignificant **13.7%**.
- **What isn't formally benchmarked yet:** While benchmarks like the <a href="https://arxiv.org/abs/2603.23448" target="_blank" rel="noopener noreferrer"><em>Code Review Agent Benchmark</em></a> highlight multi-turn review iteration as a growing failure mode, hard industry-wide numbers specifically counting **"5+ rounds"** of *AI-generated implementation vs. AI-generated review comment* ping-pong remain mostly anecdotal/team-level rather than measured in a dedicated multi-company study.
- **Engineering teams setting hard review boundaries (`r/ExperiencedDevs`):** Senior engineers are openly pushing back on unowned AI diffs—including refusing to review PRs unless the author can explain the design and defend how it fits the system (<a href="https://www.reddit.com/r/ExperiencedDevs/comments/1towli9/today_i_announced_that_i_wont_be_reviewing_ai/" target="_blank" rel="noopener noreferrer"><em>Today I announced that I won't be reviewing AI...</em></a>).
- **Practitioner consensus on review bottlenecks &amp; fatigue (Hacker News):** Large developer threads discussing the <a href="https://news.ycombinator.com/item?id=50538303" target="_blank" rel="noopener noreferrer">Harvard code-review bottleneck study</a> (334 points, 471 comments) and <a href="https://news.ycombinator.com/item?id=50301479" target="_blank" rel="noopener noreferrer"><em>Ask HN: Are you tired too in this AI era?</em></a> (155 points, 143 comments) echo that faster AI code generation is shifting cognitive load into verification, review queues, and mental fatigue.

</details>

<details class="calm-drawer details-solution">
<summary><span class="drawer-left"><span class="drawer-chev" aria-hidden="true">▸</span><span class="drawer-text"><span class="drawer-title">What actually helps?</span><span class="drawer-hint">Potential Solutions &amp; Process Ideas · 5 team practices to break the review spiral</span></span></span><span class="drawer-tag"><span class="prov-dot prov-dot--ai" aria-hidden="true"></span>AI-Researched</span></summary>

Practices real engineering teams are using to break the multi-round AI code review spiral:

- **Shift design &amp; alignment left (before prompting code):** Hold quick whiteboard design sessions or pair *before* instructing an AI agent to implement a story, and encode architectural constraints as automated fitness functions in CI—so engineers build the mental model upfront instead of discovering system boundaries in round 3 of review. — <a href="https://martinfowler.com/rachels-ramblings/code-review.html" target="_blank" rel="noopener noreferrer">Rachel Laycock, <em>Maybe We Shouldn't Be Reviewing All This Code</em> (martinfowler.com)</a>
- **Encode tacit system standards as shared repo infrastructure:** Treat AI instructions for generation, refactoring, security, and review as versioned, shared repo artifacts (e.g., `AGENTS.md` / rule files) so every engineer's AI starts with the team's architectural conventions baked in. — <a href="https://martinfowler.com/articles/reduce-friction-ai/encoding-team-standards.html" target="_blank" rel="noopener noreferrer">Rahul Garg / Thoughtworks, <em>Encoding Team Standards</em> (martinfowler.com, Mar 2026)</a>
- **Enforce a "PR Contract" &amp; proof of understanding:** Require authors to state the *what/why* intent in 1–2 sentences, attach proof it works (test runs, logs, screenshots), note risk tier/AI role, and name 1–2 areas for human focus. As Addy Osmani notes, *"If you can't fill this out, you don't understand your own change well enough to ask someone else to approve it."* — <a href="https://addyosmani.com/blog/code-review-ai/" target="_blank" rel="noopener noreferrer">Addy Osmani, <em>AI writes code faster. Your job is still to prove it works.</em> (Jan 2026)</a>
- **Scope AI reviewers with explicit "What NOT to Flag" rules (Cloudflare):** Split AI review into specialized domain agents with strict negative boundaries—forbidding theoretical edge-case noise, redundant defense-in-depth nitpicks, or comments on untouched code—to avoid multi-round comment-chasing. — <a href="https://blog.cloudflare.com/ai-code-review/" target="_blank" rel="noopener noreferrer">Cloudflare Engineering, <em>Orchestrating AI Code Review at scale</em> (2026)</a>
- **Incentivize small PRs with a high-precision pre-human gate (Fin / Intercom):** Fin built an internal precision-tuned review/approval agent focused on small incremental changes, approving **78%+** of core product PRs without extra human sign-off; since April 2026, monthly PR volume doubled while production-incident-causing PRs dropped **3.5×** (`1.7×` fewer in absolute terms) and reverts more than halved. — <a href="https://ideas.fin.ai/p/from-ai-code-review-to-pr-approval" target="_blank" rel="noopener noreferrer">Fin Engineering, <em>From AI code review to PR approval at Fin</em> (Dec 2026)</a>

</details>


