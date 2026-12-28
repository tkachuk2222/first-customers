# First Customers

**Who would buy what you just built?** Six agent skills by SDR Autopilot for B2B customer research and outreach drafts.

Give your agent a README, public URL or short pitch. Get three buyer segments ranked, reasons to rule companies out and a first email. With web access, research up to five companies. Offline, get search queries and qualification checks. **No SDR Autopilot account or MCP setup required.**

> **Example** · “I built a tool that groups recurring CI failures. Who still checks them by hand?”
>
> [GitLab's triage report](https://gitlab.com/gitlab-org/gitlab/-/work_items/603296) links two failures to one issue and credits Claude Code. Before pitching, ask how much manual checking remained. [See the evidence and draft email](examples/devtool.md).

## Try it

**Using Claude?** Open [First Customers in the Claude Directory](https://claude.ai/customize/plugins/id/46ce835a-46d8-417d-ae08-3265a41676b4%40anthropic-plugin-directory?via=directory) and select **Add**. The plugin includes [five research and drafting skills](plugins/first-customers/README.md). No SDR Autopilot account or MCP connection is required.

<details>
<summary>Alternative installation from GitHub for Claude Code</summary>

Run these two commands in order if you prefer to install from GitHub.

```text
/plugin marketplace add tkachuk2222/first-customers
/plugin install first-customers@first-customers
```

</details>

Try “I built a tool that groups recurring CI failures. Who should I interview first? Give me one reason to rule each team out.” For individual skills or the separate account connection guide, use the options below.

**Using ChatGPT?** [Try three prompts in a regular chat](examples/chatgpt.md). Find the buyer, rule out a company that looks perfect on paper and draft an email for the better fit. No plugin, code or SDR Autopilot account needed.

**Comparing U.S. markets?** The [First Customers market planner](market/README.md) for ChatGPT and Codex compares states using 2023 Census data. For example, California had 358 CPA office locations with 20–99 employees and Texas had 204. Use those counts to pick a market to investigate. They tell you nothing about which offices want to buy. [Privacy](PRIVACY-OPENAI.md) · [Terms](openai/TERMS.md)

**Using Claude Code, Codex or another skills client?**

Run the [skills CLI](https://github.com/vercel-labs/skills) in your project folder with Node.js 22.20 or newer. Choose your agent if prompted.

```sh
npx skills add tkachuk2222/first-customers --skill sdr-autopilot
```

Open a new chat in Claude Code, Codex or another compatible agent and try this prompt.

> Use sdr-autopilot. Based on my README, who should I talk to first? Search public sources using generic terms. Keep my README private. Show me one reason to walk away and draft the first email. Don't send it.

**No install?** Copy the [skill instructions](skills/sdr-autopilot/SKILL.md) into your chat and add a short pitch. Your agent's usage limits apply.

<details>
<summary><strong>Optional · Connect SDR Autopilot via MCP in Claude Code or Codex</strong></summary>

Use the connection to check saved buyer categories or campaign results from your chat. If you already connected the right project, reuse it. New here? [Preview buyers for your website](https://sdrautopilot.com/signup?utm_source=github&utm_medium=readme&utm_campaign=first_customers) for free. The preview masks contact details and sends no outreach. Create an account to save it. Your chat research stays separate.

Choose **one** client. Review the account, project and permissions in the browser. If shown, leave the free campaign checkbox unchecked to prevent drafting and launching a trial campaign through this connection. Paid projects may still allow writes. If you need strictly read-only access, use the dashboard instead.

**Claude Code**

```sh
claude mcp add --transport http sdr-autopilot https://mcp.sdrautopilot.com
```

Open `/mcp` in Claude Code and authenticate.

**Codex CLI**

```sh
codex mcp add sdr-autopilot --url https://mcp.sdrautopilot.com
```

If prompted or still disconnected, run `codex mcp login sdr-autopilot`.

After connecting, replace `example.com` with your project domain and try this prompt.

> In SDR Autopilot, show me the saved buyer categories for example.com, if available. Don't create or send anything.

[Setup and permissions](skills/sdrautopilot/SKILL.md) · [MCP documentation](https://sdrautopilot.com/docs/mcp)

</details>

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

Each folder stands alone. In the [`npx skills add` command](#try-it), change only the name after `--skill`.

| Skill | Ask your agent |
| --- | --- |
| [sdr-autopilot](skills/sdr-autopilot/SKILL.md) | “I built this. Which companies should I talk to first?” |
| [define-icp](skills/define-icp/SKILL.md) | “What separates a good customer from a convincing false positive?” |
| [find-buying-signals](skills/find-buying-signals/SKILL.md) | “Check this shortlist. What changed recently and who already solved the problem?” |
| [write-cold-email](skills/write-cold-email/SKILL.md) | “Turn this release note and my offer into one email.” |
| [cold-email-audit](skills/cold-email-audit/SKILL.md) | “Which claims in my draft can't I back up? Rewrite it.” |
| [sdrautopilot](skills/sdrautopilot/SKILL.md) | “Help me connect my account and check the buyer preview I saved.” |

## What stays under your control

- These are Markdown instructions. They don't install a service, collect leads in the background or send messages.
- Public research depends on your agent's browsing tools. Without evidence, expect search queries and qualification checks. Use public inputs or redact confidential details before sharing them with an agent.
- The [MCP guide](skills/sdrautopilot/SKILL.md) explains the difference between asking an agent to read results and granting it access to your project.

[Connection guide](https://sdrautopilot.com/skill.md) · [MCP documentation](https://sdrautopilot.com/docs/mcp) · [Checks for contributors](tests/README.md) · [MIT license](LICENSE)
