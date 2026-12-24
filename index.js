'use strict';

const fs = require('fs');
const path = require('path');
const readline = require('readline');
const pino = require('pino');
const qrcode = require('qrcode-terminal');
const { log, setLogHooks } = require('./lib/common');
const t = require('./lib/i18n');
const { handleMetaAi } = require('./lib/metaai');
const { startBar, stepBar, finishBar, stopBar, clearBar, drawBar } = require('./lib/progress');

const AUTH_DIR = path.join(__dirname, 'baileys_auth_info');
const COMMAND_MAX_AGE_S = 120;
const RETRY_MIN_MS = 5000;
const RETRY_MAX_MS = 60000;

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

let asking = false;
function ask(q) {
  return new Promise((resolve) => {
    asking = true;
    rl.question(q, (a) => {
      asking = false;
      resolve(String(a || '').trim());
    });
  });
}

const tty = process.stdout.isTTY;
setLogHooks(
  () => {
    clearBar();
    if (asking && tty) {
      readline.clearLine(process.stdout, 0);
      readline.cursorTo(process.stdout, 0);
    }
  },
  () => {
    drawBar();
    if (asking && tty) rl.prompt(true);
  },
);

rl.on('SIGINT', () => process.exit(0));
process.on('SIGTERM', () => process.exit(0));

let sock = null;
let pairingNumber = '';
let retries = 0;
const handled = new Set();

async function askLinkMode() {
  console.log(`\n${t.linkQuestion}`);
  console.log(t.linkCode);
  console.log(t.linkQr);
  for (;;) {
    const mode = await ask(t.linkChoose);
    if (mode === '2') return '';
    if (mode !== '1') continue;
    for (;;) {
      const num = (await ask(t.phone)).replace(/\D/g, '');
      if (num.length >= 8 && num.length <= 15) return num;
      console.log(t.phoneInvalid);
    }
  }
}

function isCommand(content) {
  const text = content?.conversation
    || content?.extendedTextMessage?.text
    || content?.imageMessage?.caption
    || content?.videoMessage?.caption
    || content?.documentMessage?.caption;
  return text?.trim() === '#.';
}

function isFresh(message) {
  const ts = Number(message.messageTimestamp?.toNumber?.() ?? message.messageTimestamp) || 0;
  return Date.now() / 1000 - ts < COMMAND_MAX_AGE_S;
}

async function onMessages(current, messages, normalize) {
  for (const message of messages) {
    if (!isCommand(normalize(message.message)) || !isFresh(message)) continue;
    if (handled.has(message.key.id)) continue;
    handled.add(message.key.id);
    if (handled.size > 500) handled.delete(handled.values().next().value);
    if (!message.key.fromMe) continue;
    await handleMetaAi(current, message).catch((e) => log(t.commandError(e.message)));
  }
}

function reconnect(reason, now = false) {
  const delay = now ? 0 : Math.min(RETRY_MAX_MS, RETRY_MIN_MS * 2 ** retries++);
  log(reason === t.codeExpired ? reason : t.reconnecting(reason, delay / 1000));
  setTimeout(() => connect().catch((e) => reconnect(t.connectError(e.message))), delay);
}

async function connect() {
  const {
    default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestWaWebVersion, normalizeMessageContent, Browsers,
  } = await import('@whiskeysockets/baileys');

  const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
  const saveKeys = state.keys.set;
  state.keys.set = ({ 'message-secret': _, ...data }) => saveKeys(data);
  const linked = !!state.creds.account;
  if (!linked && !pairingNumber) pairingNumber = await askLinkMode();

  const { version } = await fetchLatestWaWebVersion({ signal: AbortSignal.timeout(10000) });
  const current = makeWASocket({
    version,
    browser: Browsers.ubuntu('Chrome'),
    logger: pino({ level: 'silent' }),
    auth: state,
    markOnlineOnConnect: false,
    syncFullHistory: false,
    shouldSyncHistoryMessage: () => false,
    shouldIgnoreJid: (jid) => !!jid && (jid.endsWith('@broadcast') || jid.endsWith('@newsletter')),
  });
  sock = current;

  current.ev.on('creds.update', saveCreds);
  current.ws.on('CB:ib,,offline_preview', (node) => {
    startBar(Number(node.content?.find?.((c) => c.tag === 'offline_preview')?.attrs?.count));
  });
  current.ws.on('frame', (node) => {
    if (node?.attrs?.offline !== undefined) stepBar();
  });
  current.ws.on('CB:ib,,offline', finishBar);

  let codeRequested = false;
  let codeShown = false;

  current.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
    if (qr && pairingNumber && !codeRequested) {
      codeRequested = true;
      try {
        const code = (await current.requestPairingCode(pairingNumber)).match(/.{1,4}/g).join('-');
        console.log(`\n${t.pairingCode(code)}`);
        console.log(t.pairingHelp);
        codeShown = true;
      } catch (e) {
        log(t.pairingFailed(e.message));
        if (current !== sock) return;
        pairingNumber = '';
        current.end(new Error('pairing code failed'));
      }
    } else if (qr && !pairingNumber) {
      qrcode.generate(qr, { small: true });
    }

    if (connection === 'open') {
      retries = 0;
      log(t.connected);
    }

    if (connection === 'close') {
      if (current !== sock) return;
      sock = null;
      stopBar();
      const code = lastDisconnect?.error?.output?.statusCode;

      if (code === DisconnectReason.loggedOut) {
        fs.rmSync(AUTH_DIR, { recursive: true, force: true });
        log(t.loggedOut);
        return process.exit(1);
      }
      if (code === DisconnectReason.connectionReplaced) {
        log(t.replaced);
        return process.exit(1);
      }
      if (code === DisconnectReason.forbidden) {
        log(t.forbidden);
        return process.exit(1);
      }

      if (codeShown && !state.creds.account && code === DisconnectReason.timedOut) {
        return reconnect(t.codeExpired, true);
      }

      reconnect(t.closed(code), code === DisconnectReason.restartRequired);
    }
  });

  current.ev.on('messages.upsert', ({ messages = [], type }) => {
    if (current === sock && type === 'notify') onMessages(current, messages, normalizeMessageContent);
  });
}

process.on('unhandledRejection', (r) => log(`Error: ${r?.stack || r}`));

connect().catch((e) => {
  log(t.startFailed(e.message));
  process.exit(1);
});
