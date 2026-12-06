{
var LK = window.LK;
const { BRAM, HOTSPOTS, HUD, ITEMS, PALETTE, PIP, ROOM, VIEW, WIN_LINES, progressStage } = LK;

// paint.js: everything the eye sees, drawn on one canvas.
// One job: the picture. It reads the state and never changes it.
// The room is painted in layers: wall and floor, furniture, the two people,
// the light, then the HUD. Screenshots are frames of this same painting.


/** Round a rectangle path. */
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Fill an ellipse. */
function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Wrap `text` to lines that fit `maxWidth` at the canvas's current font. */
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

/** The whole scene, in order. `hover` is the hotspot id under the mouse, or null. */
function drawScene(ctx, state, hover) {
  drawWallAndFloor(ctx, state);
  drawDoor(ctx);
  drawFireplace(ctx, state);
  drawMantel(ctx, state);
  drawBram(ctx, state);
  drawCoat(ctx, state);
  drawRug(ctx);
  drawChest(ctx, state);
  drawWindow(ctx, state);
  drawLamp(ctx, state);
  drawPip(ctx, state);
  drawGlimmers(ctx, state, hover);
  drawLight(ctx, state);
  if (state.screen === 'play') drawObjective(ctx, state);
  if (state.screen === 'play' || state.screen === 'won') drawHud(ctx, state);
  if (state.screen === 'title') drawTitle(ctx, state);
  if (state.screen === 'won') drawWinBanner(ctx, state);
}

/** Planked walls, planked floor, and the dark line where they meet. */
function drawWallAndFloor(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, ROOM.floorY);
  g.addColorStop(0, PALETTE.wallDark);
  g.addColorStop(1, PALETTE.wall);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, ROOM.floorY);
  // Wall planks: faint vertical seams and a warmer wainscot band.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let x = 64; x < VIEW.width; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, ROOM.floorY);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.wallLight;
  ctx.fillRect(0, 470, VIEW.width, 90);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, 468, VIEW.width, 3);
  // Floorboards with a soft sheen from the fire.
  const floor = ctx.createLinearGradient(0, ROOM.floorY, 0, VIEW.height);
  floor.addColorStop(0, PALETTE.floorLight);
  floor.addColorStop(1, PALETTE.floorDark);
  ctx.fillStyle = floor;
  ctx.fillRect(0, ROOM.floorY, VIEW.width, VIEW.height - ROOM.floorY);
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  for (let y = ROOM.floorY + 22; y < VIEW.height; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, ROOM.floorY - 4, VIEW.width, 6);
}

