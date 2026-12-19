// Moves the Connect bubble: it appears as the pointer comes near the Connect ring, trails after
// the pointer, sits still at the ring's centre while the pointer is inside the ring (aligned),
// and fades away as the pointer leaves. Without this script there is no bubble.
//
// It also has the Connect ring step aside on a narrow screen while Journey is on screen.

import { MOBILE_QUERY } from './cascade-settings';
import { scale } from './scale';

/** How far beyond the ring's outer edge the bubble starts to appear, in design pixels. */
const REACH = 180;
/** The bubble closes about two thirds of what separates it from where it is heading in this long, in ms. */
const TRAIL = 110;
/** The bubble's size when it first appears, as a fraction of its full size. */
const SMALLEST = 0.4;
/** Below this opacity the bubble is not drawn at all. */
const UNSEEN = 0.01;

/** The bubble's offset from the ring's centre in px, its scale and its opacity. */
type Pose = { x: number; y: number; scale: number; opacity: number };

function mount(ring: HTMLElement, link: HTMLElement, bubble: HTMLElement) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const noPointer = matchMedia('(hover: none)');

  /** Where the pointer is on the screen, or null while it is off the page. */
  let pointer: { x: number; y: number } | null = null;
  const drawn: Pose = { x: 0, y: 0, scale: SMALLEST, opacity: 0 };
  let running = false;
  let last = 0;

  /** Where the bubble is heading, and whether it is aligned. */
  function heading(): { pose: Pose; aligned: boolean } {
    const box = ring.getBoundingClientRect();
    const radius = box.width / 2;
    const x = pointer ? pointer.x - (box.left + radius) : drawn.x;
    const y = pointer ? pointer.y - (box.top + radius) : drawn.y;
    const beyond = pointer ? Math.hypot(x, y) - radius : Infinity;

    if (noPointer.matches || link.matches(':focus-visible') || beyond <= 0) {
      return { pose: { x: 0, y: 0, scale: 1, opacity: 1 }, aligned: true };
    }
    // 0 at the edge of the reach, 1 at the ring's outer edge.
    const near = reducedMotion.matches ? 0 : Math.max(0, 1 - beyond / (REACH * scale()));
    return {
      pose: { x, y, scale: SMALLEST + (1 - SMALLEST) * near, opacity: near },
      aligned: false,
    };
  }

  function draw() {
    bubble.toggleAttribute('data-seen', drawn.opacity >= UNSEEN);
    bubble.style.opacity = String(drawn.opacity);
    bubble.style.transform = `translate(-50%, -50%) translate(${drawn.x}px, ${drawn.y}px) scale(${drawn.scale})`;
  }

  function frame(now: number) {
    const { pose, aligned } = heading();
    if (reducedMotion.matches || noPointer.matches) {
      // No trailing and no fading: it is where it is heading at once.
      Object.assign(drawn, pose);
    } else {
      if (drawn.opacity < UNSEEN) {
        // Coming into sight: it starts where it is heading, not where it was last seen.
        drawn.x = pose.x;
        drawn.y = pose.y;
        if (!aligned) drawn.scale = pose.scale;
      }
      // By the clock, so the bubble trails the same at any frame rate.
      // A frame can be stamped before the event that woke the bubble: never a step backwards.
      const follow = 1 - Math.exp(-Math.max(0, now - last) / TRAIL);
      for (const key of ['x', 'y', 'scale', 'opacity'] as const) drawn[key] += (pose[key] - drawn[key]) * follow;
    }
    last = now;

    const arrived =
      Math.hypot(pose.x - drawn.x, pose.y - drawn.y) < 0.1 &&
      Math.abs(pose.scale - drawn.scale) < 0.001 &&
      Math.abs(pose.opacity - drawn.opacity) < 0.001;
    if (arrived) Object.assign(drawn, pose);
    draw();

    // At rest nothing is drawn again until the pointer, the focus or the screen changes.
    running = !arrived;
    if (running) requestAnimationFrame(frame);
  }

  function wake() {
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }

  window.addEventListener('pointermove', (event) => {
    pointer = { x: event.clientX, y: event.clientY };
    wake();
  });
  document.documentElement.addEventListener('pointerleave', () => {
    pointer = null;
    wake();
  });
  // A key too: after a click, the first key press is what makes the focus a keyboard focus.
  for (const type of ['focus', 'blur', 'keyup']) link.addEventListener(type, wake);
  for (const media of [reducedMotion, noPointer]) media.addEventListener('change', wake);
  window.addEventListener('resize', wake);
  wake();
}

/**
 * On a mobile viewport the Details card takes the foot of the screen in Journey, so the ring
 * steps aside there: from Journey's arrival at the top of the screen until its end has gone up
 * past the ring's place. `ConnectRing.astro` draws the leaving and the coming back; the link is
 * out of reach of the keyboard and of assistive technology from the moment the ring leaves.
 */
function stepAsideInJourney(ring: HTMLElement, link: HTMLElement, journey: HTMLElement) {
  const narrow = matchMedia(MOBILE_QUERY);
  const update = () => {
    const { top, bottom } = journey.getBoundingClientRect();
    // A pixel of slack absorbs fractional scroll positions.
    const aside = narrow.matches && top <= 1 && bottom > ring.getBoundingClientRect().top;
    ring.toggleAttribute('data-aside', aside);
    link.inert = aside;
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}

for (const ring of document.querySelectorAll<HTMLElement>('[data-connect-ring]')) {

  const link = ring.querySelector<HTMLElement>('a');
  const bubble = ring.querySelector<HTMLElement>('[data-connect-bubble]');
  const journey = document.querySelector<HTMLElement>('#journey');
  if (link && journey) stepAsideInJourney(ring, link, journey);
  if (link && bubble) mount(ring, link, bubble);
}

// A module, so its names stay out of the other scripts' scope.
export {};
