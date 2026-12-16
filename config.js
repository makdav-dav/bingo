const SB_URL = 'https://bsgkloaziukpjjzxxeja.supabase.co';
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJzZ2tsb2F6aXVrcGpqenh4ZWphIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQxNTU4OTIsImV4cCI6MjA5OTczMTg5Mn0.Nbb_1X0soL35nFnbBMJO0lkyqlcfHq-o_AYD5hys90k';
const MAX_NUM = 89;
async function api(path, opts = {}) {
  const r = await fetch(SB_URL + '/rest/v1/' + path, {
    method: opts.method || 'GET',
    headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json', Prefer: opts.prefer || 'return=representation' },
    body: opts.body ? JSON.stringify(opts.body) : undefined
  });
  if (!r.ok) throw new Error(await r.text());
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}
async function getQtd() {
  try { const r = await api('bingo_config?id=eq.1&select=qtd'); return r[0]?.qtd || 24; } catch { return 24; }
}
function gerar(qtd) {
  const pool = Array.from({length: MAX_NUM}, (_, i) => i + 1);
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, Math.min(qtd, MAX_NUM)).sort((a, b) => a - b);
}

/* ── FESTA DO BINGO ── */
let _ac = null;
function audioCtx() { try { _ac = _ac || new (window.AudioContext || window.webkitAudioContext)(); if (_ac.state === 'suspended') _ac.resume(); } catch {} return _ac; }
document.addEventListener('pointerdown', audioCtx, { once: false });
function musica() {
  const ac = audioCtx(); if (!ac) return;
  const notas = [523,659,784,1047,784,1047,1319,1047,1568, 0, 1568,1319,1568,2093];
  let t = ac.currentTime + 0.05;
  for (let r = 0; r < 2; r++) notas.forEach(f => {
    if (f) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; o.frequency.value = f;
      g.gain.setValueAtTime(0.15, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.15); }
    t += 0.13;
  });
}
function festa(texto, acoes) {
  if (document.getElementById('festa')) return;
  try { navigator.vibrate && navigator.vibrate([300,100,300,100,600,100,300,100,900]); } catch {}
  musica();
  const d = document.createElement('div'); d.id = 'festa';
  d.innerHTML = `<div class="festa-txt">🎉 BINGO! 🎉<small>${texto || ''}</small></div><div class="muted" style="color:#fff">${acoes ? '' : 'toque para fechar'}</div><div class="festa-btns"></div>`;
  (acoes || []).forEach(a => { const b = document.createElement('button'); b.textContent = a.label; b.style.background = a.cor || '#fff'; b.style.color = '#3b0a2a';
    b.onclick = ev => { ev.stopPropagation(); d.remove(); a.fn(); }; d.querySelector('.festa-btns').appendChild(b); });
  const em = ['🎉','🎊','⭐','💖','🥳','✨','🍾','🌸'];
  for (let i = 0; i < 60; i++) {
    const s = document.createElement('span'); s.className = 'confete'; s.textContent = em[i % em.length];
    s.style.left = Math.random() * 100 + 'vw'; s.style.animationDelay = Math.random() * 2 + 's';
    s.style.fontSize = 20 + Math.random() * 30 + 'px'; d.appendChild(s);
  }
  if (!acoes) { d.onclick = () => d.remove(); setTimeout(() => d.remove(), 12000); }
  document.body.appendChild(d);
}

/* ordem de quem bateu: rodada em que a cartela completou */
function ranking(cartelas, sorteados) {
  const pos = n => sorteados.indexOf(n);
  return cartelas.filter(c => c.bingo).map(c => ({ ...c, quando: Math.max(...c.numeros.map(pos)) }))
    .sort((a, b) => a.quando - b.quando)
    .map((c, i, arr) => ({ ...c, lugar: arr.findIndex(x => x.quando === c.quando) + 1 }));
}
