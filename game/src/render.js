// Gobble Dash drawing: the whole autumn farm, kitchen yard and pine road are painted
// with canvas shapes each frame — turkey, farmer, ovens, flying knives, hay, fences,
// corn, the freedom gate, HUD, and the title / paused / caught / escaped panels.

import { FARMER, FONT_STACK, FREEDOM_METRES, PALETTE, RUN, STAGE, TURKEY } from './config.js';
import { KIND_CORN, KIND_FENCE, KIND_GOLDEN, KIND_HAY, KIND_KNIFE, KIND_OVEN, stageForDistance } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function fitCanvas() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.floor(window.innerWidth * dpr);
    const h = Math.floor(window.innerHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    view.scale = Math.min(w / STAGE.width, h / STAGE.height);
    view.x = (w - STAGE.width * view.scale) / 2;
    view.y = (h - STAGE.height * view.scale) / 2;
  }

  function drawTurkey(x, y, state, ducking) {
    const blink = state.invulnerable > 0 && Math.floor(state.invulnerable * 12) % 2 === 0;
    ctx.save();
    ctx.globalAlpha = blink ? 0.35 : 1;
    const bodyH = ducking ? TURKEY.duckHeight : TURKEY.height;
    const bodyY = STAGE.groundY - bodyH;
    const bob = state.onGround ? Math.abs(Math.sin(state.legPhase)) * 4 : 0;
    // Tail feathers: a fan of autumn arcs behind the body.
    for (let i = 0; i < 5; i += 1) {
      const angle = -0.9 + i * 0.42;
      ctx.save();
      ctx.translate(x + 8, bodyY + bodyH - 14 - bob);
      ctx.rotate(angle);
      ctx.fillStyle = PALETTE.turkeyTail[i];
      ctx.beginPath();
      ctx.ellipse(0, -26, 11, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Legs scissoring while running.
    ctx.strokeStyle = PALETTE.beak;
    ctx.lineWidth = 5;
    const legSwing = state.onGround ? Math.sin(state.legPhase) * 14 : 8;
    ctx.beginPath();
    ctx.moveTo(x + 34, STAGE.groundY - bob - 2); ctx.lineTo(x + 34 + legSwing, STAGE.groundY);
    ctx.moveTo(x + 54, STAGE.groundY - bob - 2); ctx.lineTo(x + 54 - legSwing, STAGE.groundY);
    ctx.stroke();
    // Body, wing, head, wattle and beak.
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath(); ctx.ellipse(x + 46, bodyY + bodyH / 2 - bob, 42, bodyH / 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.turkeyWing;
    ctx.beginPath(); ctx.ellipse(x + 42, bodyY + bodyH / 2 - bob + 2, 24, 13, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.turkeyHead;
    ctx.beginPath(); ctx.arc(x + 82, bodyY + 6 - bob, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.wattle;
    ctx.beginPath(); ctx.ellipse(x + 88, bodyY + 18 - bob, 6, 10, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.beak;
    ctx.beginPath(); ctx.moveTo(x + 94, bodyY + 2 - bob); ctx.lineTo(x + 110, bodyY + 8 - bob); ctx.lineTo(x + 94, bodyY + 13 - bob); ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath(); ctx.arc(x + 84, bodyY + 3 - bob, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawFarmer(gap, state) {
    const x = TURKEY.x - gap - 58;
    if (x < -90) return;
    const bob = Math.abs(Math.sin(state.legPhase * 1.15)) * 5;
    ctx.save();
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath(); ctx.arc(x + 30, 486 - bob, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.fillRect(x + 8, 462 - bob, 46, 9);
    ctx.fillRect(x + 18, 448 - bob, 26, 16);
    ctx.fillStyle = PALETTE.farmerCoat;
    roundRect(ctx, x + 10, 500 - bob, 42, 62, 8); ctx.fill();
    // Outstretched grabbing arm and the carving fork in the other hand.
    ctx.strokeStyle = PALETTE.farmerCoat; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(x + 48, 516 - bob); ctx.lineTo(x + 76, 506 - bob); ctx.stroke();
    ctx.strokeStyle = PALETTE.knifeBlade; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + 6, 516 - bob); ctx.lineTo(x - 8, 492 - bob); ctx.stroke();
    ctx.fillStyle = '#5b3a1e';
    const swing = Math.sin(state.legPhase * 1.15) * 13;
    ctx.fillRect(x + 14, 560 - bob, 11, 48 + swing * 0.2);
    ctx.fillRect(x + 36, 560 - bob, 11, 48 - swing * 0.2);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `700 17px ${FONT_STACK}`;
    ctx.textAlign = 'center';
    if (gap < FARMER.dangerGap + 40) ctx.fillText('Come back, dinner!', x + 32, 428 - bob);
    ctx.restore();
  }

  function drawEntity(entity) {
    const { x, y } = entity;
    ctx.save();
    if (entity.kind === KIND_OVEN) {
      ctx.fillStyle = PALETTE.ovenBody; roundRect(ctx, x, y, entity.width, entity.height, 8); ctx.fill();
      ctx.fillStyle = PALETTE.ovenDoor; roundRect(ctx, x + 12, y + 34, entity.width - 24, 58, 6); ctx.fill();
      ctx.fillStyle = PALETTE.ovenGlow;
      ctx.globalAlpha = 0.65 + Math.sin(entity.wobble * 2) * 0.25;
      roundRect(ctx, x + 20, y + 46, entity.width - 40, 34, 4); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#111827'; ctx.fillRect(x + 10, y + 10, entity.width - 20, 12);
      ctx.fillStyle = PALETTE.white; ctx.font = `700 15px ${FONT_STACK}`; ctx.textAlign = 'center';
      ctx.fillText('HOT OVEN', x + entity.width / 2, y + 112);
    } else if (entity.kind === KIND_KNIFE) {
      const tilt = Math.sin(entity.wobble) * 0.12;
      ctx.translate(x + entity.width / 2, y + entity.height / 2); ctx.rotate(tilt);
      ctx.fillStyle = PALETTE.knifeBlade;
      ctx.beginPath(); ctx.moveTo(-52, 0); ctx.lineTo(18, -13); ctx.lineTo(30, 0); ctx.lineTo(18, 13); ctx.closePath(); ctx.fill();
      ctx.fillStyle = PALETTE.knifeHandle; roundRect(ctx, 28, -7, 26, 14, 5); ctx.fill();
      ctx.fillStyle = PALETTE.ink; ctx.font = `700 13px ${FONT_STACK}`; ctx.textAlign = 'center';
      ctx.fillText('CARVING KNIFE!', 0, -24);
    } else if (entity.kind === KIND_HAY) {
      ctx.fillStyle = PALETTE.hay; roundRect(ctx, x, y, entity.width, entity.height, 16); ctx.fill();
      ctx.strokeStyle = '#b8912a'; ctx.lineWidth = 3;
      for (let i = 1; i < 4; i += 1) { ctx.beginPath(); ctx.moveTo(x + i * 21, y + 6); ctx.lineTo(x + i * 21 - 6, y + entity.height - 6); ctx.stroke(); }
    } else if (entity.kind === KIND_FENCE) {
      ctx.fillStyle = PALETTE.fence;
      ctx.fillRect(x, y + 16, entity.width, 10); ctx.fillRect(x, y + 42, entity.width, 10);
      for (let i = 0; i < 3; i += 1) ctx.fillRect(x + 8 + i * 34, y, 12, entity.height);
    } else if (entity.kind === KIND_CORN || entity.kind === KIND_GOLDEN) {
      const golden = entity.kind === KIND_GOLDEN;
      ctx.fillStyle = golden ? '#ffd94d' : PALETTE.corn;
      ctx.beginPath(); ctx.ellipse(x + 17, y + 17, 11, 17, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = PALETTE.cornHusk;
      ctx.beginPath(); ctx.ellipse(x + 8, y + 28, 10, 6, -0.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + 26, y + 28, 10, 6, 0.6, 0, Math.PI * 2); ctx.fill();
      if (golden) { ctx.fillStyle = PALETTE.white; ctx.font = `700 12px ${FONT_STACK}`; ctx.textAlign = 'center'; ctx.fillText('★', x + 17, y - 4); }
    }
    ctx.restore();
  }

  function drawScenery(state) {
    const stage = stageForDistance(state.metres);
    const sky = ctx.createLinearGradient(0, 0, 0, STAGE.horizonY);
    sky.addColorStop(0, stage.sky); sky.addColorStop(1, stage.skyLow);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, STAGE.width, STAGE.horizonY + 40);
    ctx.fillStyle = 'rgba(255,246,200,0.9)';
    ctx.beginPath(); ctx.arc(1120, 92, 42, 0, Math.PI * 2); ctx.fill();
    // Distant barn, then kitchen chimneys, then pines, chosen by stage.
    const scroll = (state.metres * 2.2) % 640;
    ctx.fillStyle = 'rgba(90,50,30,0.55)';
    for (let i = -1; i < 3; i += 1) {
      const bx = i * 640 - scroll + 180;
      ctx.fillRect(bx, 356, 150, 114);
      ctx.beginPath(); ctx.moveTo(bx - 12, 356); ctx.lineTo(bx + 75, 302); ctx.lineTo(bx + 162, 356); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = stage.ground; ctx.fillRect(0, STAGE.horizonY, STAGE.width, STAGE.groundY - STAGE.horizonY);
    ctx.fillStyle = stage.dirt; ctx.fillRect(0, STAGE.groundY, STAGE.width, STAGE.height - STAGE.groundY);
    ctx.strokeStyle = 'rgba(43,28,16,0.35)'; ctx.lineWidth = 3;
    const dashOff = (state.metres * 9) % 90;
    for (let x = -90; x < STAGE.width + 90; x += 90) {
      ctx.beginPath(); ctx.moveTo(x - dashOff, STAGE.groundY + 44); ctx.lineTo(x - dashOff + 44, STAGE.groundY + 44); ctx.stroke();
    }
    // The freedom gate appears near the end of the road.
    if (state.metres > FREEDOM_METRES - 160) {
      const gateX = STAGE.width - (FREEDOM_METRES - state.metres) * 9 - 140;
      ctx.fillStyle = '#2f6b2f';
      for (let i = 0; i < 5; i += 1) { ctx.beginPath(); ctx.moveTo(gateX + i * 44, 470); ctx.lineTo(gateX + i * 44 + 22, 330); ctx.lineTo(gateX + i * 44 + 44, 470); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = PALETTE.cream; ctx.font = `800 30px ${FONT_STACK}`; ctx.textAlign = 'center';
      ctx.fillText('🌲 FREEDOM FOREST 🌲', gateX + 110, 300);
    }
    ctx.fillStyle = PALETTE.cream; ctx.font = `700 20px ${FONT_STACK}`; ctx.textAlign = 'right';
    ctx.fillText(stage.name, STAGE.width - 24, STAGE.height - 18);
  }

  function drawHud(state, best) {
    ctx.save();
    ctx.fillStyle = 'rgba(43,28,16,0.82)'; roundRect(ctx, 16, 14, 560, 64, 12); ctx.fill();
    ctx.fillStyle = PALETTE.cream; ctx.font = `800 24px ${FONT_STACK}`; ctx.textAlign = 'left';
    ctx.fillText(`Score ${state.score}`, 34, 54);
    ctx.font = `700 22px ${FONT_STACK}`;
    ctx.fillText(`Distance ${Math.floor(state.metres)} / ${FREEDOM_METRES} m`, 220, 54);
    // Lives as hearts.
    for (let i = 0; i < RUN.startLives; i += 1) {
      ctx.fillStyle = i < state.lives ? PALETTE.heart : 'rgba(255,255,255,0.25)';
      ctx.font = `30px ${FONT_STACK}`; ctx.fillText('♥', 596 + i * 36, 56);
    }
    ctx.fillStyle = PALETTE.cream; ctx.font = `700 18px ${FONT_STACK}`;
    ctx.fillText(`Corn ${state.cornEaten}`, 716, 52);
    ctx.fillText(`Best ${best}`, 850, 52);
    // Progress bar to freedom.
    ctx.fillStyle = 'rgba(43,28,16,0.82)'; roundRect(ctx, 16, 88, 700, 20, 10); ctx.fill();
    ctx.fillStyle = '#7bc950'; roundRect(ctx, 19, 91, 694 * Math.min(1, state.metres / FREEDOM_METRES), 14, 7); ctx.fill();
    // Farmer danger meter.
    const danger = 1 - Math.min(1, Math.max(0, (state.farmerGap - FARMER.caughtGap) / (FARMER.startGap - FARMER.caughtGap)));
    ctx.fillStyle = 'rgba(43,28,16,0.82)'; roundRect(ctx, 900, 88, 364, 30, 10); ctx.fill();
    ctx.fillStyle = danger > 0.72 ? '#e5534b' : danger > 0.45 ? '#f2a81d' : '#7bc950';
    roundRect(ctx, 1006, 95, 248 * danger, 16, 8); ctx.fill();
    ctx.fillStyle = PALETTE.cream; ctx.font = `700 16px ${FONT_STACK}`;
    ctx.fillText(danger > 0.72 ? 'FARMER!!' : 'FARMER:', 914, 109);
    if (state.messageSeconds > 0) {
      ctx.fillStyle = PALETTE.panelEdge; ctx.font = `800 30px ${FONT_STACK}`; ctx.textAlign = 'center';
      ctx.fillText(state.message, STAGE.width / 2, 150);
    }
    ctx.restore();
  }

  function drawPanel(lines, accent) {
    ctx.save();
    ctx.fillStyle = 'rgba(30,18,8,0.88)';
    roundRect(ctx, 240, 120, 800, 430, 22); ctx.fill();
    ctx.strokeStyle = accent; ctx.lineWidth = 5; roundRect(ctx, 240, 120, 800, 430, 22); ctx.stroke();
    ctx.textAlign = 'center';
    let y = 196;
    for (const line of lines) {
      ctx.fillStyle = line.color || PALETTE.cream;
      ctx.font = `${line.bold ? 800 : 600} ${line.size || 26}px ${FONT_STACK}`;
      ctx.fillText(line.text, STAGE.width / 2, y);
      y += (line.gap || 44);
    }
    ctx.restore();
  }

  function draw(state, screen, best, entities) {
    fitCanvas();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#1d130a'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawScenery(state);
    for (const entity of entities) drawEntity(entity);
    if (screen !== SCREEN_TITLE) drawFarmer(state.farmerGap, state);
    drawTurkey(TURKEY.x, state.turkeyY, state, state.ducking);
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(state, best);
    if (screen === SCREEN_TITLE) {
      drawPanel([
        { text: '🦃  GOBBLE DASH  🦃', size: 56, bold: true, color: PALETTE.panelEdge, gap: 62 },
        { text: 'Barnyard Breakout — you are the turkey!', size: 27, gap: 40 },
        { text: 'Thanksgiving is coming and Farmer Bram wants YOU for dinner.', size: 23, gap: 34 },
        { text: 'Outrun him for 1,800 m to the Freedom Forest.', size: 23, gap: 48 },
        { text: 'SPACE / ↑  jump the ovens, hay and fences', size: 23, gap: 34 },
        { text: '↓  duck under the flying carving knives', size: 23, gap: 34 },
        { text: 'Grab corn to score — and keep the farmer off your tail!', size: 23, gap: 54 },
        { text: 'Press SPACE or click to RUN!', size: 30, bold: true, color: '#7bc950' },
      ], PALETTE.panelEdge);
    } else if (screen === SCREEN_PAUSED) {
      drawPanel([
        { text: 'PAUSED', size: 48, bold: true, color: PALETTE.panelEdge, gap: 70 },
        { text: `Score ${state.score}   •   ${Math.floor(state.metres)} m`, size: 27, gap: 54 },
        { text: 'Press P, Esc or Space to keep running', size: 24 },
      ], PALETTE.panelEdge);
    } else if (screen === SCREEN_CAUGHT) {
      drawPanel([
        { text: 'CAUGHT!', size: 58, bold: true, color: PALETTE.heart, gap: 66 },
        { text: 'Farmer Bram got his Thanksgiving dinner… this time.', size: 25, gap: 44 },
        { text: `You ran ${Math.floor(state.metres)} m  •  Score ${state.score}`, size: 28, bold: true, gap: 38 },
        { text: `Corn eaten ${state.cornEaten}  •  Best ${best}`, size: 24, gap: 58 },
        { text: 'Press SPACE or click to try again!', size: 29, bold: true, color: '#7bc950' },
      ], PALETTE.heart);
    } else if (screen === SCREEN_ESCAPED) {
      drawPanel([
        { text: 'YOU ESCAPED! 🎉', size: 54, bold: true, color: '#7bc950', gap: 66 },
        { text: 'Safe in the Freedom Forest — no dinner table for you!', size: 25, gap: 44 },
        { text: `Full ${FREEDOM_METRES} m!  Score ${state.score} (+500 bonus)`, size: 26, bold: true, gap: 38 },
        { text: `Corn eaten ${state.cornEaten}  •  Lives left ${state.lives}  •  Best ${best}`, size: 24, gap: 58 },
        { text: 'Press SPACE or click to run again!', size: 29, bold: true, color: PALETTE.panelEdge },
      ], '#7bc950');
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  return { draw };
}
