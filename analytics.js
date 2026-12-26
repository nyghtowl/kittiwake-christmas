// Optional, first-party Umami integration with a website ID used only by this game.
// Runs only on the public hostname below; local and forked copies send nothing.
const config = {
  script: 'https://stats.nyghtowl.com/lantern.js',
  websiteId: '36c24d64-5a15-491f-adae-c84e6672bbaa',
  hostname: 'nyghtowl.github.io'
};
const optedOut = navigator.globalPrivacyControl === true ||
  navigator.doNotTrack === '1' || window.doNotTrack === '1';
const enabled = Boolean(config.websiteId) &&
  location.hostname === config.hostname && !optedOut;
const allowed = new Set([
  'dive_start', 'dive_restart', 'inside_wreck', 'air_chamber_entered',
  'air_pocket_reached', 'reef_octopus_found', 'sand_octopus_found',
  'holiday_complete', 'game_complete', 'played_30s', 'played_2m',
  'played_5m', 'played_10m'
]);
const seen = new Set();
const pending = [];
let ready = false, failed = false, totalVisible = 0, lastTick = null;
function send(name) {
  try {
    Promise.resolve(window.umami.track(name)).catch(() => {});
  } catch (_) { /* Gameplay must never depend on the tracker. */ }
}
export function event(name) {
  if (!enabled || failed || !allowed.has(name)) return;
  if (name !== 'dive_restart' && seen.has(name)) return;
  seen.add(name);
  if (ready) send(name);
  else if (pending.length < 32) pending.push(name);
}
// Report coarse milestones once per page load; avoid unload beacons and
// tracking every movement. Hidden tabs and large suspended-frame gaps do not count.
export function playingTick(now, playing) {
  if (!enabled || failed) return;
  if (playing && !document.hidden && lastTick !== null)
    totalVisible += Math.min(1000, Math.max(0, now - lastTick));
  lastTick = playing && !document.hidden ? now : null;
  for (const [ms, name] of [[30000, 'played_30s'], [120000, 'played_2m'],
    [300000, 'played_5m'], [600000, 'played_10m']])
    if (totalVisible >= ms) event(name);
}
if (enabled) {
  document.addEventListener('visibilitychange', () => { lastTick = null; });
  const script = document.createElement('script');
  script.async = true;
  script.src = config.script;
  script.crossOrigin = 'anonymous';
  script.dataset.websiteId = config.websiteId;
  script.dataset.domains = config.hostname;
  script.dataset.excludeSearch = 'true';
  script.dataset.excludeHash = 'true';
  script.onload = () => {
    ready = typeof window.umami?.track === 'function';
    if (!ready) failed = true;
    if (ready) pending.splice(0).forEach(send);
  };
  script.onerror = () => { failed = true; pending.length = 0; };
  document.head.append(script);
}
