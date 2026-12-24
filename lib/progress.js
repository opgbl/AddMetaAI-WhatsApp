'use strict';

const readline = require('readline');
const t = require('./i18n');

const out = process.stdout;
let total = 0;
let done = 0;
let shown = '';

function clearBar() {
  if (!shown) return;
  readline.cursorTo(out, 0);
  readline.clearLine(out, 0);
}

function drawBar() {
  if (shown) out.write(shown);
}

function render() {
  const ratio = done / total;
  const info = ` ${Math.floor(ratio * 100)}% ${done}/${total}`;
  const width = Math.max(5, Math.min(20, (out.columns || 80) - info.length - t.loading.length - 4));
  const filled = Math.floor(ratio * width);
  const text = `${t.loading} [${'█'.repeat(filled)}${'░'.repeat(width - filled)}]${info}`;
  if (text === shown) return;
  clearBar();
  shown = text;
  drawBar();
}

function stopBar() {
  clearBar();
  total = 0;
  shown = '';
}

function startBar(count) {
  stopBar();
  if (!out.isTTY || !(count > 0)) return;
  total = count;
  done = 0;
  render();
}

function stepBar() {
  if (!total || done >= total) return;
  done++;
  render();
}

function finishBar() {
  if (!total) return;
  done = total;
  render();
  out.write('\n');
  shown = '';
  total = 0;
}

module.exports = { startBar, stepBar, finishBar, stopBar, clearBar, drawBar };
