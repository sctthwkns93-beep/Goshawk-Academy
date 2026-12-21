// The loading screen (in index.html, so it shows before any of this has downloaded).
// bootStep moves its bar on to a fraction (0 to 1); bootDone fades it away.
export function bootStep(fraction) {
  if (window.goshawkBoot) window.goshawkBoot.step(fraction);
}
export function bootDone() {
  if (window.goshawkBoot) window.goshawkBoot.done();
}
