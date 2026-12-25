# First Customers

**You shipped. Who should you email first?** · Agent skills by SDR Autopilot

Give your AI agent a public URL, a README or a short pitch. Get three buyer segments ranked and one email grounded in what you found. With web access, research up to five companies. Offline, get search queries and a way to qualify each match.

[Try a prompt](#try-it) · [See the research](examples/devtool.md) · [Browse six skills](#choose-a-skill) · [Optional MCP setup](skills/sdrautopilot/SKILL.md)

## Try it

From the folder of the project you want to sell, install the main skill with the [skills CLI](https://github.com/vercel-labs/skills). This requires Node.js 22.20 or newer. Choose your agent if prompted. For a no-install option, see below.

```sh
npx skills add tkachuk2222/first-customers --skill find-first-customers
```

Open a new chat in Claude Code, Codex or another compatible agent. In the project you want to sell, ask:

> Use find-first-customers. Read only my README. Who would buy this? Rank three specific buyer groups. Search public sources using generic terms, without uploading my README. Show me evidence for each match, one reason to walk away and the first email you'd write. Don't send anything.

**Prefer to try it without installing?** Open the [skill instructions](skills/find-first-customers/SKILL.md), copy the Markdown into your chat and add your pitch. No SDR Autopilot account or API key is needed for research. Your agent's usage limits apply.

## What a useful answer looks like

Suppose you built a tool that groups recurring CI failures. Look for teams already doing the work. Here's a snapshot from 31 July 2026.

| What the team published | What I'd do |
| --- | --- |
| [GitLab linked two pipeline failures to one issue](https://gitlab.com/gitlab-org/gitlab/-/work_items/603296). The report credits Claude Code. | Check whether any manual work remains before suggesting a trial. |
| [Microsoft described a flake investigation agent](https://github.com/microsoft/vscode-dotnettools/issues/3355). | Hold off until you know what their internal tooling misses. |

**First email** · One issue across two pipelines

> Your June triage report links both a push failure and a scheduled run to #43162. I noticed the report credits Claude Code.
>
> We build a tool that groups repeat failures across pipelines. How much manual checking, if any, did it take to link those runs?

The product is fictional. The [dated research snapshot](examples/devtool.md) explains the sources and what remains unknown. Neither report establishes buying intent.

### Three worked examples

| Start with | What you can learn |
| --- | --- |
| [Developer tool](examples/devtool.md) | Compare two public reports, then [start with no shortlist](examples/devtool.md#what-if-you-have-no-shortlist). |
| [Video studio](examples/agency.md) | Turn two fictional launch notes into a specific storyboard pitch. |
| [Freight broker](examples/logistics.md) | Work offline with just a route, equipment type and service. |

## Choose a skill

Each folder stands alone. To install another skill, replace `find-first-customers` in the command above with its name.

| Skill | Ask your agent |
| --- | --- |
| [find-first-customers](skills/find-first-customers/SKILL.md) | “I built this. Which companies should I talk to first?” |
| [define-icp](skills/define-icp/SKILL.md) | “What separates a good customer from a convincing false positive?” |
| [find-buying-signals](skills/find-buying-signals/SKILL.md) | “Check this shortlist. What changed recently and who already solved the problem?” |
| [write-cold-email](skills/write-cold-email/SKILL.md) | “Turn this release note and my offer into one email.” |
| [cold-email-audit](skills/cold-email-audit/SKILL.md) | “Which claims in my draft can't I back up? Rewrite it.” |
| [sdrautopilot](skills/sdrautopilot/SKILL.md) | “Help me connect my account and check the buyer preview I saved.” |

## What stays under your control

- These are Markdown instructions. They don't install a service, collect leads in the background or send messages.
- Public research depends on your agent's browsing tools. Without evidence, expect search queries and qualification checks. Use public inputs or redact confidential details before sharing them with an agent.
- The [optional MCP guide](skills/sdrautopilot/SKILL.md) limits the agent to reading results. The [hosted server](server.json) can also support actions like starting campaigns, depending on your account. Review permissions before connecting.

## Want more buyer matches?

[**Preview potential customers for your website →**](https://sdrautopilot.com/signup?utm_source=github&utm_medium=readme&utm_campaign=first_customers)

SDR Autopilot publishes these skills. Enter your website for a free, masked preview, then create an account if you want to save it. Your agent's research stays separate. The preview sends no outreach.

[Connection guide](https://sdrautopilot.com/skill.md) · [MCP documentation](https://sdrautopilot.com/docs/mcp) · [Checks for contributors](tests/README.md) · [MIT license](LICENSE)
