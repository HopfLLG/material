// Live-Verbindung zum Beamer (Supabase Realtime, nur Broadcast: Es wird nichts in der Datenbank gespeichert).
// Übertragen werden Nummern für den Wichtel-Namen, Teamgröße, Punkte und Fortschritt.
'use strict';
const LIVE_URL = 'https://yahqsbuffgjcgohdadep.supabase.co';
const LIVE_KEY = 'sb_publishable_jXRPctBK8DzyjdsSRiPoNw_ATLrwzLs'; // öffentlicher Schlüssel
const RAUM = (new URLSearchParams(location.search).get('r') || '10b').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20) || '10b';

function liveKanal({ msg, status }) {
  let sb = null, ch = null, uhr = null;
  const spaeter = () => { clearTimeout(uhr); uhr = setTimeout(verbinde, 8000); };
  function verbinde() {
    clearTimeout(uhr);
    if (!window.supabase) { status?.(false); return; }
    try {
      sb = sb || window.supabase.createClient(LIVE_URL, LIVE_KEY, { auth: { persistSession: false, autoRefreshToken: false, storageKey: 'mpx-auth' } });
      const alt = ch; ch = null; if (alt) sb.removeChannel(alt);
      const c = ch = sb.channel('mpx-' + RAUM, { config: { broadcast: { self: false } } });
      c.on('broadcast', { event: 'm' }, ({ payload }) => { try { msg?.(payload || {}); } catch { /* ungültige Nachricht */ } });
      c.subscribe((st) => { if (c !== ch) return; const ok = st === 'SUBSCRIBED'; status?.(ok); if (ok) clearTimeout(uhr); else spaeter(); });
    } catch { status?.(false); spaeter(); }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ch?.state !== 'joined') verbinde(); });
  addEventListener('online', verbinde);
  verbinde();
  return { sende(p) { if (ch?.state === 'joined') ch.send({ type: 'broadcast', event: 'm', payload: p }); } };
}
