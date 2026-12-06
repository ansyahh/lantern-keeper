{
// Lantern Keeper — a one-room point-and-click adventure.
// config.js: the canvas, the palette, and where everything in the room sits.
// One job: constants. Nothing here draws or decides; it only names things.

const VIEW = { width: 1280, height: 720 };

// The room is one painted scene. The floor line is where Pip walks; the wall
// above it holds the fireplace, the window, the coat hook and the lamp.
const ROOM = {
  floorY: 560, // top of the floorboards
  horizonY: 560,
  wallTop: 0,
};

// Warm cottage palette: amber firelight against a cold storm blue.
const PALETTE = {
  wallDark: '#3a2a1e',
  wall: '#4d3826',
  wallLight: '#5d4630',
  floor: '#6b4a2f',
  floorDark: '#54371f',
  floorLight: '#7d5a38',
  wood: '#7a5233',
  woodDark: '#5a3a22',
  brass: '#d9a441',
  brassDark: '#a67c2e',
  fireOrange: '#ff9a2e',
  fireYellow: '#ffd76a',
  stormBlue: '#1d2f45',
  stormDark: '#122031',
  seaGreen: '#274b5c',
  rugRed: '#8e2f32',
  rugGold: '#d9a441',
  parchment: '#f2e3c2',
  ink: '#2e2118',
  lampGlow: '#ffcf6e',
  dawnGold: '#f7c873',
};

const PIP = {
  width: 54,
  height: 118,
  walkSpeed: 230, // pixels per second
  startX: 640,
  scarf: '#b03a2e',
  coat: '#3f5a44',
  skin: '#e8b98d',
  hair: '#4a2f1d',
  boots: '#2e2118',
};

const BRAM = {
  x: 350, // centre of the armchair
  y: 470, // floor under the chair
  chair: '#6e2f2a',
  blanket: '#4a6b8a',
  beard: '#e8e2d2',
  skin: '#d9a67c',
};

// Hotspots: what can be clicked, where it is, and what the cursor calls it.
// `at` is the floor point Pip walks to before acting.
const HOTSPOTS = [
  {
    id: 'door',
    label: 'The storm door',
    rect: { x: 0, y: 240, w: 90, h: 320 },
    at: { x: 130, y: 545 },
    glimmer: { x: 45, y: 260 },
  },
  {
    id: 'fire',
    label: 'Warm by the fire',
    rect: { x: 110, y: 380, w: 130, h: 180 },
    at: { x: 240, y: 545 },
    glimmer: { x: 175, y: 400 },
  },
  {
    id: 'mantel',
    label: 'Take the matchbox',
    rect: { x: 90, y: 290, w: 220, h: 50 },
    at: { x: 200, y: 545 },
    glimmer: { x: 270, y: 285 },
  },
  {
    id: 'bram',
    label: 'Talk to Bram',
    rect: { x: 270, y: 340, w: 160, h: 220 },
    at: { x: 450, y: 545 },
    glimmer: { x: 350, y: 360 },
  },
  {
    id: 'coat',
    label: 'Search the coat',
    rect: { x: 440, y: 250, w: 110, h: 220 },
    at: { x: 495, y: 545 },
    glimmer: { x: 495, y: 270 },
  },
  {
    id: 'rug',
    label: 'Look at the rug',
    rect: { x: 520, y: 560, w: 280, h: 90 },
    at: { x: 660, y: 600 },
    glimmer: { x: 660, y: 580 },
  },
  {
    id: 'lamp',
    label: 'The hanging lamp',
    rect: { x: 600, y: 60, w: 90, h: 170 },
    at: { x: 645, y: 545 },
    glimmer: { x: 645, y: 120 },
  },
  {
    id: 'chest',
    label: 'Open the sea-chest',
    rect: { x: 850, y: 430, w: 190, h: 120 },
    at: { x: 945, y: 545 },
    glimmer: { x: 945, y: 445 },
  },
  {
    id: 'window',
    label: 'Look out the window',
    rect: { x: 1060, y: 130, w: 180, h: 260 },
    at: { x: 1150, y: 545 },
    glimmer: { x: 1150, y: 150 },
  },
];

// Inventory items, in the order they can be found.
const ITEMS = {
  key: { id: 'key', name: 'Brass key', blurb: 'Heavy, warm from the coat.' },
  matches: { id: 'matches', name: 'Matchbox', blurb: 'Six matches left. Maybe five.' },
  oil: { id: 'oil', name: 'Oil can', blurb: 'Sloshes. Smells of the sea.' },
};

// The dialogue bar and the inventory strip sit at the bottom of the screen.
const HUD = {
  dialogue: { x: 90, y: 596, w: 1100, h: 62 },
  inventory: { x: 90, y: 664, w: 1100, h: 44 },
  slot: { w: 190, h: 34, gap: 12 },
};

window.LK = { VIEW, ROOM, PALETTE, PIP, BRAM, HOTSPOTS, ITEMS, HUD };

}
