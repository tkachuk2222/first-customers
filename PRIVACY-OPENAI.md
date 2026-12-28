# First Customers privacy notice for ChatGPT and Codex

This notice covers First Customers for ChatGPT and Codex by SDR Autopilot. Version 1.1.0 adds two read-only market tools to the five skills. Earlier skills-only copies do not call this server. No sales account is connected. We do not use queries for marketing, profiling or training, or sell them.

## What is processed and why

ChatGPT or Codex processes the pitch, examples, public company information and draft messages you choose to provide. These may contain names, job titles, business contact details or other personal information. The skills use the material to compare possible buyers, assess evidence and write or review a draft. Use public or redacted examples. Omit private customer information, credentials and personal contact details.

For U.S. market research, the client can send an industry classification prefix or code, state abbreviations and a location size band to our Cloudflare Worker. It calculates results using a bundled Census snapshot. It needs no pitch, names, email addresses, files, account identifiers or credentials. The schemas reject extra input fields. The tools do not query Census live, save a contact list, transfer the brief into SDR Autopilot or send messages.

Cloudflare handles the request on our behalf, including the network address of the connecting client or proxy, headers, protocol metadata, filters and response. The application processes requests in memory, writes no request bodies or results to logs or storage and has no tracking cookies. We disable Workers Logs for the service. Cloudflare can process operational and security data under its [privacy policy](https://www.cloudflare.com/privacypolicy/) and may report aggregate service metrics.

Only when you request public web research, the assistant may use available browsing tools. Public search terms, company names and URLs may then reach search providers and websites. Ask for offline analysis to work only with your text and skip both the market tools and web browsing.

## Retention and controls

We keep no per-user query history after the response. OpenAI processes and retains chats and files according to your plan, workspace settings and [OpenAI privacy policy](https://openai.com/policies/privacy-policy/). Use your account or workspace controls to manage or delete conversations. Websites and search providers apply their own retention policies. Copies you save or share remain where you put them until removed there.

For privacy requests, email ivan@sdrautopilot.com. For general questions use the [project issue tracker](https://github.com/tkachuk2222/first-customers/issues). Issues are public. Do not include private information.
