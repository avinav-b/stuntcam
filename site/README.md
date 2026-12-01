# stuntcam.dev

The website: the home page and the docs, built with [Astro](https://astro.build) into static HTML (no client framework).

```sh
cd site
npm ci
npm run dev       # http://localhost:4321
npm run build     # static site in site/dist
```

- `src/pages/index.astro`: the home page. `src/content/docs/*.md`: the docs, one page each; `src/lib/site.ts` holds
  their order in the sidebar. The version shown comes from the repository's `VERSION` file at build time.
- `public/assets/`: the design system (layout, type, buttons, motion, the hero's effect, the diagram and the two scroll
  moments), copied as plain files and loaded unchanged. `public/site.css` and `public/site.js` are this site's own
  additions: the logo, the terminal and Simulator drawings, light and dark themes, the docs layout and Copy buttons.
- `public/llms.txt`, `public/robots.txt`: served as they are. `sitemap.xml` is generated from the pages.

## Deploying

Every push to `main` that changes `site/` or `VERSION` builds the site and deploys `site/dist` to Cloudflare
(`.github/workflows/site.yml`): stuntcam.dev is a Worker that only serves these static files, set up in
`wrangler.jsonc`. To deploy again without a change, run that workflow by hand: Actions → site → Run
workflow. CI (`.github/workflows/checks.yml`) builds the site on every pull request, so a broken build shows up before
the merge.

The workflow needs two secrets in the repository's settings (Secrets and variables → Actions):

| Name | Value |
|---|---|
| `CLOUDFLARE_API_TOKEN` | A Cloudflare account API token with the permission Account → Workers Scripts → Edit |
| `CLOUDFLARE_ACCOUNT_ID` | The Cloudflare account id |
