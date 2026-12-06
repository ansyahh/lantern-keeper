{
var LK = window.LK;
const { PIP } = LK;

// walk.js: Pip's feet. One job: move her toward a floor point, then say so.
// She walks at a steady pace, faces where she is going, and her legs swing.


/** Point Pip at a floor x: she turns, walks, and arrives. */
function startWalk(state, targetX) {
  state.pipTarget = Math.max(70, Math.min(1210, targetX));
  state.pipFacing = state.pipTarget >= state.pipX ? 1 : -1;
}

/** Step the walk forward by `dt` seconds. Returns true on arrival. */
function stepWalk(state, dt) {
  if (state.pipTarget === null) return false;
  const dx = state.pipTarget - state.pipX;
  const step = PIP.walkSpeed * dt;
  if (Math.abs(dx) <= step) {
    state.pipX = state.pipTarget;
    state.pipTarget = null;
    state.walkPhase = 0;
    return true;
  }
  state.pipX += Math.sign(dx) * step;
  state.walkPhase = (state.walkPhase + dt * 2.4) % 1;
  state.pipFacing = Math.sign(dx);
  return false;
}

Object.assign(LK, { startWalk, stepWalk });

}
