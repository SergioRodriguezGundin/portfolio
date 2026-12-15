# 05: The Cascade mirrored, and only the Active Case floats

**What to build:** the Cascade is a full mirror of today's. The Cases behind the Active Case stand to its right, each overlapped by the one in front of it; a Case that has been passed leaves by the left; each Case's yaw is mirrored too, so no Case hides the Cover of the next. A sideways drag follows the new direction: pulling the Cascade from right to left still brings the next Case.

Only the Active Case floats, without stopping; the others are still. The tilt with the pointer stays for the whole Cascade.

The starting values go in the scene settings for both screen sizes and are tuned by eye in the settings panel. How the black plastic down a Case's left reads in the mirrored pose is checked by eye in review, with the Approach starting from the new pose.

**Blocked by:** 04

**Status:** ready-for-agent

- [x] The Cases behind the Active Case are drawn to its right on both screen sizes
- [x] A click on a Case to the right of the Active Case makes it the Active Case
- [x] A drag from right to left moves to the next Case, and from left to right to the previous one
- [x] The settings panel shows the mirrored values and still copies them out
- [ ] By eye: passed Cases leave by the left, every Cover behind is partly in view, and only the Active Case floats
- [ ] By eye: the Approach starts from the Active Case's new pose without a jump

## Comments

- The starting values are today's with the sign of `camera.posX`, `case.yaw`, `case.roll` and `cascade.right` turned, on both screen sizes: an exact mirror. The held pose is measured from the camera, so the Held Case stands where it did.
- The strips of light the Glass reflects are mirrored with the Cascade, so they still stand clear of the Active Case's Cover.
- A Case floats by as much as it is at the front: while the Active Case changes, the one leaving stops floating as the one arriving starts, with no jump.
- By eye, left for Sergio in the settings panel: the three checks above. On a wide screen the Connect ring stands over the foot of the Cases behind, and only two of them fit on screen; on a narrow one each Case behind shows a thin strip of its Cover.
