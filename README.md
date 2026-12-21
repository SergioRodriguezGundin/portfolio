# Sergio Rodríguez Gundín

My career as a shelf of 3D game cases you can pick up, turn round and open.

**[www.sergiorodriguezgundin.dev](https://www.sergiorodriguezgundin.dev)**

<!-- The tour video goes here: drag `tour-small.webm` (from `pnpm capture small-video`) into GitHub's editor and keep the line it writes. -->

![Six game cases in a row, one per project, in front of a ribbon of blue and yellow squares](docs/readme/cascade.webp)

## What is in it

Each project I have worked on is a game case. Its cover is drawn in three inks after a game genre that fits the project, its back lists the stack as system requirements, and the disc inside carries the project's key ideas as stickers.

| Intro | A case, held |
| :---: | :---: |
| ![The first screen: a low-poly portrait behind the words "Software Engineer"](docs/readme/intro.webp) | ![The La Liga Fantasy case out of the row, beside the project's details](docs/readme/selected.webp) |

| Intro, on a phone | The cases, on a phone |
| :---: | :---: |
| ![The first screen on a phone](docs/readme/mobile-intro.webp) | ![The row of cases on a phone, the Fanship case at the front](docs/readme/mobile.webp) |

## Built with

- **Astro**, as a static site.
- **three.js** for the cases, the disc and the portrait, drawn in real time. Where 3D cannot be drawn, or motion is not welcome, the projects are a plain list.
- **Tailwind CSS** and a small design system of four colours, kept in [`docs/design-system/`](docs/design-system/).
- **TypeScript** throughout.
- A [three-ink dither](scripts/dither/) of my own for the cover illustrations.

## How it is specified

There is no test suite beyond one smoke test. What the site does, and why, is written down instead:

- [`GLOSSARY.md`](GLOSSARY.md) names every part of the page and says how it behaves.
- [`docs/adr/`](docs/adr/) records the decisions that would be hard to undo.

I built it working with AI agents, and those two are what they work from.

## Commands

| Command | Action |
| :--- | :--- |
| `pnpm install` | Installs dependencies |
| `pnpm dev` | Starts the dev server at `localhost:4321` |
| `pnpm build` | Checks the types and builds the site to `./dist/` |
| `pnpm preview` | Serves the build locally |
| `pnpm check` | Checks the types and runs the smoke test |
| `pnpm dither` | Turns a picture into a cover illustration |
| `pnpm capture` | Takes this README's pictures and video from the build, raw |
