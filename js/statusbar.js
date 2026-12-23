// The strip behind the clock and battery. Android will not yet let an installed web app draw there,
// it only lets us choose the strip's colour, so this keeps it the same colour as whatever is at the
// top of the screen. (On iPad and iPhone the app draws behind the clock: see the status-bar-style
// line in index.html. Android will do the same by itself once Chrome allows it.)
//
// The colour is worked out from the layers under the top edge. A picture or canvas has no colour
// of its own to read, so whoever draws one can name its top colour: node.dataset.top = '#26232f'.

const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
probe.canvas.width = 1; probe.canvas.height = 1;

// Lays colours over each other, bottom one first, and gives back the result as rgb().
export function blend(...colours) {
  probe.clearRect(0, 0, 1, 1);
  for (const colour of colours) { probe.fillStyle = colour; probe.fillRect(0, 0, 1, 1); }
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
  return `rgb(${r}, ${g}, ${b})`;
}

const seeThrough = (colour) => colour === 'transparent' || /,\s*0(\.\d+)?\)$/.test(colour);

function topColour() {
  const layers = [];
  for (const node of document.elementsFromPoint(window.innerWidth / 2, 1)) {
    const colour = node.dataset.top || getComputedStyle(node).backgroundColor;
    layers.unshift(colour);
    if (!seeThrough(colour)) break;
  }
  return blend('#0b3d5c', ...layers);
}

let shown = '';
let waiting = false;
function match() {
  waiting = false;
  const colour = topColour();
  if (colour === shown) return;
  shown = colour;
  document.querySelector('meta[name="theme-color"]').setAttribute('content', colour);
}

// Look again whenever a screen, a pop-up or a named colour changes.
export function startStatusBar() {
  const soon = () => { if (!waiting) { waiting = true; requestAnimationFrame(match); } };
  new MutationObserver(soon).observe(document.body, {
    childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'data-top', 'data-surface', 'hidden'],
  });
  window.addEventListener('resize', soon);
  soon();
}
