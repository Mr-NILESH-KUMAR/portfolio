# Nilesh Kumar | Portfolio

My personal portfolio features my full-stack and machine learning projects, technical skills, education and experience. I built it with React, TypeScript, Vite and Motion. The interactive ASCII portrait and paper plane use the Canvas API.

## Selected projects

- [WorkLens AI](https://github.com/Mr-NILESH-KUMAR/WorkLens-AI) explores how AI adoption affects job roles.
- [Fake News Detector](https://github.com/Mr-NILESH-KUMAR/fake-news-detector) classifies news headlines using TF-IDF and logistic regression.
- [Spendly](https://github.com/Mr-NILESH-KUMAR/Kharch) tracks expenses by category.

## Local development

With Node.js 24 and npm installed, run these commands from the project root.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite.

## Responsive tests

Run `npm run test:responsive` to build the site and test it locally with Playwright. On Windows the tests use Microsoft Edge. On other platforms install Chromium once with `npx playwright install chromium`.

The tests check both themes at 14 viewport sizes, including navigation, project details and horizontal overflow. They also check touch interactions, the portrait, skills, paper plane, resume and theme persistence. Failed tests save screenshots under `test-results/`.

## Updating the portfolio

Edit the content in `src/data/`. The portrait and logo live in `public/images/`. The WorkLens AI preview pairs its original wordmark with a risk chart in a 3:2 frame. The other previews are 16:9 SVG charts. The assets live in `public/images/projects/`, and image paths and alt text are in `src/data/projects.ts`.

Dark mode uses `portrait.png`. The ivory theme uses `portrait-light.png` with a transparent background so the CSS halo stays visible behind the photograph and canvas. The image script builds responsive WebP variants for both. The header switch saves the selected theme in local storage.

The previews use the [WorkLens risk distribution](https://github.com/Mr-NILESH-KUMAR/WorkLens-AI/blob/master/client/app/page.tsx), the [classifier notebook's test results](https://github.com/Mr-NILESH-KUMAR/fake-news-detector/blob/main/Fake_News_Detection.ipynb) and the [Spendly landing page's sample expenses](https://github.com/Mr-NILESH-KUMAR/Kharch/blob/main/expense-tracker/templates/landing.html).

To enable the résumé links, add a public copy at `public/documents/Nilesh-Kumar-Resume.pdf` before building.

## Production

```bash
npm run build
npm run preview
```

The build runs TypeScript checks and generates `dist/`. Check the navigation, images and contact links in the preview on desktop and mobile. Cloudflare Pages builds the `main` branch and publishes `dist/` at [nilesh-kumar.pages.dev](https://nilesh-kumar.pages.dev/).

The search and sharing metadata in `index.html` uses Cloudflare as the canonical site. If the domain changes, update the absolute URLs there and in `public/robots.txt` and `public/sitemap.xml`. The 1200 × 630 sharing card is a static file at `public/images/portfolio-card.jpg`.
