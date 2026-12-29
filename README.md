# Anton's personal portfolio

Source for [antonsatt.com](https://antonsatt.com), a static portfolio served by
nginx on K3s and deployed with Argo CD.

## Deployment

GitHub Actions builds the image once and checks every page, for every pull request
and every push to `main`. A push to `main` also publishes the image, and the same
image is then deployed with one command and a yes.

See [docs/deployment.md](docs/deployment.md) for how, and how to go back.

## Local preview

The site is plain HTML, CSS, and JavaScript. Preview it directly:

```bash
python3 -m http.server 8000
```

Or build the same container used in production:

```bash
docker build -t personal-portfolio:local .
docker run --rm -p 8080:80 personal-portfolio:local
```

Then open <http://localhost:8080>.

## Important files

| Path | Purpose |
|------|---------|
| `index.html`, `projects.html`, `about.html` | The three main pages. The others are one project or job each |
| `sv/` | The same pages in Swedish. Change both languages: the smoke test compares their parts and links |
| `styles.css` | Shared look, with a list of its parts at the top. `catalog.css` and `article.css` add to it |
| `script.js` | Small extras. Every page can be read without it |
| `sitemap.xml` | Every page must be listed, the smoke test checks it |
| `.github/workflows/build.yml` | Build, test and publish |
| `Dockerfile` | Reproducible nginx image for the static site |
| `.github/smoke-test.sh` | Starts the image and checks every page and file, also locally |
| `docs/deployment.md` | How it is deployed, and how to go back |
