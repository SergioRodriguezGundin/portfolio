# 06: The head and the manifest are correct

**What to build:** What the page tells crawlers, link previews and the install prompt is right. Today it names two different Twitter handles, both longer than a handle can be; the canonical URL has a special case for localhost; the charset comes after the title; and the manifest declares one SVG as two fixed sizes.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] The two invalid Twitter handle metas are removed (site and creator). The card, title, description and image metas stay.
- [ ] The canonical URL is the page's real URL, with no localhost branch and no fallback that never runs.
- [ ] The charset meta is the first thing in the head, before the title.
- [ ] The SEO component has no prop that it never reads.
- [ ] The manifest lists the SVG icon once, with `sizes` "any".
- [ ] The built page's head is read once to confirm.

## Comments

**2026-12-21, review.** The real Twitter/X handle was not given. If Sergio supplies one (15 characters at most), it goes in both metas instead of removing them.
