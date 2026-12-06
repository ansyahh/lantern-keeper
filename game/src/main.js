{
var LK = window.LK;
const { drawHoverLabel, drawScene, handleClick, hotspotAt, hoverLabel, advanceDialogue, freshState, stageShot, actOn, playSound, playStep, unlockAudio, stepWalk } = LK;

// main.js: the game loop and the wiring between the parts.
// One job: run the game. It owns the clock, the canvas, and the moment Pip
// arrives somewhere and the world answers.


const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

let state = freshState();
let mouse = { x: -1, y: -1 };
let lastStepSound = 0;

// A staged shot renders one honest frame of the game and stays there.
if (shot !== null) {
  stageShot(shot, state);
  drawScene(ctx, state, null);
} else {
  let last = performance.now();
  requestAnimationFrame(function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    state.time += dt;
    if (state.screen === 'play') {
      const arrived = stepWalk(state, dt);
      if (state.pipTarget !== null && state.time - lastStepSound > 0.28) {
        playStep();
        lastStepSound = state.time;
      }
      if (arrived && state.pendingAction !== null) {
        const action = state.pendingAction;
        state.pendingAction = null;
        playSound(actOn(state, action.hotspot, action.item));
      }
    }
    const hover = state.screen === 'play' ? hotspotAt(mouse.x, mouse.y)?.id ?? null : null;
    drawScene(ctx, state, hover);
    const label = hoverLabel(state, mouse.x, mouse.y);
    if (label !== null) drawHoverLabel(ctx, mouse.x, mouse.y, label);
    requestAnimationFrame(frame);
  });
}

canvas.addEventListener('pointermove', (event) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = ((event.clientX - rect.left) / rect.width) * canvas.width;
  mouse.y = ((event.clientY - rect.top) / rect.height) * canvas.height;
});

canvas.addEventListener('pointerleave', () => {
  mouse.x = -1;
  mouse.y = -1;
});

canvas.addEventListener('pointerdown', (event) => {
  unlockAudio();
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
  const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
  const result = handleClick(state, x, y);
  if (result === 'restart') {
    state = freshState();
    state.screen = 'play';
    mouse = { x: -1, y: -1 };
  } else if (result === 'click') {
    playSound('step');
  }
});

document.addEventListener('keydown', (event) => {
  // Space or Enter turns the dialogue's pages, like a click on the bar.
  if ((event.key === ' ' || event.key === 'Enter') && state.screen === 'play') {
    if (state.dialogue !== null) {
      event.preventDefault();
      advanceDialogue(state);
    }
  }
});

}
