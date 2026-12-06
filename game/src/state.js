{
var LK = window.LK;
const { ITEMS } = LK;

// state.js: what has happened in the room, and what the player carries.
// One job: the facts. The rules that change them live in world.js.


/** A fresh game: nothing found, nothing lit, Bram waiting by the fire. */
function freshState() {
  return {
    screen: 'title', // title | play | won
    pipX: 640, // Pip's feet, in room coordinates
    pipTarget: null, // floor x Pip is walking to, or null
    pipFacing: 1, // 1 right, -1 left
    walkPhase: 0, // leg swing, 0..1
    pendingAction: null, // { hotspot, item } to run when Pip arrives
    talked: false, // Bram has told you about the key
    hasKey: false,
    chestOpen: false,
    hasOil: false,
    lampFilled: false,
    hasMatches: false,
    lampLit: false,
    inventory: [], // item ids, in pickup order
    selected: null, // inventory item id the player is holding up, or null
    dialogue: null, // { speaker, text } shown in the dialogue bar, or null
    dialogueQueue: [], // lines waiting their turn
    hint: '', // one-line tutorial hint under the title / in the corner
    time: 0, // seconds since the scene started (drives fire, rain, glimmer)
    wonAt: 0,
  };
}

/** Pick an item up: it joins the strip, and the matching flag is set. */
function giveItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
  if (id === ITEMS.key.id) state.hasKey = true;
  if (id === ITEMS.matches.id) state.hasMatches = true;
  if (id === ITEMS.oil.id) state.hasOil = true;
  state.selected = id; // the new thing is what you are holding up
}

/** Say something in the dialogue bar, queuing it behind the current line. */
function say(state, speaker, text) {
  if (state.dialogue === null) {
    state.dialogue = { speaker, text };
  } else {
    state.dialogueQueue.push({ speaker, text });
  }
}

/** Move on to the next queued line, or close the bar. */
function advanceDialogue(state) {
  if (state.dialogueQueue.length > 0) {
    state.dialogue = state.dialogueQueue.shift();
  } else {
    state.dialogue = null;
  }
}

/** How far along the lamp-lighting chain the player is, for Bram's memory. */
function progressStage(state) {
  if (state.lampLit) return 'lit';
  if (state.lampFilled) return 'filled';
  if (state.hasOil) return 'oil';
  if (state.chestOpen) return 'chest';
  if (state.hasKey) return 'key';
  if (state.talked) return 'talked';
  return 'start';
}

Object.assign(LK, { freshState, giveItem, say, advanceDialogue, progressStage });

}
