# Cheesecake Digital website

Plain HTML, CSS and JavaScript, generated from small reusable components. No framework at runtime.

```
npm install
npm run dev      # rebuilds on save, http://localhost:4321
npm run build    # production files
npm run check    # finds broken local links, anchors and assets
```

## Where things live

| Change this | Edit |
| --- | --- |
| Contact details, social links, films, clients, page stats, process | `src/site.mjs` |
| Header, footer, buttons, contact form markup | `src/components.mjs` |
| Page copy | `src/pages/*.mjs` |
| Colours, type, spacing | `src/styles/base.css` (tokens at the top) |
| The 3D cheesecake | `src/scripts/cake.js` |
| Scroll motion | `src/scripts/main.js` |

The `.html` files in the root are generated. Edit `src/`, then build.

## Add a film

1. Put `name.mp4` (full film) and `name-preview.mp4` (short silent loop, under 1 MB) in `assets/media/`.
2. Put `name.webp` (first frame) in `assets/img/posters/`.
3. Add an entry to `FILMS` in `src/site.mjs`.

## Connect the contact form

Set `formEndpoint` in `src/site.mjs` to a URL that accepts a JSON POST and answers 2xx (Formspree, Web3Forms, your own API), then build.
Fields sent: `name`, `email`, `company`, `need`, `message`, `page`.
While it is empty, the form opens the visitor's email app with the brief written out, and offers WhatsApp and copy as alternatives.

## Deploy

Upload the root `.html` files, `assets/`, `robots.txt` and `sitemap.xml`. Leave out `_archive/`, `src/`, `scripts/`, `node_modules/` and `.claude/`. Set `404.html` as the host's not-found page.
`_archive/previous-preview/` is an untouched copy of the earlier version.
