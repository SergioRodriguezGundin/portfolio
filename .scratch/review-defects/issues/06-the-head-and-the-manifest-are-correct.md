# 06: The head and the manifest are correct

**What to build:** What the page tells crawlers, link previews and the install prompt is right. Today it names two different Twitter handles, both longer than a handle can be; the canonical URL has a special case for localhost; the charset comes after the title; and the manifest declares one SVG as two fixed sizes.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [x] The two invalid Twitter handle metas are removed (site and creator). The card, title, description and image metas stay.
- [x] The canonical URL is the page's real URL, with no localhost branch and no fallback that never runs.
- [x] The charset meta is the first thing in the head, before the title.
- [x] The SEO component has no prop that it never reads.
- [x] The manifest lists the SVG icon once, with `sizes` "any".
- [x] The built page's head is read once to confirm.

## Comments

**2026-12-21, review.** The real Twitter/X handle was not given. If Sergio supplies one (15 characters at most), it goes in both metas instead of removing them.

**2026-12-21, agent.** Done on `review-defects`. No handle was supplied, so `twitter:site` and `twitter:creator` are gone; the card, title, description and image metas stay. The canonical link and `og:url` are `Astro.url.href`, with no localhost branch, and the SEO component lost its `canonical` prop, which the Layout only ever filled with that same value, and `preload`, which it never read. The charset meta is the first thing in the head. The manifest lists `/favicon.svg` once, with `sizes` "any". `pnpm build` passes, types included. The built `dist/index.html` was read: the head opens with the charset, then the title; the canonical and `og:url` are `https://www.sergiorodriguezgundin.dev/`; the two image metas point at `/images/preview.jpg` on that host; no handle metas. Not checked: how X, LinkedIn or an install prompt take the result.
