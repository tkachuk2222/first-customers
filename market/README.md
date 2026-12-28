# First Customers market planner

Example request for a client with the First Customers plugin installed

> I automate document reminders. Compare CPA offices with 20–99 employees in Florida and New York. Give me a targeting brief for the larger market.

The [2023 County Business Patterns state file](https://www.census.gov/data/datasets/2023/econ/cbp/2023-cbp.html) reports 202 Florida and 156 New York employer establishments in those size bands for 2017 NAICS 541211. A firm can have several locations. Nonemployers are outside this dataset. There are no company names, personal contacts or measures of buying intent.

An example interview plan based on these counts

* Start with Florida CPA offices. Ask a managing partner who handles missing documents during month-end close.
* Test the assumption that staff manually chase clients. Rule out offices whose portal already resolves that problem.
* Ask “What happened the last time a missing document delayed a close?”

The assistant drafts this plan in the conversation. Copy it manually if you want to use it elsewhere. The two market tools have no account access, mailing function or link to a campaign.

## Read-only tools

* `browse_us_industries` accepts a numeric prefix of 2–6 digits. Use narrower prefixes when more than 20 codes match.
* `compare_us_markets` accepts one six-digit code, a location size and optionally up to ten states or DC. Omit states for the top ten known counts. Sizes are `all`, `under-20`, `20-99`, `100-499` and `500+`. Shares use all known jurisdictions, including those outside the selected states. Coverage varies. Missing or incomplete counts stay unknown. The all-size filter uses the reported total independently.

Use the [privacy notice](../PRIVACY-OPENAI.md) and [terms](../openai/TERMS.md) for the OpenAI edition. The separate Claude package and the SDR Autopilot account connector are unchanged.

## Reproduce and test

Use Python 3.12 and Node 22.20 or newer from the repository root. The optional rebuild downloads two checksum-pinned Census files. The tests run offline.

```sh
python market/build.py
python market/test_build.py
node --test market/planner.test.mjs market/worker.test.mjs
python openai/test_package.py
python tests/check.py
```

The Worker serves stateless Streamable HTTP at `/mcp`. Use a separate Workers Free deployment with logs disabled, no database, no paid services and no routes to other applications. Set the public verification value in the Worker variable `OPENAI_CHALLENGE` only for the corresponding host. The server serves it at `/.well-known/openai-apps-challenge`. Check the shared account quota before deployment.

To package the five skills and the standalone market tools, replace the example hostname with your verified deployment. The build refuses to overwrite an existing file.

```sh
python openai/package.py --url https://planner.example.org/mcp --output ../first-customers-1.1.0.zip
```
