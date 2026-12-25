# A developer tool with two very different prospects

The product is fictional. The engineering reports are real. This is a research snapshot as of 31 July 2026. Recheck the sources and current workflows before using it.

## Try this prompt

> We make a CI tool that groups repeated test failures across pipelines and links them to known issues. It can replay historical runs. Who should I pitch first? Compare GitLab and Microsoft's VS Code .NET team using public engineering reports dated on or before 31 July 2026. Write one email. No sending.

## Where to start

| Rank | Segment and buyer | Reason to prioritize or skip |
| --- | --- | --- |
| 1 | Developer tooling companies · test infrastructure lead | A failure appearing in multiple pipelines gives us a concrete replay test. |
| 2 | Large application teams · release engineering manager | Useful if recurring failures interrupt releases. Check how often that happens. |
| 3 | Teams building their own triage agents · engineering manager | Skip if their agent already links recurring failures to a shared catalog. |

## Two accounts, one draft

**GitLab · investigate.** The [16–17 June 2026 triage report](https://gitlab.com/gitlab-org/gitlab/-/work_items/603296) links a push failure and a scheduled failure to the same issue, #43162. It also notes an earlier occurrence and credits Claude Code. We can't tell which steps are automated. Check whether linking repeats still takes manual work.

**Microsoft, VS Code .NET tooling · hold.** A [30 July 2026 engineering task](https://github.com/microsoft/vscode-dotnettools/issues/3355) describes an internal agent that classifies build failures and catalogs flaky tests. Check whether any gap remains before proposing another tool.

Neither source establishes a purchase plan or budget.

## Draft for GitLab's test infrastructure lead

**Subject** · One issue across two pipelines

Your June triage report links both a push failure and a scheduled run to #43162. I noticed the report credits Claude Code.

We build a tool that groups repeat failures across pipelines. How much manual checking, if any, did it take to link those runs?

## Next step

Look for a more recent triage report. If the team already links repeats automatically, drop the pitch. Otherwise, prepare the comparison using only public or approved data.

## What if you have no shortlist?

We also tested the skill in a fresh chat with public search and no company names in the prompt.

> I built a CI tool that groups repeated test failures across pipelines and links them to known issues. It can replay historical runs. Find two potential first customers from public engineering reports, including one you would hold off on. Use dated primary evidence from 2025 or 2026. Draft one email. No sending.

The search surfaced **GitLab** again, alongside **Coder**. Here is the decision from that run, condensed for clarity. This second search covers a wider period than the July snapshot.

- **Investigate GitLab.** The June report above shows a concrete repeat. Its [end-to-end testing guide](https://handbook.gitlab.com/handbook/engineering/testing/guide-to-e2e-test-failure-issues/) describes how failures that block a merge often occurred on earlier merge requests. It doesn't establish how much work remains.
- **Hold off on Coder.** A [13 March 2026 engineering post](https://coder.com/blog/in-a-blink-automating-the-worst-part-of-ci-maintenance) describes in-house automation and a check for duplicate issues. Look for an uncovered case before approaching the team.

**A useful product test** · Replay ten historical failures, including a new regression. Check for both missed repeats and fresh defects mistaken for known issues. If the team's existing tools do just as well, move on.
