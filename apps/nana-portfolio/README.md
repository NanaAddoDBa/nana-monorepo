# Nana Portfolio

A personal portfolio built with Next.js App Router, React, TypeScript, Tailwind CSS, and shadcn/ui.

## Features

- Responsive portfolio sections for hero, about, experience, education, projects, and contact
- Clickable screenshots for hosted projects and separate summaries for research and prototypes
- Dark and light theme support
- Contact form with shared client/server validation
- Frontend Engineer and AI Application Engineer CV downloads (English PDFs)

## Tech Stack

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- pnpm

## Development

Install dependencies:

```bash
pnpm install
```

Start the local development server:

```bash
pnpm dev
```

Run checks:

```bash
pnpm typecheck
pnpm lint
pnpm build
```

## Portfolio content and CVs

The public portfolio uses the supplied Frontend Engineer and AI Application Engineer CVs
as the source for experience, education, languages and selected projects.
Content lives in `data/`; keep dates, role labels and prototype status aligned
when replacing the PDFs.

The two current English PDFs are bundled at:

- `public/documents/nana-addo-frontend-engineer.pdf`
- `public/documents/nana-addo-ai-engineer.pdf`

Update `data/cvDocumentsData.ts` when changing those paths. CV selection is
role-based; legacy `NEXT_PUBLIC_CV_EN_*` and `NEXT_PUBLIC_CV_DE_*` environment
variables no longer override these downloads. Both old software engineering
CV URLs redirect to `/#cv`, where visitors can choose a current English PDF.
Keep only the two current CVs in `public/documents/`.

## Project previews

The gallery and screenshot automation share `data/projectsData.ts`. For each
hosted project, set the public HTTPS address, action label and alt text. Add a
1360 × 850 WebP fallback to `public/images/projects/` and a title check in
`tools/project-previews/capture.mjs` at the repository root. The filename
without `.webp` is the project key.

For private repositories, use `repository: { private: true }` and include only
the public website in the preview. For public repositories, supply the GitHub
source link separately. Put work without a public demo in `additional`. The
gallery does not need a GitHub token or access to private source code.

### Automatic updates

Successful deployment notifications reach the webhook receiver in
`tools/project-previews/webhook.mjs`. Its private routing configuration maps
each repository ID to a signing secret, environment, ref, destination and
gallery key. The receiver checks the signature and the deployment status,
discards stale and duplicate events, then requests one project on main. The
private dispatch app requires Actions write access only on this repository.
Keep `KEY`, `CLIENT_ID` and `ROUTES` in the receiver's encrypted secret bindings.
Never put repository credentials or source URLs in the published cards.

For the storefront, the verified Firebase preview publisher records a
`firebase-preview` deployment. Uploads outside that publisher and changes
that produce no deployment event are picked up by the scheduled checks.

- **Check hosted project deployments** checks the live URLs at minutes 07, 22,
  37 and 52 of each hour, after the Aventra publish workflow succeeds, and
  when the gallery or capture tooling changes on main. It compares each URL,
  ETag, Last-Modified header and HTML with the last successful capture. Only
  changed sites trigger **Refresh portfolio screenshots**. This detects releases
  across hosts without credentials in the project repositories.
- **Refresh portfolio screenshots** also captures every site daily at 03:41 UTC
  to catch changes to data, images and other assets. Scheduled runs can be delayed.
  Run it manually on main with `all` or comma-separated keys such as
  `vee-show-gh,aventra`. An authenticated `project-deployed` repository dispatch
  with `client_payload.project` set to a gallery key can request an immediate update.
- Each capture uses a fresh browser session. The expense tracker opens its
  sample dashboard. A failed page or a deployment in progress leaves the last
  good image and release marker in place. Successful captures can still publish.
- The publisher updates only the `portfolio-previews` branch. It stores WebP
  files, `cards.json` and `releases.json`. To bootstrap a new branch, seed the fallback
  images at its root and run the deployment check. A missing manifest marks
  every project for capture.
- The website serves allowlisted images via `/api/project-previews/[file]`.
  After a successful push the publisher signs the public gallery and commit ID
  with `PREVIEW_PUBLISH_KEY`. The receiver verifies it using its matching
  `PUBLISH_KEY` and stores a single record in the `GALLERY` KV binding.
  The portfolio reads that record on page load and fetches images by commit
  to avoid the branch cache. Edge replication may take a minute. If the
  receiver is offline or the record expires after two days, the portfolio
  reads the asset branch directly. Nightly captures renew the record even
  when no image changes. An invalid or
  unavailable file redirects to the bundled fallback. No app rebuild is needed.

### Project descriptions and technologies

The capture reads the live page description and checks the rendered site
for supported technologies. It keeps the catalog description when the page
doesn't publish usable copy and keeps existing backend technologies that
the public page cannot identify. To fully replace the stack, including removed
or server-side tools, publish `portfolio.json` beside the site's home page.
Only the description and technologies can change through this file.

```json
{
	"summary": "Compare rental cars by location, daily price and transmission.",
	"techStack": ["React", "TypeScript", "Vite", "Tailwind CSS"]
}
```

Equivalent HTML meta names are `portfolio:description` and `portfolio:stack`
(comma-separated). Standard description and Open Graph tags are fallbacks.
Use 25–280 characters of plain text and up to ten unique technology labels.

From the repository root, use Node 24 to test and preview captures locally.

```bash
cd tools/project-previews
npm ci --ignore-scripts
npm test
npx playwright install chromium
npm run capture
```

By default captures go to `output/preview-candidates` at the repository root.
Use `PREVIEW_PROJECTS` to limit the run and `PREVIEW_OUTPUT` to choose a directory.

## Project Structure

- `app/` contains routing, global layout, and route handlers
- `components/layout/` contains layout-specific UI such as header and footer
- `components/sections/` contains page sections such as hero, about, projects, and contact
- `components/shared/` contains reusable shared presentation components
- `components/ui/` contains shadcn/ui primitives
- `data/` contains content/config data separate from UI
- `types/` contains shared and feature-specific TypeScript types
- `lib/` contains utilities, validation, actions, and service adapters
