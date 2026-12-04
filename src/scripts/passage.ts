// The Passage from Intro to Journey. The page's scroll position alone decides how far through it
// the page is: from Intro at the top of the screen to Journey's top there, one Intro's height of
// scroll. `passage.css` draws it from the scroll position itself where the browser can; elsewhere
// the progress is written into `--passage-intro` on the root for it, on every scroll.
//
// The root's `data-passage` says where the page is: `intro` before the Passage, `moving` during
// it, `journey` after it. The first time Journey has arrived, it is marked `data-wiped`, and the
// Details card's elements wipe in. With reduced motion none of this runs and the page is as it was.

const root = document.documentElement;
const intro = document.querySelector<HTMLElement>('#intro');
const journey = document.querySelector<HTMLElement>('#journey');

if (intro && journey && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  // Whether the browser draws the Passage from the scroll position by itself.
  const drawnByScroll = CSS.supports('animation-timeline: scroll()');
  const update = () => {
    const length = intro.offsetHeight;
    // How far Journey's top still is from the top of the screen. A pixel of slack at either end
    // absorbs fractional scroll positions.
    const toGo = journey.getBoundingClientRect().top;
    const progress = toGo <= 1 ? 1 : toGo >= length - 1 ? 0 : 1 - toGo / length;
    if (!drawnByScroll) root.style.setProperty('--passage-intro', progress.toFixed(4));

    const where = progress === 0 ? 'intro' : progress === 1 ? 'journey' : 'moving';
    if (root.dataset.passage !== where) root.dataset.passage = where;
    if (where === 'journey' && !('wiped' in journey.dataset)) journey.dataset.wiped = '';
  };

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}

// A module, so its names stay out of the other scripts' scope.
export {};
