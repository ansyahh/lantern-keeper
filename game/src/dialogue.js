{
var LK = window.LK;

// dialogue.js: every line anyone says in the cottage.
// One job: the words. Bram remembers what you have done; the narrator
// answers a wrong use with a reason from the story, never a shrug.

// Bram's greeting changes with the lamp-lighting chain. He is the one who
// tells you where the key is, and he notices each step after it.
const BRAM_LINES = {
  start: [
    'The lamp\'s gone dark, Pip. Storm\'s coming in off the bay, and the ships will be feeling for the rocks.',
    'The key to the sea-chest is in my coat pocket — I put it there and forgot it, like everything else these days.',
  ],
  talked: [
    'Coat pocket, Pip. The brass key. Then the chest under the window — the oil can is in there.',
  ],
  key: [
    'Aye, that\'s the one. The chest under the window holds the oil can. Mind the lock — it sticks in the damp.',
  ],
  chest: [
    'There\'s the oil. Fill the lamp, then strike a match. Steady hands, now — the wick is older than you are.',
  ],
  oil: [
    'Pour it slow. A full lamp is a promise to every ship out there.',
  ],
  filled: [
    'She\'s full. One match, Pip. One match and the whole bay can see us.',
  ],
  lit: [
    'There she burns! Look at her, Pip — the whole bay can see us now. You\'re a proper keeper tonight.',
  ],
};

// What the narrator says when you look at, or try, each thing.
const LOOK_LINES = {
  fire: 'The fire pops and sighs. Bram\'s chair is warm enough for two.',
  window:
    'Rain hammers the glass. Out past the breakwater, the dark shape of the lighthouse waits for its light.',
  door: 'The door rattles in its frame. No one goes out in this weather — the work is in here.',
  rug: 'A rug Bram\'s wife wove, forty years gone. The pattern is a map of the bay, stitched in red and gold.',
  lampDry:
    'The hanging lamp is dry as a bone. No match will help it until it has oil in its belly.',
  lampFilled: 'The lamp is full of oil, its wick trimmed. It only wants a match now.',
  lampLit: 'The lamp burns bright and steady, throwing warm light across the whole room.',
  chestLocked: 'Locked tight. The brass key should fit — if I had it.',
  chestOpen: 'The chest stands open, empty now but for straw and the smell of the sea.',
  chestEmpty: 'Nothing left in the chest but straw.',
  coatEmpty: 'Just Bram\'s coat now, smelling of pipe smoke and rain.',
  mantelEmpty: 'The mantel holds only dust and a chipped mug now.',
  matchesTaken: 'Six matches in a red box. Bram strikes them on the stone — I\'ll do the same.',
  keyTaken: 'The brass key, heavy and warm from the coat. It has to be the chest key.',
  oilTaken: 'The oil can, full to the brim. It sloshes like the sea it came from.',
};

// Answers when the player holds one thing up to another thing it does not fit.
// Each is a reason from the story, not a generic refusal.
const WRONG_USE_LINES = {
  'key-lamp': 'The key is for a lock, not a lamp. The lamp wants oil, then a flame.',
  'key-mantel': 'Nothing on the mantel needs unlocking.',
  'key-bram': 'Bram chuckles. "Keep it, Pip. It\'s yours to use, not to show me."',
  'matches-chest': 'A match won\'t open a lock. The chest wants its key.',
  'matches-coat': 'No need to set Bram\'s coat alight. The key is in its pocket.',
  'matches-bram': '"Not near my beard, Pip," Bram says, without opening his eyes.',
  'oil-mantel': 'Oil on the mantel would only make a mess Bram would have to live with.',
  'oil-chest': 'The oil belongs in the lamp, not back in the chest.',
  'oil-bram': 'Bram waves you off. "Save it for the lamp, Pip."',
  'oil-coat': 'The coat is wet enough already.',
  'key-window': 'The window isn\'t locked — it\'s just shut against the storm.',
  'matches-window': 'Lighting a match at the window would only show the rain my own face.',
  'oil-window': 'Pouring oil out the window helps no ship at all.',
  'key-door': 'The door is bolted from inside. It isn\'t locked with a key.',
  'matches-door': 'No. The storm stays out there, and I stay in here.',
  'oil-door': 'The door needs no oil. The lamp does.',
  'key-rug': 'Nothing under the rug but floorboards.',
  'matches-rug': 'Bram would have my hide if I struck a match over his wife\'s rug.',
  'oil-rug': 'Not on the rug. Bram\'s wife wove that with her own hands.',
  'key-fire': 'The key isn\'t for the fire. Keep it for the chest.',
  'matches-fire': 'The fire is already burning. The lamp is the one that\'s dark.',
  'oil-fire': 'Pouring oil on the fire would make a flare Bram would never forgive.',
};

// The win banner and the line under it.
const WIN_LINES = {
  title: 'THE LAMP BURNS AGAIN',
  sub: 'Dawn breaks over the bay. The ships find the light — and the light finds them.',
};

Object.assign(LK, { BRAM_LINES, LOOK_LINES, WRONG_USE_LINES, WIN_LINES });

}
