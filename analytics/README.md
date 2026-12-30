# Portfolio insights

Run `npm run insights` on this Mac with Node 22.20 or newer and open [the dashboard](http://localhost:5191). The dashboard listens only on loopback. Other local processes and users on this machine can access it while the server is running. Stop the process when finished on shared machines.

Production reads aggregate counts and recent activity from the Cloudflare Worker `nd-portfolio-insights`. Its SQLite Durable Object binding is `COUNTS` (class `PortfolioCounts`). The server obtains the private read credential from `~/.portfolio-insights/read-key` and sends it only to the Worker. The Worker stores the SHA-256 digest of the full authorization header in `READ_HASH`. Keep the key out of the repository and all Vite variables. Back it up securely or rotate the key and digest together when changing computers.

Local preview reads `~/.portfolio-insights/preview.sqlite`. Run the portfolio with `npm run dev` on port 5190 while the dashboard is running to record preview events. Click Refresh after exploring. The production collector accepts events from the GitHub Pages origin. Publishing the portfolio does not redeploy the Worker.

## Understanding counts

Each page load counts once. Chapter views count once per load when the chapter approaches its resting position. Reached Contact includes direct navigation to the final screen. Clicks record intent, including opening a PDF or composing email. Counts may include bots and exclude visitors who block tracking. The collector accepts only named counters. It does not store raw URLs, query strings, IP addresses or persistent visitor identifiers. The dashboard shows up to 90 days of UTC totals.

For application links, append `?role=platform`, `?role=frontend`, `?role=backend`, `?role=ai`, `?role=lead` or `?role=founder` to the portfolio URL. Each link counts visits to that category. It does not identify an individual recipient.

## Recent visits

Expand a page load to see named actions in order. A fresh random ID is held in memory per page load. A referral category, optional link code and server timestamp accompany each action. No browser fingerprinting or cross-visit matching is used. The dashboard shows up to 2,000 events from the last seven days. Production prunes older events hourly and limits storage to 10,000 recent events. Preview data is pruned on startup and writes.

Create a labeled link under Recent visits. Labels live in local storage for this dashboard origin on this browser. Opening a shared link associates the visit with its code, including when someone forwards it. A label does not verify a person's identity.

Production events include Cloudflare’s estimated city, state or region, and country when available. The dashboard summarizes the five most common locations among the recent visits shown. Local previews and older records lack location data. No raw IP address or coordinates are stored in the analytics database.