/** The storm door on the left wall: arched, banded, bolted against the weather. */
function drawDoor(ctx) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(6, 560);
  ctx.lineTo(6, 300);
  ctx.quadraticCurveTo(48, 240, 90, 300);
  ctx.lineTo(90, 560);
  ctx.closePath();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(6, 300, 84, 260);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 3;
  for (let y = 320; y < 560; y += 48) {
    ctx.beginPath();
    ctx.moveTo(6, y);
    ctx.lineTo(90, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#2b2b2b';
  ctx.fillRect(6, 340, 84, 10);
  ctx.fillRect(6, 460, 84, 10);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(74, 430, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#1d120a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(6, 560);
  ctx.lineTo(6, 300);
  ctx.quadraticCurveTo(48, 240, 90, 300);
  ctx.lineTo(90, 560);
  ctx.stroke();
}

/** The stone fireplace and its living fire. */
function drawFireplace(ctx, state) {
  const t = state.time;
  // Stone surround.
  ctx.fillStyle = '#5c5648';
  roundRect(ctx, 108, 330, 150, 230, 8);
  ctx.fill();
  ctx.fillStyle = '#6d675a';
  for (let y = 340; y < 550; y += 34) {
    ctx.fillRect(116, y, 134, 26);
  }
  // Firebox.
  ctx.fillStyle = '#17100a';
  roundRect(ctx, 132, 420, 102, 140, 6);
  ctx.fill();
  // Logs.
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(150, 540);
  ctx.lineTo(216, 520);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(216, 540);
  ctx.lineTo(150, 520);
  ctx.stroke();
  // Flames: three tongues that wobble with time.
  drawFlame(ctx, 183, 535, 46, 78 + Math.sin(t * 5) * 8, '#ff7a1a');
  drawFlame(ctx, 168, 538, 30, 52 + Math.sin(t * 7 + 1) * 6, '#ffb02e');
  drawFlame(ctx, 198, 538, 26, 46 + Math.cos(t * 6 + 2) * 6, '#ffd76a');
  // Embers rising.
  ctx.fillStyle = 'rgba(255,180,80,0.8)';
  for (let i = 0; i < 5; i += 1) {
    const ey = 500 - ((t * 30 + i * 47) % 110);
    const ex = 160 + i * 12 + Math.sin(t * 3 + i) * 5;
    ctx.beginPath();
    ctx.arc(ex, ey, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** One flame tongue: a teardrop that leans with the heat. */
function drawFlame(ctx, x, baseY, w, h, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, baseY);
  ctx.quadraticCurveTo(x - w * 0.42, baseY - h * 0.62, x + Math.sin(baseY) * 3, baseY - h);
  ctx.quadraticCurveTo(x + w * 0.42, baseY - h * 0.62, x + w / 2, baseY);
  ctx.closePath();
  ctx.fill();
}

/** The mantel shelf above the fire, where the matchbox waits. */
function drawMantel(ctx, state) {
  ctx.fillStyle = PALETTE.woodDark;
  roundRect(ctx, 92, 306, 220, 18, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, 92, 300, 220, 10, 5);
  ctx.fill();
  // A chipped mug, for company.
  ctx.fillStyle = '#7a8a99';
  roundRect(ctx, 130, 276, 22, 24, 4);
  ctx.fill();
  // The matchbox, until Pip takes it.
  if (!state.hasMatches) {
    ctx.fillStyle = '#a33327';
    roundRect(ctx, 262, 274, 34, 24, 3);
    ctx.fill();
    ctx.fillStyle = '#f2e3c2';
    ctx.fillRect(266, 280, 26, 12);
  }
}

/** Bram in his armchair by the fire, blanket over his knees, pipe in hand. */
function drawBram(ctx, state) {
  const { x, y } = BRAM;
  // Armchair.
  ctx.fillStyle = BRAM.chair;
  roundRect(ctx, x - 78, y - 150, 156, 150, 18);
  ctx.fill();
  ctx.fillStyle = '#7d3833';
  roundRect(ctx, x - 78, y - 150, 156, 46, 18);
  ctx.fill();
  ctx.fillStyle = BRAM.chair;
  roundRect(ctx, x - 92, y - 96, 26, 96, 10);
  ctx.fill();
  roundRect(ctx, x + 66, y - 96, 26, 96, 10);
  ctx.fill();
  // Bram: round shoulders, white beard, flat cap.
  ctx.fillStyle = '#5a4a68';
  ellipse(ctx, x, y - 108, 44, 40);
  ctx.fillStyle = BRAM.skin;
  ctx.beginPath();
  ctx.arc(x, y - 158, 24, 0, Math.PI * 2);
  ctx.fill();
  // Beard.
  ctx.fillStyle = BRAM.beard;
  ctx.beginPath();
  ctx.moveTo(x - 20, y - 148);
  ctx.quadraticCurveTo(x - 14, y - 118, x, y - 112);
  ctx.quadraticCurveTo(x + 14, y - 118, x + 20, y - 148);
  ctx.quadraticCurveTo(x, y - 138, x - 20, y - 148);
  ctx.fill();
  // Eyes, closed in a doze until you speak to him.
  ctx.fillStyle = '#2e2118';
  ctx.beginPath();
  ctx.arc(x - 9, y - 162, 2.2, 0, Math.PI * 2);
  ctx.arc(x + 9, y - 162, 2.2, 0, Math.PI * 2);
  ctx.fill();
  // Flat cap.
  ctx.fillStyle = '#3a3230';
  ctx.beginPath();
  ctx.ellipse(x, y - 176, 26, 9, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 26, y - 180, 52, 7);
  // Blanket over his knees, and a hand holding a pipe.
  ctx.fillStyle = BRAM.blanket;
  roundRect(ctx, x - 44, y - 78, 88, 78, 12);
  ctx.fill();
  ctx.strokeStyle = '#4a2f1d';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 34, y - 96);
  ctx.lineTo(x + 52, y - 108);
  ctx.stroke();
  ctx.fillStyle = '#2b2018';
  ctx.beginPath();
  ctx.arc(x + 54, y - 110, 5, 0, Math.PI * 2);
  ctx.fill();
}

/** Bram's oilskin coat on its hook, pocket bulging while the key is in it. */
function drawCoat(ctx, state) {
  const x = 495;
  // Hook and shoulders.
  ctx.strokeStyle = '#1d120a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(452, 262);
  ctx.lineTo(538, 262);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(x, 256, 6, 0, Math.PI * 2);
  ctx.fill();
  // The coat: mustard oilskin, collar, sleeves, pocket.
  ctx.fillStyle = '#c9a13a';
  ctx.beginPath();
  ctx.moveTo(x - 34, 268);
  ctx.quadraticCurveTo(x - 52, 330, x - 44, 452);
  ctx.lineTo(x + 44, 452);
  ctx.quadraticCurveTo(x + 52, 330, x + 34, 268);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a8842c';
  ctx.beginPath();
  ctx.moveTo(x - 34, 268);
  ctx.lineTo(x, 300);
  ctx.lineTo(x + 34, 268);
  ctx.lineTo(x + 20, 262);
  ctx.lineTo(x, 282);
  ctx.lineTo(x - 20, 262);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, 300);
  ctx.lineTo(x, 450);
  ctx.stroke();
  // Pocket bulge while the key waits inside.
  if (!state.hasKey) {
    ctx.fillStyle = '#b3922f';
    roundRect(ctx, x + 8, 380, 26, 30, 5);
    ctx.fill();
  }
}

/** The woven rug: a map of the bay in red and gold. */
function drawRug(ctx) {
  ctx.fillStyle = PALETTE.rugRed;
  ellipse(ctx, 660, 605, 150, 42);
  ctx.fill();
  ctx.strokeStyle = PALETTE.rugGold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(660, 605, 132, 34, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(660, 605, 96, 24, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.rugGold;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(660 + Math.cos(a) * 114, 605 + Math.sin(a) * 29, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // A stitched wave at the rug's heart.
  ctx.strokeStyle = PALETTE.rugGold;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i <= 20; i += 1) {
    const px = 600 + i * 6;
    const py = 605 + Math.sin(i * 0.9) * 7;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
}

/** The sea-chest under the window: locked, then open with straw inside. */
function drawChest(ctx, state) {
  const x = 850;
  const y = 430;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, x + 95, 556, 105, 12);
  ctx.fill();
  if (state.chestOpen) {
    // Open lid: hinged at the chest's back edge, leaning back over the wall.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 32);
    ctx.lineTo(x + 186, y + 32);
    ctx.lineTo(x + 156, y - 66);
    ctx.lineTo(x + 34, y - 66);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(x + 22, y + 6, 12, 30);
    ctx.fillRect(x + 156, y + 6, 12, 30);
    ctx.fillStyle = PALETTE.wood;
    roundRect(ctx, x, y + 30, 190, 88, 8);
    ctx.fill();
    ctx.fillStyle = '#d9c27a';
    ctx.fillRect(x + 12, y + 38, 166, 18);
    // Straw.
    ctx.strokeStyle = '#e8d28a';
    ctx.lineWidth = 2;
    for (let i = 0; i < 14; i += 1) {
      const sx = x + 18 + i * 12;
      ctx.beginPath();
      ctx.moveTo(sx, y + 44);
      ctx.lineTo(sx + 6, y + 54);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = PALETTE.wood;
    roundRect(ctx, x, y, 190, 118, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.woodDark;
    roundRect(ctx, x, y, 190, 34, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(x + 18, y, 14, 118);
    ctx.fillRect(x + 158, y, 14, 118);
    // Brass lock.
    ctx.fillStyle = PALETTE.brass;
    roundRect(ctx, x + 82, y + 34, 26, 30, 5);
    ctx.fill();
    ctx.fillStyle = '#2e2118';
    ctx.beginPath();
    ctx.arc(x + 95, y + 50, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + 93, y + 50, 4, 10);
  }
}

/** The arched window: storm and sea by night, dawn and a sweeping beam once lit. */
function drawWindow(ctx, state) {
  const x = 1060;
  const y = 130;
  const w = 180;
  const h = 260;
  // Frame.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 60);
  ctx.quadraticCurveTo(x + w / 2, y - 30, x + w, y + 60);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  // Glass.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + 12, y + h - 8);
  ctx.lineTo(x + 12, y + 64);
  ctx.quadraticCurveTo(x + w / 2, y - 14, x + w - 12, y + 64);
  ctx.lineTo(x + w - 12, y + h - 8);
  ctx.closePath();
  ctx.clip();
  if (state.lampLit) {
    // Dawn: gold sky, a rising sun, a calm sea, the lighthouse beam.
    const sky = ctx.createLinearGradient(0, y, 0, y + h);
    sky.addColorStop(0, '#f7c873');
    sky.addColorStop(0.6, '#e89a5a');
    sky.addColorStop(1, '#7a6a8a');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y - 30, w, h + 30);
    ctx.fillStyle = '#fff2c8';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 120, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a7a8a';
    ctx.fillRect(x, y + 190, w, h - 190);
    ctx.strokeStyle = 'rgba(255,242,200,0.7)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      const wy = y + 210 + i * 16;
      ctx.beginPath();
      ctx.moveTo(x + 20, wy);
      ctx.lineTo(x + w - 20, wy);
      ctx.stroke();
    }
  } else {
    // Storm night: dark sky, rain, black sea, the lighthouse waiting.
    const sky = ctx.createLinearGradient(0, y, 0, y + h);
    sky.addColorStop(0, PALETTE.stormDark);
    sky.addColorStop(1, PALETTE.stormBlue);
    ctx.fillStyle = sky;
    ctx.fillRect(x, y - 30, w, h + 30);
    // Rain streaks, driven by time.
    ctx.strokeStyle = 'rgba(180,200,220,0.5)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 22; i += 1) {
      const rx = x + 8 + ((i * 37) % 164);
      const ry = y + ((i * 53 + state.time * 260) % 240);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 16);
      ctx.stroke();
    }
    // Sea.
    ctx.fillStyle = '#0e1c2a';
    ctx.fillRect(x, y + 190, w, h - 190);
    ctx.strokeStyle = 'rgba(120,160,190,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      const wy = y + 208 + i * 18;
      ctx.beginPath();
      for (let px = 0; px <= w; px += 12) {
        const py = wy + Math.sin(px * 0.09 + state.time * 2 + i) * 3;
        if (px === 0) ctx.moveTo(x + px, py);
        else ctx.lineTo(x + px, py);
      }
      ctx.stroke();
    }
    // The lighthouse, dark and waiting, on its rock.
    ctx.fillStyle = '#0a141f';
    ctx.fillRect(x + 118, y + 118, 22, 76);
    ctx.beginPath();
    ctx.moveTo(x + 112, y + 118);
    ctx.lineTo(x + 146, y + 118);
    ctx.lineTo(x + 138, y + 102);
    ctx.lineTo(x + 120, y + 102);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + 129, y + 194, 34, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // Mullions.
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 6);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + 200);
  ctx.lineTo(x + w, y + 200);
  ctx.stroke();
  // Sill.
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, x - 10, y + h - 4, w + 20, 14, 4);
  ctx.fill();
}

