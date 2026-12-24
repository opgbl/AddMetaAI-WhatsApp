'use strict';

const fs = require('fs');
const path = require('path');

let beforeLog = null;
let afterLog = null;
function setLogHooks(before, after) {
  beforeLog = before;
  afterLog = after;
}

const LOG_FILE = path.join(__dirname, '..', 'data', 'bot.log');
try { fs.mkdirSync(path.dirname(LOG_FILE), { recursive: true }); } catch {}

function log(text) {
  const [date, time] = new Date().toLocaleString('sv-SE').split(' ');
  beforeLog?.();
  console.log(`[${time}] ${text}`);
  afterLog?.();
  try {
    fs.appendFileSync(LOG_FILE, `${date} [${time}] ${text}\n`);
  } catch {}
}

module.exports = { log, setLogHooks };
