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

## Updating the portfolio

Edit the content in `src/data/`. The portrait, logo and project screenshots live in `public/images/`. Project image names are defined in `src/data/projects.ts`.

To enable the résumé links, add a public copy at `public/documents/Nilesh-Kumar-Resume.pdf` before building.

## Production

```bash
npm run build
npm run preview
```

The build runs TypeScript checks and generates `dist/`. Check the navigation, images and contact links in the preview on desktop and mobile. Publish the contents of `dist/` to GitHub Pages.