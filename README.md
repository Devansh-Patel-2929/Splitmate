# SplitMate

**A simple, mobile-friendly way to split a restaurant bill with friends.**

SplitMate helps a group work out who owes what—whether everyone shared the food, each person ordered different items, or some items were shared by smaller groups. Scan a receipt or enter it manually, review the items, assign people, and share the final split when you're ready.

> **This project is open to feedback and contributions.** If you spot a bug, have an idea for a better workflow, or want to improve the experience, please open an issue or submit a pull request. Suggestions are welcome.

## Features

- **Three bill types:** split drinks, split food and drinks, or split food.
- **Receipt scanning:** take a photo or upload a receipt. Tesseract.js performs OCR in the browser; the extracted text can be sent to Cloudflare Workers AI to structure items and extra charges.
- **Manual entry:** add items and charges yourself when scanning is not suitable.
- **Flexible item allocation:** assign individual item quantities to groups of people, or split categories among selected people.
- **Shared quantities:** allocate separate units of the same item to different groups.
- **Extra charges:** add tax, service charge, packaging, delivery, or other charges and choose how they are allocated.
- **Clear final summary:** review each person's amount before sharing.
- **Optional sharing:** share a generated bill-split card or text summary. Sharing is optional; payments happen separately outside SplitMate.
- **Temporary session:** the current bill is kept in the browser's `sessionStorage` so a session can be restored in the same browser tab/session. There is no app account or server-side bill ledger in this project.
- **Responsive interface:** designed to work on mobile and desktop.

## How receipt scanning works

1. The browser prepares the selected receipt image and runs OCR with Tesseract.js.
2. The extracted text—not the original receipt image—is sent to the `/api/parse-receipt` endpoint when the AI service is available.
3. The Cloudflare Worker calls the configured Workers AI model to turn the OCR text into structured items and charges.
4. The result is returned to the browser for review and correction.

OCR and AI extraction can make mistakes. Always check item names, quantities, prices, categories, and charges against the original receipt before completing a split. If AI is unavailable, the app can still use its local text-parsing fallback, but the results may need more manual correction.

## Tech stack

- HTML, CSS, and vanilla JavaScript
- [Tesseract.js](https://github.com/naptha/tesseract.js) for in-browser OCR (loaded from jsDelivr)
- [Cloudflare Workers](https://developers.cloudflare.com/workers/) for the API
- [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/) for structuring OCR text
- [Wrangler](https://developers.cloudflare.com/workers/wrangler/) for local development and deployment

## Project structure

```text
splitmate-cloudflare-worker/
├── public/
│   └── index.html       # SplitMate web app
├── src/
│   └── index.js         # Worker API and receipt parsing endpoint
├── wrangler.jsonc       # Worker, static assets, and AI binding configuration
├── package.json
└── README.md
```

## Run locally

### Requirements

- Node.js (LTS recommended)
- A Cloudflare account for deployment
- A modern browser

### Install dependencies

```bash
npm install
```

### Start the local development server

```bash
npm run dev
```

Wrangler prints a local URL in the terminal. Open that URL in your browser.

> The website can be explored locally, but receipt AI parsing may require the Workers AI binding and a suitable Cloudflare development setup. Test the deployed version to verify the complete OCR-to-AI flow.

## Deploy to Cloudflare Workers

This repository is configured for **Cloudflare Workers with static assets**, not Cloudflare Pages.

1. Clone or download this repository.
2. Open a terminal in the project directory.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Authenticate Wrangler with Cloudflare:

   ```bash
   npx wrangler login
   ```

5. Deploy:

   ```bash
   npx wrangler deploy
   ```

Wrangler will print the deployed `workers.dev` URL.

### Bindings and configuration

The included `wrangler.jsonc` declares:

- Worker name: `splitmate`
- Static assets directory: `./public`, bound as `ASSETS`
- Workers AI binding: `AI`
- Worker-first handling for `/api/*`

The receipt parsing endpoint is `POST /api/parse-receipt`. If you change the Worker name or deployment setup, update `wrangler.jsonc` accordingly. Deploying with the current configuration to an account that already has a Worker named `splitmate` will update that Worker.

## Privacy and limitations

- The current bill is stored in browser `sessionStorage`, not in a SplitMate user account or a server-side bill database.
- The receipt image is processed in the browser for OCR. The extracted OCR text is sent to your Cloudflare Worker for AI structuring when that feature is enabled.
- Cloudflare processes requests to the Worker and Workers AI according to the Cloudflare account and service terms configured by the person deploying the project.
- The project does not process payments or confirm that anyone has paid. Users settle separately using their preferred payment app.
- OCR/AI output is not guaranteed to be accurate. Review the parsed bill before sharing totals.
- Workers AI has usage limits and availability depends on the Cloudflare account and current plan. This project does not configure a paid fallback.
- The current in-memory request throttle is a lightweight safeguard, not a production-grade abuse-prevention system. It can reset when the Worker instance restarts and is not a globally coordinated rate limiter.

## Contributing

Contributions, issue reports, and product suggestions are welcome!

- **Bug reports:** include the steps to reproduce the issue, expected behavior, and actual behavior. Please remove personal details from screenshots and sample receipts.
- **Feature ideas:** explain the problem the idea solves and how you imagine it should work.
- **Pull requests:** keep changes focused, describe what changed, and mention how you tested them.
- **Before a larger change:** consider opening an issue first so we can discuss the approach.

Please do not include real receipts containing names, phone numbers, addresses, payment details, or other personal information in public issues.

## Roadmap ideas

These are possible directions, not promises or committed features:

- More robust receipt parsing and additional language support
- Improved accessibility and keyboard navigation
- More allocation and rounding options
- Automated tests for bill calculations and receipt parsing
- Localization and currency options

## License

No license has been added yet. Until a license is included, the repository is **not explicitly open-licensed** and normal copyright restrictions apply. If you want others to use, modify, and redistribute the code, choose and add a license before describing the project as open source.

---

Made for easier bill splitting with friends. Feedback and thoughtful improvements are welcome.
