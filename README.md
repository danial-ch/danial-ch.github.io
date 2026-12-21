# Danial Chekani — research portfolio

A static portfolio for GitHub Pages. The site uses plain HTML, CSS, JavaScript, and local images. No package installation or build step is required.

## Structure

- `index.html` — introduction, dissertation research, selected work, research outputs, and About.
- `projects/index.html` — full project collection, including direct GitHub links for smaller projects.
- `projects/<project>/index.html` — eight dedicated research pages, each with a stable URL.
- `assets/css/site.css` — shared styling and responsive layouts.
- `assets/js/` — dissertation previews, selected-work carousel, and presentation/publication tabs. Loaded only on the homepage.
- `assets/images/profile/` — portrait, affiliations, and university logos.
- `assets/images/icons/` — compact dissertation illustrations.
- `assets/images/projects/<project>/` — approved project artwork and figures.
- `assets/images/mobility-city.svg` — self-contained animated city; respects reduced-motion preferences.
- `Resume.pdf` — approved general résumé exported from Overleaf. Kept at this path so existing résumé links continue to work.
- `scripts/check_site.py` — dependency-free local validation.

## Preview locally

From this directory:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Open <http://127.0.0.1:8765/>. Stop the server with Ctrl+C. Refresh the browser after edits.

## Update content

Edit a project's dedicated page first, then apply the same title, overview, tags, and artwork to its card on `projects/index.html` and its homepage appearance. The checker flags mismatches. Smaller GitHub-only projects need only their index card and any selected-work slide.

Keep relative links so the site works locally and on GitHub Pages. All existing completed case-study URLs are retained. Navigation and footer markup are repeated in the ten HTML pages; apply shared navigation changes to each page.

For a new résumé, replace `Resume.pdf` with the latest approved PDF. Its editable source remains in the [General Research Resume Overleaf project](https://www.overleaf.com/project/6b2876ac323f9be3db6929cb).

Image attribution and licenses are retained beside the relevant assets. Keep those files when replacing or moving images.

## Check before uploading

```sh
python3 scripts/check_site.py
```

Also review the homepage, an expanded dissertation card, the project collection, and a case study at desktop and phone widths. The site has no external JavaScript or stylesheet dependencies. `.nojekyll` allows GitHub Pages to serve the files directly.

Changes are prepared locally. Upload or push only after review.
