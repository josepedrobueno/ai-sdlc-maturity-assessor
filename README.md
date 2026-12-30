# AI-SDLC Maturity Assessor

Portfolio demo: an engineering leader at a fictional company answers 18 questions and receives a maturity score plus a 30/60/90-day roadmap.

The sample company is **Northbridge Retail**. All companies, answers, and ROI figures in this repository are fictional.

## What it does

- Six areas, three questions each, scored from 1 to 5
- Overall and per-area maturity from **Ad hoc** to **AI-native**
- Radar chart by area
- Deterministic roadmap, quick wins, and labeled ROI estimates
- One-click **See sample results**
- Shareable results links with state in the URL fragment
- **How it was built** page with a video slot and poster

No login, no database, no live AI model, and no required environment secrets.

## Local setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Script | Purpose |
| --- | --- |
| `npm run dev` | Local development server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript strict check |
| `npm test` | Unit and component tests |
| `npm run build` | Static production build into `out/` |
| `npm run preview` | Serve the static build on port 4173 |
| `npm run test:e2e` | Playwright end-to-end tests |

## Architecture

- Next.js App Router, React, and TypeScript
- Static export: every page is pre-rendered; assessment state lives in the browser
- Typed question bank in `src/lib/questions.ts`
- Pure functions for scoring, roadmap, ROI, and URL encoding
- Inline SVG radar chart
- Browser storage for in-progress answers
- Versioned URL fragment for shared results, for example `/results#v=1&a=443332212221233332&t=36&s=1`

## Scoring rules

- Area score: average of the 3 answers in that area
- Overall score: average of all 18 answers
- Display scores to one decimal place
- Level from the displayed score: below 1.5 Ad hoc; 1.5 to below 2.5 Emerging; 2.5 to below 3.5 Defined; 3.5 to below 4.5 Scaled; 4.5 and above AI-native
- Strongest and weakest ties use the fixed area order

## Roadmap rules

- Actions come from a fixed catalog with impact, effort, and prerequisites
- Areas below 5 are eligible; lower scores are earlier
- If governance is below 3, a foundational governance action is placed in days 1–30 before agentic expansion
- Days 1–30: quick wins and foundations
- Days 31–60: pilots
- Days 61–90: scale and measure
- Up to 3 quick wins: impact 3 and effort 1
- If every area is 5, a short maintenance roadmap is shown

## ROI assumptions

These defaults are fictional and shown in the app:

- 20 engineers by default, adjustable from 1 to 500
- 48 working weeks per year
- Notional value of 75 per engineering hour
- 50% realization of estimated time savings
- Weekly savings capped at 8 hours per engineer
- Implementation investment of 4,000 per effort point

Annual hours saved = team size × weekly hours per engineer × 48 × 50%.  
Annual benefit = annual hours saved × 75.  
ROI = (annual benefit − investment) ÷ investment.

## Shareable links

Completed answers, team size, sample flag, and format version are encoded in the URL fragment so they are not sent to the server. A valid shared link is shown in preference to local browser state and does not overwrite an in-progress assessment.

## Whiteboard video

Configuration lives in `src/lib/video-config.ts`.

Until the final files arrive, the page shows `public/video/whiteboard-poster.svg` and a coming-soon note. There is no empty player.

To add the supplied video:

1. Place the video at `public/video/whiteboard.mp4`
2. Replace the poster with the supplied image, keeping a 16:9 poster path in the config
3. Add captions at `public/video/whiteboard.vtt` if available
4. Set `status` to `"ready"`, `videoSrc` to `/video/whiteboard.mp4`, and `captionsSrc` if captions exist
5. Update the transcript to match the video

The final video has **not** been added yet.

## Deployment

The app is Vercel-ready as a static Next.js export. Connect this repository to Vercel. Preview deployments are created for branches and pull requests.

A permanent production link, such as the project’s `*.vercel.app` domain, is assigned after the owner play-tests and merges to `main`. Production release is intentionally left until that merge.

Production link: pending owner play-test and merge.

## Screenshots

Review screenshots at 390px and 1280px live in `docs/screenshots/`.

## Clean-room note

This demo is built from scratch with fictional data only.
