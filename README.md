# Habit Grid

> Live site (pending GH Publisher deployment): `https://peterkuo.github.io/habit-grid/`
> Public directory: `https://peterkuo.github.io/webApps/`

**Habit Grid** (`v001 · Beta`) is a fast, quiet, offline-first habit tracker featuring unlimited habits, a GitHub-style annual contribution heatmap, streak tracking, and one-click JSON backup. No accounts, no subscriptions, no ads, and zero external CDN requests.

## Features

- **Unlimited habits**: Add, edit, recolor (6 muted ink tones), set weekly targets, and delete with safe two-step confirmation.
- **GitHub-style annual heatmap**: 53-week × 7-day grid with year navigation, intensity legend, keyboard/tap day selection, and per-habit filtering.
- **Ready-to-try sample data**: Opens immediately with 5 realistic sample habits and ~149 days of history so you can explore right away; clear or reset anytime.
- **Backfill & Undo**: Step to any past date to check in or uncheck, with one-tap Undo for toggles, edits, deletes, imports, and resets.
- **One-click JSON backup & restore**: Export your habits and check-in history as JSON; import safely with preview and Merge / Replace options.
- **Offline PWA & single-file HTML**: Works offline via Service Worker when installed to Home Screen (iOS Safari / Android Chrome), or download a fixed standalone `habit-grid.html` from Help (`?` / `Ctrl+S` / `⌘S`).
- **18 languages & RTL support**: Automatic detection from primary browser language with English fallback, plus manual switcher including `ar` (RTL).

## Privacy & Analytics

- All habits and check-in records are stored locally in your browser only. Nothing is uploaded.
- Online visits on `https://peterkuo.github.io/habit-grid/` send a single cookieless page view count to GoatCounter (`https://taione.goatcounter.com/count`) using the fixed path `/habit-grid/` and title `habit-grid`. No personal parameters, habit names, or check-in data are ever sent. Local previews, offline files, and archived versions never send analytics.

## Platforms & Install

- **iPhone / iPad (Safari)**: Open `?` → Share → Add to Home Screen → Add.
- **Android (Chrome)**: Open `?` → ⋮ menu → Install or Add to Home screen.
- **Desktop**: Use in any modern browser, or save the offline single-file HTML via `Ctrl+S` / `⌘S`.

## Development

Requires Node.js 22.15+.

```bash
node tools/icons.mjs           # Regenerate icons/app-{180,192,512}.png
node tools/prepare-preview.mjs # Prepare release version & rebuild offline.html
node --test tools/verify.mjs   # Run automated static/unit verification
node tools/preview.mjs         # Start local preview server on http://127.0.0.1:4173
```

## License & Author

MIT License — see [LICENSE](LICENSE).
I write under the pen name **TaiOne**, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.
