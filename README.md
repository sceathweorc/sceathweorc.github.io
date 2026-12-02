# sceathweorc.github.io

The Sceathweorc org site. One page: a forge where Bagworm explains what a
wrapper here is, and the wrappers that exist so far.

Live at <https://sceathweorc.github.io/>.

React, TypeScript, Vite and Tailwind v4, the same stack as
[smiduweorc.github.io](https://github.com/Smiduweorc/smiduweorc.github.io).
Node 24 or later. The build prerenders the page into `dist/index.html`, so it
reads without JavaScript, and the page makes no network calls at runtime.

## The forge

`src/forge/` is everything that moves. `Bagworm.tsx` holds the first-visit
greeting (once per browser, Escape skips it) and the figure that talks on the
page. `Workshop.tsx` is the bench, where each order is carried drawer to
drawer by the insect it is built on. Neither starts moving under
`prefers-reduced-motion`, and the bench has a button that stops it.

Bagworm's frame is grml's drawing in `art/bagworm_hammer.svg`.
`python3 scripts/build-mascot.py` (needs Pillow and Chromium) turns it into
two frames in `public/mascot/`: grey lines for dark palettes and black lines
(`bagworm_hammer_ink.webp`) for light ones. It drops Excalidraw's background
and rasterizes the hammer and wrench, which are emoji in the export and would
otherwise depend on the visitor's fonts. The output is committed. The insect
masks in `public/collection/` are copied from Smiduweorc's, which makes them.

## Adding a wrapper

Add an entry to `STRAYS` in `src/wrappers.ts`, with every field taken from the
repo. Stage says whether it is on npm and what is unfinished, in a few words.
A host other than Dung Beetle or Aphid needs its mask copied into
`public/collection/` and an entry in `src/forge/artwork.tsx`.

## Palettes

`src/theme.ts` has the sixteen palettes Smiduweorc's theme.ts started with,
before it was cut to five, with its own storage keys. Six colours were too dim
for text on panels and are lifted just enough to pass 4.5:1. The comment above
the list says which, with the original values. Text uses `text-secondary` or
brighter, which pass 4.5:1 on both `bg` and `panel` in every palette.
`comment` does not, so it only draws lines.

`theme.ts` also sets `data-scheme` on `<html>` to light or dark from the
palette's background, and index.css shows the matching Bagworm frame. Daylight
Survey and Monochrome Light are the light ones.

## Deploying

`.github/workflows/deploy.yml` builds and publishes on every push to `master`.
Set Settings > Pages > Source to GitHub Actions once.

The repo has to be named `sceathweorc.github.io`. Under any other name Pages
serves it from `/<repo>/`, and since `base` is `"/"` every asset 404s.

## Licence

ISC.
