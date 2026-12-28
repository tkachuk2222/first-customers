# First Customers for ChatGPT and Codex

The package combines five skills with two anonymous, read-only tools. Try asking “I automate document reminders. Compare Florida and New York CPA offices with 20–99 employees. Give me a brief for the larger market.”

The comparison uses 2023 employer locations. A targeting brief adds hypotheses to verify in interviews. The user can copy it manually. There is no sales account connection or automatic transfer. See the [privacy notice](../PRIVACY-OPENAI.md) and [terms](TERMS.md).

## Build from the repository root

Use Python 3.10+ and substitute the actual public server URL for the example. Choose a new ZIP path in an existing folder outside the repository.

```sh
python -B openai/test_package.py
python -B openai/package.py --url https://planner.example.org/mcp --output ../first-customers-1.1.0.zip
```

The build is offline. It reads the [five source skills](../plugins/first-customers/README.md), applies the OpenAI-specific [market guide](market-guide.md) to the main skill and adds the license, icons, [manifest](plugin.json) and remote configuration. It never writes to the original plugin.

## Review before submission

1. Check that the four public listing URLs work and that the [privacy notice](../PRIVACY-OPENAI.md) reflects the live service. Verify the exact MCP host using its own challenge path. Keep existing plugins and challenge tokens separate.
2. Confirm that only `browse_us_industries` and `compare_us_markets` appear in the tool scan. Neither requires reviewer credentials.
3. Use a fresh conversation for each of the five positive and three negative prompts in [plugin.json](plugin.json) under `extensions.com.openai.review.test_cases`. Check the actual tool arguments and compare the responses to the expected results. The cases describe expected behavior, not recorded test outcomes.
4. Record the eight scenarios with public inputs only. Add the reviewer-accessible video URL in the dashboard. The ZIP prepopulates test cases and release notes. To correct those fields, rebuild the ZIP and re-upload before submitting.

Follow the [OpenAI submission guide](https://developers.openai.com/plugins/deploy/submission) and [plugin guidelines](https://developers.openai.com/plugins/plugin-guidelines).
