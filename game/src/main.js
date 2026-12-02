// main.js - boots Sunpatch Garden in the page.
// Plain play starts a fresh year on a random seed. A `?shot=` address
// instead grows a garden with the bot and poses it for a screenshot:
// the picture is the game's own state, played by its own rules.

import { createGame } from './garden.js';
import { botDay } from './bot.js';
import { drawGame, VIEW_W, VIEW_H } from './render.js';
import { handleClick, handleKey } from './input.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || '1') || 1;

const state = createGame(seed);
const ui = { selectedBed: 0, tool: 'water', seedId: 'sprout' };

// Pose a screenshot scene: let the bot garden up to a morning, then set
// the tool and bed the way a player would for the picture.
function poseShot(name) {
  const mornings = { cover: 5, autumn: 8, winter: 11, end: 13 };
  const target = mornings[name] || 1;
  while (!state.over && state.day < target) botDay(state);
  if (name === 'end') {
    while (!state.over) botDay(state);
  }
  ui.tool = 'water';
  ui.selectedBed = 7;
  ui.seedId = 'pumpkin';
}

const shot = params.get('shot');
if (shot) poseShot(shot);

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

function frame() {
  drawGame(ctx, state, ui);
}

canvas.addEventListener('click', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (VIEW_W / rect.width);
  const y = (event.clientY - rect.top) * (VIEW_H / rect.height);
  handleClick(state, ui, x, y);
  frame();
});

window.addEventListener('keydown', (event) => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(event.key)) {
    event.preventDefault();
  }
  handleKey(state, ui, event.key);
  frame();
});

frame();