/** The hanging lamp: a dark glass bell until it is filled and lit. */
function drawLamp(ctx, state) {
  const x = 645;
  // Chain from the ceiling.
  ctx.strokeStyle = '#2b2018';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, 0);
  ctx.lineTo(x, 78);
  ctx.stroke();
  // Brass cap and glass bell.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(x - 16, 78);
  ctx.lineTo(x + 16, 78);
  ctx.lineTo(x + 10, 96);
  ctx.lineTo(x - 10, 96);
  ctx.closePath();
  ctx.fill();
  if (state.lampLit) {
    // Lit: a bright core, a warm halo, and light spilling down.
    const halo = ctx.createRadialGradient(x, 150, 8, x, 150, 190);
    halo.addColorStop(0, 'rgba(255,210,110,0.75)');
    halo.addColorStop(1, 'rgba(255,210,110,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, 150, 190, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3c8';
    ctx.beginPath();
    ctx.moveTo(x - 26, 96);
    ctx.quadraticCurveTo(x - 34, 150, x, 168);
    ctx.quadraticCurveTo(x + 34, 150, x + 26, 96);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, 138, 12, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = state.lampFilled ? '#7a5a30' : '#3a332a';
    ctx.beginPath();
    ctx.moveTo(x - 26, 96);
    ctx.quadraticCurveTo(x - 34, 150, x, 168);
    ctx.quadraticCurveTo(x + 34, 150, x + 26, 96);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.moveTo(x - 18, 100);
    ctx.quadraticCurveTo(x - 24, 140, x - 8, 158);
    ctx.lineTo(x - 2, 150);
    ctx.quadraticCurveTo(x - 12, 120, x - 8, 100);
    ctx.closePath();
    ctx.fill();
  }
  // Brass base ring.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(x - 14, 164, 28, 8);
}

