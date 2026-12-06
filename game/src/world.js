{
var LK = window.LK;
const { BRAM_LINES, LOOK_LINES, WRONG_USE_LINES, giveItem, say } = LK;

// world.js: what happens when Pip reaches a hotspot.
// One job: the rules. Each hotspot has one story-sensible action; an item
// held up to a hotspot is tried against it first, and a wrong pair is
// answered with a reason, never a shrug.


/**
 * Run the action for `hotspot` (by id), with `item` the inventory item the
 * player is holding up, or null. Returns the sound to play: 'talk',
 * 'pickup', 'unlock', 'pour', 'strike', 'win', 'step' or null.
 */
function actOn(state, hotspot, item) {
  if (item !== null) return useItemOn(state, hotspot, item);
  switch (hotspot) {
    case 'bram': {
      const stage = state.lampLit ? 'lit' : state.lampFilled ? 'filled' : state.hasOil ? 'oil' : state.chestOpen ? 'chest' : state.hasKey ? 'key' : state.talked ? 'talked' : 'start';
      for (const line of BRAM_LINES[stage]) say(state, 'Bram', line);
      state.talked = true;
      return 'talk';
    }
    case 'coat': {
      if (!state.hasKey) {
        giveItem(state, 'key');
        say(state, '', LOOK_LINES.keyTaken);
        return 'pickup';
      }
      say(state, '', LOOK_LINES.coatEmpty);
      return null;
    }
    case 'chest': {
      if (!state.chestOpen) {
        if (state.hasKey) {
          state.chestOpen = true;
          giveItem(state, 'oil');
          say(state, '', 'The lock gives with a clunk. Inside, wrapped in straw: the oil can.');
          say(state, '', LOOK_LINES.oilTaken);
          return 'unlock';
        }
        say(state, '', LOOK_LINES.chestLocked);
        return null;
      }
      say(state, '', LOOK_LINES.chestEmpty);
      return null;
    }
    case 'lamp': {
      if (state.lampLit) {
        say(state, '', LOOK_LINES.lampLit);
        return null;
      }
      if (!state.lampFilled) {
        if (state.hasOil) {
          state.lampFilled = true;
          say(state, '', 'You pour the oil in, slow and steady. The wick drinks it up.');
          return 'pour';
        }
        say(state, '', LOOK_LINES.lampDry);
        return null;
      }
      if (state.hasMatches) {
        state.lampLit = true;
        state.screen = 'won';
        state.wonAt = state.time;
        say(state, '', 'The match catches. The wick takes — and the lamp blooms into light.');
        return 'win';
      }
      say(state, '', LOOK_LINES.lampFilled);
      return null;
    }
    case 'mantel': {
      if (!state.hasMatches) {
        giveItem(state, 'matches');
        say(state, '', LOOK_LINES.matchesTaken);
        return 'pickup';
      }
      say(state, '', LOOK_LINES.mantelEmpty);
      return null;
    }
    case 'fire':
      say(state, '', LOOK_LINES.fire);
      return null;
    case 'window':
      say(state, '', LOOK_LINES.window);
      return null;
    case 'door':
      say(state, '', LOOK_LINES.door);
      return null;
    case 'rug':
      say(state, '', LOOK_LINES.rug);
      return null;
    default:
      return null;
  }
}

/** Try inventory `item` on `hotspot`. The right pair works; any other pair is answered in-story. */
function useItemOn(state, hotspot, item) {
  if (item === 'key' && hotspot === 'chest') return actOn(state, 'chest', null);
  if (item === 'oil' && hotspot === 'lamp') return actOn(state, 'lamp', null);
  if (item === 'matches' && hotspot === 'lamp') return actOn(state, 'lamp', null);
  const line = WRONG_USE_LINES[`${item}-${hotspot}`];
  if (line !== undefined) {
    say(state, '', line);
    return null;
  }
  // An item on a hotspot with no written answer: the sensible default.
  return actOn(state, hotspot, null);
}

Object.assign(LK, { actOn });

}
