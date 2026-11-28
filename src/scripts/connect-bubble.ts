// The Connect bubble opens with CSS alone on hover and keyboard focus. This script adds
// the tap toggle, Escape and tap-outside to close, and keeps aria-expanded truthful.

function mount(bubble: HTMLElement) {
  const toggle = bubble.querySelector('button');
  if (!toggle) return;

  const sync = () => {
    const open =
      !bubble.hasAttribute('data-dismissed') &&
      (bubble.hasAttribute('data-open') || bubble.matches(':hover, :focus-within'));
    toggle.setAttribute('aria-expanded', String(open));
  };
  const pin = (open: boolean) => {
    bubble.toggleAttribute('data-open', open);
    sync();
  };

  toggle.addEventListener('click', () => {
    bubble.removeAttribute('data-dismissed');
    pin(!bubble.hasAttribute('data-open'));
  });
  // Escape closes it even while the pointer or the focus is still on it;
  // it can open again once both have left.
  bubble.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    bubble.setAttribute('data-dismissed', '');
    pin(false);
  });
  document.addEventListener('pointerdown', (event) => {
    if (!bubble.contains(event.target as Node)) pin(false);
  });
  for (const type of ['pointerenter', 'pointerleave', 'focusin', 'focusout']) {
    // After the event, so :hover and :focus-within have settled.
    bubble.addEventListener(type, () =>
      requestAnimationFrame(() => {
        if (!bubble.matches(':hover, :focus-within')) bubble.removeAttribute('data-dismissed');
        sync();
      }),
    );
  }
}

document.querySelectorAll<HTMLElement>('[data-connect-bubble]').forEach(mount);

// A module, so its names stay out of the other scripts' scope.
export {};