/** Pip, the apprentice keeper: red scarf, green coat, legs that swing as she walks. */
function drawPip(ctx, state) {
  const x = state.pipX;
  const groundY = 622;
  const walking = state.pipTarget !== null;
  const swing = walking ? Math.sin(state.walkPhase * Math.PI * 2) * 14 : 0;
  const bob = walking ? Math.abs(Math.sin(state.walkPhase * Math.PI * 2)) * -3 : 0;
  const f = state.pipFacing;
  ctx.save();
  ctx.translate(x, groundY + bob);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(ctx, 0, 2, 26, 6);
  ctx.fill();
  // Legs: two boots swinging opposite ways.
  ctx.fillStyle = PIP.boots;
  roundRect(ctx, -14 + swing, -26, 11, 26, 4);
  ctx.fill();
  roundRect(ctx, 3 - swing, -26, 11, 26, 4);
  ctx.fill();
  // Coat: a trapezoid that flares as she moves.
  ctx.fillStyle = PIP.coat;
  ctx.beginPath();
  ctx.moveTo(-16, -78);
  ctx.lineTo(16, -78);
  ctx.lineTo(22, -26);
  ctx.lineTo(-22, -26);
  ctx.closePath();
  ctx.fill();
  // Arms.
  ctx.strokeStyle = PIP.coat;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -72);
  ctx.lineTo(-20 - swing * 0.4, -44);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(14, -72);
  ctx.lineTo(20 + swing * 0.4, -44);
  ctx.stroke();
  // Scarf: red, fluttering behind her.
  ctx.fillStyle = PIP.scarf;
  const flutter = Math.sin(state.time * 6) * 4;
  ctx.beginPath();
  ctx.moveTo(-12, -80);
  ctx.quadraticCurveTo(-26 - f * 8, -76 + flutter, -34 - f * 10, -68 + flutter);
  ctx.lineTo(-28 - f * 8, -62 + flutter);
  ctx.quadraticCurveTo(-16, -68, -8, -72);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-14, -84, 28, 8);
  // Head and hair.
  ctx.fillStyle = PIP.skin;
  ctx.beginPath();
  ctx.arc(0, -96, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PIP.hair;
  ctx.beginPath();
  ctx.arc(0, -100, 15, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-6, -98, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(6, -98, 6, 0, Math.PI * 2);
  ctx.fill();
  // Eye, looking where she walks.
  ctx.fillStyle = '#2e2118';
  ctx.beginPath();
  ctx.arc(f * 5, -96, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Which hotspots shimmer right now: the ones with something left to do. */
function liveHotspots(state) {
  const ids = ['bram', 'lamp'];
  if (!state.hasKey) ids.push('coat');
  if (!state.hasMatches) ids.push('mantel');
  if (!state.chestOpen) ids.push('chest');
  return ids;
}

/** Golden sparkles over the hotspots that can still be used, and a ring on hover. */
function drawGlimmers(ctx, state, hover) {
  if (state.screen !== 'play') return;
  const live = liveHotspots(state);
  const pulse = 0.55 + Math.sin(state.time * 3.2) * 0.35;
  for (const spot of HOTSPOTS) {
    const active = live.includes(spot.id);
    const isHover = hover === spot.id;
    if (!active && !isHover) continue;
    const { x, y } = spot.glimmer;
    ctx.save();
    ctx.globalAlpha = active ? pulse : 0.9;
    ctx.fillStyle = '#ffd76a';
    drawSparkle(ctx, x, y, isHover ? 12 : 9);
    ctx.restore();
    if (isHover) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,215,106,0.9)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      const r = spot.rect;
      roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10);
      ctx.stroke();
      ctx.restore();
    }
  }
}

