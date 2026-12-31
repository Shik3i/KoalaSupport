<div align="center">
  <img src="./site/assets/koalastuff-logo-128.png" alt="KoalaStuff Logo" width="128" />
  <h1>KoalaStuff Support</h1>
  <p>The support page behind <strong><a href="https://support.koalastuff.net">support.koalastuff.net</a></strong> — rate an extension, see what the server costs, then the Ko-fi link.</p>

  <p>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="License MIT" /></a>
    <img src="https://img.shields.io/badge/Tracking-Zero-success?style=for-the-badge" alt="Zero Tracking" />
    <img src="https://img.shields.io/badge/Build-None%20(static)-blueviolet?style=for-the-badge" alt="No build step" />
  </p>
</div>

> [!NOTE]
> One static page, hand-written HTML/CSS/JS, no build step, no backend, no analytics, no cookies. Colour-blocked editorial layout: deep-green hero band, cream rating band, ink ledger band, green Ko-fi band. Instrument Serif (self-hosted, OFL) for display type, system sans for body, system mono for labels, paper grain, strict CSP, light + dark via `prefers-color-scheme`.

---

## What the page does

1. **Hero band** (`#0c311e` in light mode) — brand bar with the three section links, one headline, one paragraph, a mono trust line, and a cropped koala silhouette as watermark.
2. **01 Rate an extension** (cream band) — one row per shipped extension (KoalaSync, KoalaShot) plus a general "Something else" row. A visitor picks 1–5 stars and/or writes a line; **Send** (pill, disabled until there is a rating or text) opens their own mail app with a pre-filled `mailto:` draft, **Copy** appears as fallback. Nothing is sent or stored by the page.
3. **02 What it costs** (ink band) — a ledger: Hetzner VPS `MONTHLY`, Domains `YEARLY`, Chrome Web Store `ONCE`. An optional total row stays hidden until `data-monthly-cost` is filled in.
4. **03 Ko-fi** (green band, flips to cream in dark mode) — the one big link: `ko-fi.com/koaladev`.

## Configuration (all in `site/index.html`)

| What | Where | Notes |
|---|---|---|
| Feedback address | `<body data-feedback-email="admin@koalastuff.net">` | Written into the footer link and every `mailto:`. Change it to a dedicated alias (e.g. `support@koalastuff.net`) once that mailbox exists. |
| Monthly total | `.ledger__row--total[data-monthly-cost-row]` (hidden) + `<dd class="ledger__total" data-monthly-cost>` | Fill `data-monthly-cost="€ 12 / month"` and `main.js` unhides the row and prints the value. |
| Extension rows | `.rows` → `<article class="row">` | Left: `.ext` (icon, name, tagline, `.ext__links`). Right: `<form class="rate">`. Rating radios are named `rating-<id>`; the plain row carries `rate--plain` (no stars, 42 px offset to keep the columns on one line) and takes its name from its `<h3>` ("Something else"). |
| Cost rows | `.ledger` → `.ledger__row` | `<dt>` = `.ledger__name` + `.ledger__desc`, `<dd class="ledger__cadence">` = `monthly` / `yearly` / `once` (rendered uppercase). |
| Section links | `.bar__nav` | Three anchors in the hero brand bar: `#rate`, `#costs`, `#kofi`. |

## Design system

- **Bands** (`site/styles.css`): `.band--paper`, `.band--ink`, `.band--green` each set `--band-bg` and swap the local `--ink`, `--ink-soft`, `--rule`, `--accent` values, so every component below them colours itself. `.hero-band` carries its own cream palette; in dark mode the green band flips to cream (`--band-green: #ece5d5`).
- **Light / dark tokens** in `:root` and the `prefers-color-scheme: dark` block: `--paper`, `--ink`, `--ink-soft`, `--rule`, `--rule-strong`, `--accent`, `--star-on`, `--star-off`, `--band-hero`, `--band-ink`, `--band-green`, `--on-green*`, `--amber`, `--grain-opacity`, plus `--font-display`, `--font-sans`, `--font-mono`.
- **Fonts:** `site/assets/fonts/instrument-serif-latin{,-italic}.woff2` (Instrument Serif, SIL OFL 1.1, see `assets/fonts/OFL.txt`), preloaded in `<head>`.
- **Texture:** `site/assets/noise.png` (64 px grayscale noise) tiled at 128 px via `body::after` with `opacity: var(--grain-opacity)`.
- **Watermark:** `img.mark` — the 512 px logo, `filter: brightness(0) invert(1)` for a cream silhouette at 10 % opacity, cropped by `.hero-band`.
- **Motion:** only the hero lines rise in (`@keyframes rise`); there is **no scroll-reveal** — nothing on the page can be caught invisible. Disabled under `prefers-reduced-motion`.
- **No inline styles or scripts anywhere** — the CSP has no `'unsafe-inline'`.

## Local preview

```bash
python3 -m http.server 8123 --directory site
# then open http://localhost:8123/
```

## Deploy (Caddy on the koalastuff.net VPS)

`site/` **is** the deployable folder, there is no build step.

1. Copy `site/*` to `/var/www/support` on the VPS.
2. Use `Caddyfile.example` as the `support.koalastuff.net` block (strict CSP, HSTS, asset caching, zstd/gzip, own `404.html` via `handle_errors`).
3. Remove the old `redir https://ko-fi.com/koaladev` block for this host.
4. `_headers` mirrors the same policy for Netlify-style hosts; Caddy reads its `header` blocks instead.

## Files

```
site/
  index.html      the whole page (hero band + three bands + footer)
  styles.css      band tokens, hero, rows, stars, ledger, ko-fi, footer
  main.js         star state, send-button enablement, mailto builder, copy fallback, optional total row
  404.html        one-page 404 in the hero band style
  robots.txt      allow all
  sitemap.xml     single URL
  _headers        CSP / cache policy for Netlify-style hosts
  assets/         logo, extension icons, Instrument Serif woff2 + OFL, noise.png
Caddyfile.example production Caddy block
LICENSE           MIT (© 2026 Timo)
```
