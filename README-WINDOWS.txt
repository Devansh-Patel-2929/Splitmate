SPLITMATE — CLOUDFLARE WORKER DEPLOYMENT (WINDOWS)

This package is configured for Cloudflare Workers (not Pages). It deploys:
- public/index.html as the website
- src/index.js as the Worker API
- Workers AI binding named AI
- Static asset binding named ASSETS
- Worker-first routing for /api/* so /api/parse-receipt reaches the AI code

BEFORE YOU START
1. Install Node.js LTS from https://nodejs.org/ (choose the LTS download).
2. Restart PowerShell after installation.
3. Download and extract this ZIP to a normal folder, for example Desktop\splitmate-cloudflare-worker.

DEPLOY
1. Open the extracted folder in File Explorer.
2. Click the address bar, type powershell, and press Enter.
   PowerShell should open in this project folder.
3. Run these commands one at a time:

   npm install
   npx wrangler login
   npx wrangler deploy

4. A browser tab opens for Cloudflare login. Authorize Wrangler with the same Cloudflare account that owns your existing splitmate Worker.
5. Return to PowerShell and wait for deployment to finish. Wrangler should print the deployed workers.dev URL.
6. Open that URL and test the website.

IMPORTANT
- The config already declares Workers AI binding `AI` and static assets binding `ASSETS`.
- The `/api/*` route is configured to run through the Worker, while the homepage and other static files are served from public/.
- If Cloudflare asks to create or enable the Workers AI resource, approve it. If deployment reports that the AI binding is unavailable or unauthorized, open Workers & Pages > splitmate > Settings > Bindings and check that a Workers AI binding named exactly AI exists, then deploy again.
- The Worker name is `splitmate`. This updates/deploys that Worker in the Cloudflare account you authorize. If you want a different Worker name, change `name` in wrangler.jsonc before deploying.
- Do not upload this package through the dashboard's static-assets-only upload flow; use the commands above so the Worker script and bindings deploy together.

LOCAL PREVIEW
Run:
   npm run dev
Then open the local URL printed by Wrangler. Local AI may require additional setup; test receipt AI after deployment.

FREE TIER NOTE
Workers AI has a daily free allocation and can reject further requests after it is exhausted. This package does not configure paid fallback.

GROUP BUILDER UPDATE
- Bill quantities appear as stacked cards under each item heading.
- The first quantity card is larger; additional quantities of the same item are smaller and indented.
- Every quantity card displays the unit amount, including the smaller repeated-item cards.
- Tap + Add to start or add to the current group. Matching items combine into one quantity in the group summary.
- A floating green tick appears while selecting items. Tap it to open the people-selection bottom sheet and confirm the group.
- Completed quantities turn grey and cannot be allocated again. Remaining quantities can start the next group.
