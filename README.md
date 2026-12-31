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
> One static page, hand-written HTML/CSS/JS, no build step, no backend, no analytics, no cookies. Editorial layout: Instrument Serif (self-hosted, OFL) for display type, system sans for body, system mono for labels, paper grain, hairline rules, light + dark via `prefers-color-scheme`, strict CSP.

---

## What the page does

1. **Hero** — one headline, one paragraph, a quiet index of the three sections. No buttons, no marketing panels.
2. **01 Rate an extension** — one row per shipped extension (KoalaSync, KoalaShot) plus a general "Something else" row. A visitor picks 1–5 stars and/or writes a line; **Send** opens their own mail app with a pre-filled `mailto:` draft, **Copy** is the fallback when no mail client is configured. Nothing is sent or stored by the page.
3. **02 What it costs** — a ledger of what the money pays for: the Hetzner VPS, the domains, the one-time Chrome Web Store registration, each with a cadence label (`monthly` / `yearly` / `once`).
4. **03 Ko-fi** — the one big link: `ko-fi.com/koaladev`.

## Configuration (all in `site/index.html`)

| What | Where | Notes |
|---|---|---|
| Feedback address | `<body data-feedback-email="admin@koalastuff.net">` | Written into the footer link and every `mailto:`. Change it to a dedicated alias (e.g. `support@koalastuff.net`) once that mailbox exists. |
| Monthly total | `<div class="ledger__row ledger__row--total" data-monthly-cost-row hidden>` + `<dd class="ledger__total" data-monthly-cost>` | Hidden by default. Fill `data-monthly-cost="€ 12 / month"` and `main.js` unhides the row and prints the value. |
| Extension rows | `.rows` → `<article class="row">` | Left: `.ext` (icon, name, tagline, `.ext__links`). Right: `<form class="rate">`. Rating radios are named `rating-<id>`; the plain row carries `rate--plain` (no stars) and `data-extension="KoalaStuff"`. |
| Cost rows | `.ledger` → `.ledger__row` | `<dt>` = name + `.ledger__desc`, `<dd class="ledger__cadence">` = `monthly` / `yearly` / `once`. Add rows freely; the total row stays last. |
| Hero index | `.hero__index` | Three anchor links (`#rate`, `#costs`, `#kofi`). It is the only section navigation — the header holds just the brand. |

## Design system

- **Tokens** in `:root` (and the `prefers-color-scheme: dark` block): `--paper`, `--ink`, `--ink-soft`, `--rule`, `--rule-strong`, `--accent`, `--star-on`, `--star-off`, `--glow`, `--grain-opacity`, plus the font stacks `--font-display`, `--font-sans`, `--font-mono`.
- **Fonts:** `site/assets/fonts/instrument-serif-latin{,-italic}.woff2` (Instrument Serif, SIL OFL 1.1, licence in `assets/fonts/OFL.txt`), preloaded in `<head>`. Icons and logo come from `KoalaLanding/src/assets`.
- **Texture:** `site/assets/noise.png` (64 px grayscale noise) tiled at 128 px via `body::after` with `opacity: var(--grain-opacity)`.
- **Motion:** hero lines rise in on load; sections fade in through `IntersectionObserver` (`html[data-reveal] .reveal`). Sections stay visible without JS, and everything is disabled under `prefers-reduced-motion`.
- **No inline styles or scripts anywhere** — the CSP has no `'unsafe-inline'`.

## Local preview

```bash
python3 -m http.server 8123 --directory site
# then open http://localhost:8123/
```

## Deploy (Caddy on the koalastuff.net VPS)

`site/` **is** the deployable folder, there is no build step.

1. Copy `site/*` to `/var/www/support` on the VPS.
2. Use `Caddyfile.example` as the `support.koalastuff.net` block (strict CSP, HSTS, asset caching, zstd/gzip).
3. Remove the old `redir https://ko-fi.com/koaladev` block for this host.
4. `_headers` mirrors the same policy for Netlify-style hosts; Caddy reads its `header` blocks instead.

## Files

```
site/
  index.html      the whole page
  styles.css      tokens, layout, stars, ledger, motion
  main.js         star state, mailto builder, copy fallback, optional total row, reveal
  404.html        one-page 404 in the same style
  robots.txt      allow all
  sitemap.xml     single URL
  _headers        CSP / cache policy for Netlify-style hosts
  assets/         logo, extension icons, Instrument Serif woff2 + OFL, noise.png
Caddyfile.example production Caddy block
LICENSE           MIT (© 2026 Timo)
```
