'use strict';

const { log } = require('./common');
const t = require('./i18n');

const META_AI_JID = '867051314767696@bot';

const REQUEST_ERRORS = {
  403: t.notAllowed,
  429: t.tooMany,
};

const ADD_RESULTS = {
  ...REQUEST_ERRORS,
  200: t.added,
  402: t.inviteBlocked,
  409: t.alreadyIn,
  412: t.communityFull,
  431: t.incompatible,
  432: t.otherAi,
  500: t.groupFull,
};

async function getGroup(sock, jid) {
  const answer = await sock.query({
    tag: 'iq',
    attrs: { type: 'get', xmlns: 'w:g2', to: jid },
    content: [{ tag: 'query', attrs: { request: 'interactive' } }],
  });
  const group = answer.content.find((n) => n.tag === 'group');
  const has = (tag) => group.content.some((n) => n.tag === tag);
  return {
    subject: group.attrs.subject,
    hasMetaAi: group.content.some((n) => n.tag === 'participant' && n.attrs.jid === META_AI_JID),
    privacy: has('limit_sharing_enabled'),
    suspended: has('suspended'),
  };
}

async function addMetaAi(sock, jid) {
  const group = await getGroup(sock, jid).catch(() => null);
  const where = t.metaIn(group?.subject ?? jid);

  if (group?.hasMetaAi) {
    log(`${where}: ${t.alreadyIn}`);
    return true;
  }

  let status;
  let texts = ADD_RESULTS;
  try {
    const [res] = await sock.groupParticipantsUpdate(jid, [META_AI_JID], 'add');
    status = String(res?.status ?? t.noAnswer);
  } catch (e) {
    texts = REQUEST_ERRORS;
    status = String(e?.data || e?.message || e);
  }
  const ok = status === '200' || status === '409';
  log(`${where}: ${texts[status] || t.notAdded} (${status})`);
  if (!ok && group?.privacy) log(`${where}: ${t.privacyOn}`);
  if (!ok && group?.suspended) log(`${where}: ${t.suspended}`);
  return ok;
}

async function handleMetaAi(sock, message) {
  const jid = message.key.remoteJid;
  const ok = jid.endsWith('@g.us') && await addMetaAi(sock, jid);
  try {
    await sock.sendMessage(jid, { react: { text: ok ? '✅' : '❌', key: message.key } });
  } catch {}
}

module.exports = { handleMetaAi };
