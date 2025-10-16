// public/client.js
// Common helper functions for signaling and RTCPeerConnection

const SIGNALING_URL = (location.protocol === 'https:' ? 'wss:' : 'ws:') + '//' + location.host;

function createSignaling(username, onMessage) {
  const ws = new WebSocket(SIGNALING_URL);
  ws.addEventListener('open', () => {
    ws.send(JSON.stringify({ type: 'register', username }));
  });
  ws.addEventListener('message', (evt) => {
    let msg;
    try { msg = JSON.parse(evt.data); } catch (e) { return; }
    onMessage(msg, ws);
  });
  ws.addEventListener('close', () => {
    console.log('Signaling closed');
  });
  return ws;
}

function makePC(config = {}) {
  const defaultIce = [{ urls: 'stun:stun.l.google.com:19302' }];
  const pc = new RTCPeerConnection({ iceServers: config.iceServers || defaultIce });
  return pc;
}

export { createSignaling, makePC };
