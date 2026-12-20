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
variables no longer override these downloads. Older document files remain
available for existing bookmarks, but are not offered in the interface.

## Project previews

Edit `data/projectsData.ts` to update the gallery. Each hosted project has a
public HTTPS destination, an action label and a local screenshot with alt text.
Use a 1360 × 850 WebP capture of the public site or a demo with sample data in
`public/images/projects/`. Refresh the screenshot when the hosted UI changes.

For private repositories, use `repository: { private: true }` and include only
the public website in the preview. For public repositories, supply the GitHub
source link separately. Put work without a public demo in `additional`. The
gallery does not need a GitHub token or access to private source code.

## Project Structure

- `app/` contains routing, global layout, and route handlers
- `components/layout/` contains layout-specific UI such as header and footer
- `components/sections/` contains page sections such as hero, about, projects, and contact
- `components/shared/` contains reusable shared presentation components
- `components/ui/` contains shadcn/ui primitives
- `data/` contains content/config data separate from UI
- `types/` contains shared and feature-specific TypeScript types
- `lib/` contains utilities, validation, actions, and service adapters
