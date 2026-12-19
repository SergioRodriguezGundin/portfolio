# Content is laid out in the Stage and scales with the screen

The page was laid out against the whole screen, with its sizes fixed in pixels. On an ultrawide or 4K screen that spread the content apart, with the Index at one edge and the Details card and Connect ring at the other, and left the type small against the Cases, whose size follows the screen's height. We now lay every section's content out inside the Stage, a centred region never wider than twice its height, and multiply every size by one factor, `max(1, min(width / 1920, height / 950))`. A screen larger than 1920 by 950 shows the composition a maximised browser shows on a 1920 by 1080 monitor, enlarged. The Grid, the Ribbon, the Pointer halo and the Loading screen still cover the whole screen, and their squares grow by the same factor.

## Considered Options

- **Cap the proportion only, and leave the sizes in pixels.** The content would stop spreading, but on a 4K screen without system scaling the Index would stay half the size it has at 1080p.
- **A 16:9 Stage.** A maximised browser on a 1920 by 1080 monitor is about 2:1, so this would narrow the layout where it is already right.
- **A letterbox, with the Grid cut at the Stage's edges.** It shows a hard edge in the middle of the screen.
- **Scale by the height alone.** A monitor turned upright (1080 by 1920) would get type twice as large on a screen no wider than before.

## Consequences

- On a screen larger than the reference, the browser's zoom does not enlarge the content: zooming shrinks the screen in CSS pixels, the factor falls by as much, and the two cancel. Zoom takes effect again once the screen is below 1920 by 950 in CSS pixels. We accept this as the cost of showing the same composition on every large screen.
- The factor has no upper limit, and is never below 1: a laptop or a narrow screen is laid out exactly as before.
- Sizes stay in pixels, each multiplied by the factor; the root font size is left alone.
- The Grid's pitch is the design system's 8 pixels times the factor, rounded to a whole pixel so the squares stay sharp.
- The Cascade's scene still fills the screen, so its Cases run on past the Stage's edges and are not cut at them. The Held Case still stands in what the Index and the Details card leave free between them, which is now inside the Stage; in a relief it still travels a whole screen, not a whole Stage, so it leaves the screen.
- The Passage is unchanged: the Stage's centre is the screen's centre.
