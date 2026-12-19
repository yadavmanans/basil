# Basil Hospitality Website

Static multi-page site, ready for Vercel (no build step).

## Structure

```
index.html            Home (plain HTML + CSS + JS)
assets/css/home.css   Home page styles
assets/js/home.js     Home page behaviour (intro, cuisines, celebrations, reveals)
about.html, services.html, kitchens.html, menu.html, events.html, contact.html
_runtime/             Runtime used by the inner pages
favicon.svg
vercel.json           Clean URLs (/about instead of /about.html)
serve.ps1             Local preview
```

## Run locally

```powershell
.\serve.ps1
```

Open `http://localhost:4173`.

## Deploy

```powershell
npm i -g vercel
vercel --prod
```

Framework: Other, no build command, output directory `.`.

## Notes

- The home intro plays automatically; **Skip intro** or `Esc` skips it. It is shortened when arriving from another page and skipped for reduced-motion users.
- Edit `index.html` directly (it is no longer generated from the design file).
