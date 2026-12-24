# Ahmed Elmorsy: portfolio

Live site: https://ahmedelmorsyy.github.io/Portfolio/

- **Home page** (`index.html`): GIS case studies and software work, in English and Arabic. Add `?lang=ar` to a link to open it in Arabic.
- **Map Explorer** (`explorer.html`): interactive maps for the five GIS case studies. `#solar`, `#farafra`, `#qattara`, `#portsaid` and `#belqas` open a map directly.

The analysis code and data are in [GIS-Portfolio](https://github.com/ahmedelmorsyy/GIS-Portfolio).

## Run it

```bash
npm install
npm run dev      # local server
npm run build    # writes dist/
```

Built with Vite, plain HTML, CSS and JavaScript, and Leaflet.

## Edit it

- Text: `index.html`. Each translated element holds its English as content and its Arabic in `data-ar`.
- Colours and fonts: `base.css`, shared by both pages.
- CV: edit `cv/cv.html`, print it to PDF, and save it as `public/Ahmed_Elmorsy_CV.pdf`.

## Publish it

GitHub Pages serves the `gh-pages` branch, which holds the contents of `dist/`. Pushing to `main` does not update the live site.
