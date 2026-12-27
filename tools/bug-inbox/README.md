# The bug inbox

The game can't hold a key, because its code is public. So "Report a bug" sends a report to this small relay on Cloudflare, and the relay puts it in the private repository `reefstead-reports` as an issue with the picture in it.

- **The key** is a GitHub token that may only write files and issues in that one repository. It lives in Cloudflare as the secret `GITHUB_TOKEN`. Never write it in a file here.
- **The address** of the relay goes in `INBOX` in `js/game/report.js`. An address is safe to publish. While it is empty, the button saves reports to a file.
- **Limits:** 3 reports a minute from one place and 20 from everybody, 3 MB each.
- **Test:** `node tests/bug-inbox.mjs` runs it against a pretend GitHub.
- **Set up:** [deploy it to Cloudflare](https://deploy.workers.cloudflare.com/?url=https://github.com/tylerhinton65-source/reefstead/tree/main/tools/bug-inbox) and paste the key when asked. Cloudflare keeps its own copy of this folder, so a change here has to be copied there too.
