{
var LK = window.LK;
const { giveItem, say } = LK;

// shots.js: the three stills the maker takes of the game.
// One job: stage a scene the way a player would reach it, so a screenshot
// is a real frame of the real game — never a mock-up. Each shot plays the
// rules forward from a fresh room, with no random input.


/**
 * Stage `name` on a fresh state and return the screen to show:
 * - title: the room at dusk, Pip by the rug, Bram dozing.
 * - play: mid-game — the key and the matchbox in the satchel, the chest
 *   open, Bram mid-sentence, Pip standing at the chest.
 * - solved: the lamp lit, dawn in the window, the win banner up.
 */
function stageShot(name, state) {
  state.time = 6.5; // a settled fire, rain mid-fall, sparkles mid-pulse
  if (name === 'play') {
    state.screen = 'play';
    state.talked = true;
    giveItem(state, 'key');
    giveItem(state, 'matches');
    state.chestOpen = true;
    giveItem(state, 'oil');
    state.selected = 'oil';
    state.pipX = 925;
    state.pipFacing = 1;
    say(state, 'Bram', 'There\'s the oil. Fill the lamp, then strike a match. Steady hands, now — the wick is older than you are.');
    return;
  }
  if (name === 'solved') {
    state.screen = 'won';
    state.talked = true;
    giveItem(state, 'key');
    giveItem(state, 'matches');
    state.chestOpen = true;
    giveItem(state, 'oil');
    state.lampFilled = true;
    state.lampLit = true;
    state.selected = null;
    state.wonAt = 5.3;
    state.pipX = 700;
    state.pipFacing = 1;
    say(state, '', 'The match catches. The wick takes — and the lamp blooms into light.');
    return;
  }
  // Anything else is the title shot.
  state.screen = 'title';
  state.pipX = 660;
  state.pipFacing = -1;
}

Object.assign(LK, { stageShot });

}
