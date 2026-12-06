{
var LK = window.LK;
const { HOTSPOTS, HUD, ROOM, advanceDialogue, startWalk } = LK;

// input.js: the mouse and the keyboard, translated into intentions.
// One job: decide what a click means. Clicking the floor walks Pip there;
// clicking a hotspot walks her to it and then acts; clicking an inventory
// slot picks that item up to try on things; clicking the dialogue bar
// moves the conversation on.


/** The hotspot whose rectangle holds (x, y), or null. */
function hotspotAt(x, y) {
  for (const spot of HOTSPOTS) {
    const r = spot.rect;
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return spot;
  }
  return null;
}

/** The inventory slot index at (x, y), or -1. */
function slotAt(state, x, y) {
  const inv = HUD.inventory;
  for (let i = 0; i < state.inventory.length; i += 1) {
    const sx = inv.x + 84 + i * (HUD.slot.w + HUD.slot.gap);
    if (x >= sx && x < sx + HUD.slot.w && y >= inv.y + 5 && y < inv.y + 5 + HUD.slot.h) return i;
  }
  return -1;
}

/**
 * Handle a click at canvas coordinates (x, y). Returns 'click' when the
 * click did something the caller should acknowledge with a sound, or null.
 * `onArrive` is called by main.js when Pip reaches her destination.
 */
function handleClick(state, x, y) {
  if (state.screen === 'title') {
    state.screen = 'play';
    return 'click';
  }
  if (state.screen === 'won') {
    // A fresh game, same room, same story.
    return 'restart';
  }
  // The dialogue bar eats clicks first: they turn its pages.
  const bar = HUD.dialogue;
  if (state.dialogue !== null && x >= bar.x && x < bar.x + bar.w && y >= bar.y && y < bar.y + bar.h) {
    advanceDialogue(state);
    return 'click';
  }
  // The inventory strip: pick an item up, or put it back down.
  const slot = slotAt(state, x, y);
  if (slot >= 0) {
    const id = state.inventory[slot];
    state.selected = state.selected === id ? null : id;
    return 'click';
  }
  // A hotspot: walk to it, then act on it (with the held item, if any).
  const spot = hotspotAt(x, y);
  if (spot !== null) {
    state.pendingAction = { hotspot: spot.id, item: state.selected };
    startWalk(state, spot.at.x);
    return 'click';
  }
  // Bare floor: just walk there. Pip stops at the floor line.
  if (y > ROOM.floorY) {
    state.pendingAction = null;
    startWalk(state, x);
    return 'click';
  }
  return null;
}

/** The hover label for the mouse position, or null when nothing is there. */
function hoverLabel(state, x, y) {
  if (state.screen !== 'play') return null;
  const bar = HUD.dialogue;
  if (state.dialogue !== null && x >= bar.x && x < bar.x + bar.w && y >= bar.y && y < bar.y + bar.h) {
    return 'Click to continue';
  }
  const slot = slotAt(state, x, y);
  if (slot >= 0) {
    const id = state.inventory[slot];
    return state.selected === id ? `Put away the ${id}` : `Hold up the ${id}`;
  }
  const spot = hotspotAt(x, y);
  if (spot === null) return null;
  if (state.selected !== null) return `Use ${state.selected} on ${spot.label.toLowerCase()}`;
  return spot.label;
}

Object.assign(LK, { hotspotAt, handleClick, hoverLabel });

}