/** A four-pointed star sparkle. */
function drawSparkle(ctx, x, y, size) {
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x + size * 0.22, y - size * 0.22, x + size, y);
  ctx.quadraticCurveTo(x + size * 0.22, y + size * 0.22, x, y + size);
  ctx.quadraticCurveTo(x - size * 0.22, y + size * 0.22, x - size, y);
  ctx.quadraticCurveTo(x - size * 0.22, y - size * 0.22, x, y - size);
  ctx.fill();
}

/** Firelight, lamplight, and the dark of the room's corners. */
function drawLight(ctx, state) {
  // Warm wash from the fire on the left.
  let fire = ctx.createRadialGradient(183, 480, 20, 183, 480, 340);
  fire.addColorStop(0, 'rgba(255,150,50,0.20)');
  fire.addColorStop(1, 'rgba(255,150,50,0)');
  ctx.fillStyle = fire;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // The room's edges stay in shadow, so the middle reads as a stage.
  const vignette = ctx.createRadialGradient(640, 360, 260, 640, 360, 760);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

/** The current goal, written small at the top so the story stays in view. */
function drawObjective(ctx, state) {
  const stage = progressStage(state);
  const goal =
    stage === 'lit'
      ? 'The lamp burns. The ships are safe.'
      : stage === 'filled'
        ? 'Goal: strike a match — light the lamp.'
        : stage === 'oil'
          ? 'Goal: fill the lamp with the oil.'
          : stage === 'chest'
            ? 'Goal: open the sea-chest and take the oil.'
            : stage === 'key'
              ? 'Goal: unlock the sea-chest with the brass key.'
              : stage === 'talked'
                ? 'Goal: find the brass key in the coat pocket.'
                : 'Goal: talk to Bram — the lamp has gone dark.';
  ctx.font = 'italic 17px Georgia, serif';
  const w = ctx.measureText(goal).width + 36;
  ctx.fillStyle = 'rgba(20,14,8,0.72)';
  roundRect(ctx, 20, 14, w, 32, 16);
  ctx.fill();
  ctx.fillStyle = '#f2e3c2';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(goal, 38, 31);
  ctx.textBaseline = 'alphabetic';
}

/** The dialogue bar and the inventory strip along the bottom. */
function drawHud(ctx, state) {
  // Dialogue bar.
  if (state.dialogue !== null) {
    const bar = HUD.dialogue;
    ctx.fillStyle = 'rgba(20,14,8,0.82)';
    roundRect(ctx, bar.x, bar.y, bar.w, bar.h, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    roundRect(ctx, bar.x, bar.y, bar.w, bar.h, 10);
    ctx.stroke();
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillStyle = PALETTE.lampGlow;
    ctx.textAlign = 'left';
    const speaker = state.dialogue.speaker === '' ? 'Pip' : state.dialogue.speaker;
    ctx.fillText(speaker, bar.x + 18, bar.y + 22);
    ctx.font = '17px Georgia, serif';
    ctx.fillStyle = PALETTE.parchment;
    const lines = wrapText(ctx, state.dialogue.text, bar.w - 36);
    lines.slice(0, 2).forEach((line, i) => ctx.fillText(line, bar.x + 18, bar.y + 42 + i * 16));
    if (state.dialogueQueue.length > 0) {
      ctx.font = '13px Georgia, serif';
      ctx.fillStyle = 'rgba(242,227,194,0.7)';
      ctx.textAlign = 'right';
      ctx.fillText('click to continue ▾', bar.x + bar.w - 14, bar.y + bar.h - 10);
      ctx.textAlign = 'left';
    }
  }
  // Inventory strip: wooden bar, one slot per item, selected one raised.
  const inv = HUD.inventory;
  ctx.fillStyle = 'rgba(30,20,12,0.88)';
  roundRect(ctx, inv.x, inv.y, inv.w, inv.h, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(217,164,65,0.5)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, inv.x, inv.y, inv.w, inv.h, 8);
  ctx.stroke();
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillStyle = 'rgba(242,227,194,0.75)';
  ctx.textAlign = 'left';
  ctx.fillText('Satchel:', inv.x + 12, inv.y + 28);
  if (state.inventory.length === 0) {
    ctx.fillStyle = 'rgba(242,227,194,0.45)';
    ctx.fillText('— empty —', inv.x + 78, inv.y + 28);
  }
  state.inventory.forEach((id, i) => {
    const sx = inv.x + 84 + i * (HUD.slot.w + HUD.slot.gap);
    const sy = inv.y + 5;
    const selected = state.selected === id;
    ctx.fillStyle = selected ? 'rgba(217,164,65,0.35)' : 'rgba(255,255,255,0.06)';
    roundRect(ctx, sx, sy, HUD.slot.w, HUD.slot.h, 6);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 2;
      roundRect(ctx, sx, sy, HUD.slot.w, HUD.slot.h, 6);
      ctx.stroke();
    }
    drawItemIcon(ctx, id, sx + 18, sy + 17, 13);
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = PALETTE.parchment;
    ctx.fillText(ITEMS[id].name, sx + 36, sy + 22);
  });
  // Hint on the right of the strip.
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillStyle = 'rgba(242,227,194,0.6)';
  ctx.textAlign = 'right';
  ctx.fillText('Click a glowing thing to use it · click an item, then a thing, to try it on', inv.x + inv.w - 12, inv.y + 28);
  ctx.textAlign = 'left';
}

/** A small drawn icon for an inventory item: key, matchbox, or oil can. */
function drawItemIcon(ctx, id, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.fillStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-4, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(12, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(9, 0);
    ctx.lineTo(9, 5);
    ctx.moveTo(12, 0);
    ctx.lineTo(12, 5);
    ctx.stroke();
  } else if (id === 'matches') {
    ctx.fillStyle = '#a33327';
    roundRect(ctx, -11, -8, 22, 16, 2);
    ctx.fill();
    ctx.fillStyle = '#f2e3c2';
    ctx.fillRect(-7, -4, 14, 8);
    ctx.strokeStyle = '#f2e3c2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(4, -8);
    ctx.lineTo(8, -14);
    ctx.stroke();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(8, -14, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'oil') {
    ctx.fillStyle = '#5a6b7a';
    roundRect(ctx, -9, -6, 18, 16, 3);
    ctx.fill();
    ctx.fillStyle = '#7a8a99';
    ctx.fillRect(-3, -13, 6, 8);
    ctx.strokeStyle = '#7a8a99';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(9, -2);
    ctx.quadraticCurveTo(16, -6, 14, -12);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(14, -12, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** The title screen: the room behind a dark veil, the name, and the invitation. */
function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(10,8,6,0.68)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.font = 'bold 74px Georgia, serif';
  ctx.fillText('LANTERN KEEPER', 640, 250);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText('A one-room point-and-click tale', 640, 296);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = 'rgba(242,227,194,0.9)';
  ctx.fillText('The great lamp has gone dark, and a storm is coming in off the bay.', 640, 350);
  ctx.fillText('Help Pip relight it — talk to Bram, and mind the brass key.', 640, 378);
  const pulse = 0.6 + Math.sin(state.time * 2.5) * 0.4;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('— Click anywhere to begin —', 640, 450);
  ctx.restore();
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = 'rgba(242,227,194,0.65)';
  ctx.fillText('Click to walk · Click glowing things to use them · Your satchel sits at the bottom', 640, 500);
  ctx.textAlign = 'left';
}

/** The win banner: the lamp's light, the dawn, and what it means. */
function drawWinBanner(ctx, state) {
  const t = Math.min(1, (state.time - state.wonAt) / 1.2);
  ctx.save();
  ctx.globalAlpha = t;
  ctx.fillStyle = 'rgba(20,14,8,0.78)';
  roundRect(ctx, 240, 96, 800, 118, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.5;
  roundRect(ctx, 240, 96, 800, 118, 14);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText(WIN_LINES.title, 640, 148);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText(WIN_LINES.sub, 640, 184);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = 'rgba(242,227,194,0.8)';
  ctx.fillText('Click anywhere to play again', 640, 208);
  ctx.restore();
  ctx.textAlign = 'left';
}

/** The little label that follows the cursor over a hotspot. */
function drawHoverLabel(ctx, x, y, text) {
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(text).width + 22;
  const lx = Math.min(Math.max(8, x + 16), VIEW.width - w - 8);
  const ly = Math.max(8, y - 34);
  ctx.fillStyle = 'rgba(20,14,8,0.85)';
  roundRect(ctx, lx, ly, w, 26, 13);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1.5;
  roundRect(ctx, lx, ly, w, 26, 13);
  ctx.stroke();
  ctx.fillStyle = '#ffe9b0';
  ctx.textAlign = 'left';
  ctx.fillText(text, lx + 11, ly + 18);
}

Object.assign(LK, { wrapText, drawScene, drawItemIcon, drawHoverLabel });

}
