# Portfolio assistant

Ask Nick and the job comparison share a Cloudflare Worker, `nd-portfolio-assistant`, deployed separately from GitHub Pages. The source of truth for both the browser and the Worker is `evidence.json`. Each tuple holds a topic, verified description, destination chapter (-1 for the résumé PDF), and fallback search terms. IDs are array indexes. Keep them stable when editing the descriptions and update the related interview questions in `src/Assistant.tsx` if adding entries.

The Worker receives only the selected mode and the submitted text. It calls Workers AI via the AI binding. The app records named engagement events separately from the assistant requests. The assistant stores only global rate counters in the SQLite Durable Object bound as QUOTA (class Quota, initial migration v1). It allows 10 requests per minute and 80 per UTC day across all visitors and previews. The browser falls back to a labeled keyword search if the endpoint times out, rejects a request or returns an error.

When updating the endpoint, bundle the JSON import into the worker module, retain both bindings and deploy to the existing Worker. The initial migration already ran. The allowed browser origins are the GitHub Pages site and local Vite on port 5190. Only a push of the frontend changes updates the public portfolio UI.

The job comparison uses the model to identify relevant evidence IDs and possible gaps, then builds the summary from known topics. Suggested gaps are checked against the text of the posting. Individual technology durations are not established by overall experience. Answers may contain errors. Check the linked evidence before relying on them.
