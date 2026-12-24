'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const deps = require(path.join(ROOT, 'package.json')).dependencies || {};

function stale(name) {
  try {
    const file = path.join(ROOT, 'node_modules', name, 'package.json');
    const have = JSON.parse(fs.readFileSync(file, 'utf8')).version;
    return /^\d/.test(deps[name]) && have !== deps[name];
  } catch {
    return true;
  }
}

console.log(Object.keys(deps).filter(stale).join(' '));
