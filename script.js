/* ═══════════════════════════════════════════════════════════════════
   FlagVault CTF — Double Encoding (ROT13 + Base64) · Challenge #R3
   ───────────────────────────────────────────────────────────────
   CHALLENGE SETUP
   ───────────────
   Binary: ELF 64-bit stripped (compiled from C)
   Encoding: ROT13 first, then Base64
   Binary output: "U3ludEluaHlne2dqMXAzXzNhcDBxM3Ffb2hnXzNuZmxfZzBfZTNpM2VmM30="
   Decoy:  "RmxhZ1ZhdWx0e25vdF90aGlzX29uZX0=" → FlagVault{not_this_one}

   DECODING:
   1. Base64 decode → "SyntInhyg{gj1p3_3ap0q3q_ohg_3nfl_g0_e3i3ef3}"
   2. ROT13 decode  → "FlagVault{tw1c3_3nc0d3d_but_3asy_t0_r3v3rs3}"

   FLAG: FlagVault{tw1c3_3nc0d3d_but_3asy_t0_r3v3rs3}
   ═══════════════════════════════════════════════════════════════════ */

'use strict';

/* ──────── Constants ──────── */
const ENCODED  = 'U3ludEluaHlne2dqMXAzXzNhcDBxM3Ffb2hnXzNuZmxfZzBfZTNpM2VmM30=';
const DECOY    = 'RmxhZ1ZhdWx0e25vdF90aGlzX29uZX0=';
const FLAG     = 'FlagVault{tw1c3_3nc0d3d_but_3asy_t0_r3v3rs3}';
const AFTER_B64 = 'SyntInhyg{gj1p3_3ap0q3q_ohg_3nfl_g0_e3i3ef3}';

/* ──────── Base64 decode (browser-native) ──────── */
function b64Decode(str) {
  try { return atob(str); } catch { return null; }
}

/* ──────── ROT13 ──────── */
function rot13(str) {
  return str.replace(/[a-zA-Z]/g, c => {
    const base = c <= 'Z' ? 65 : 97;
    return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base);
  });
}

/* ──────── Binary terminal simulation ──────── */
let binTermEl;

function btLine(html, cls = '') {
  const d = document.createElement('div');
  d.className = `bt-line${cls ? ' ' + cls : ''}`;
  d.innerHTML = html;
  binTermEl.appendChild(d);
  binTermEl.scrollTop = 9999;
}

function clearBinTerm() {
  binTermEl.innerHTML = '<div class="bt-line bt-dim">$ ./base64_twice</div>';
}

async function runBinary() {
  clearBinTerm();
  const btn = document.getElementById('btn-run');
  btn.disabled = true;

  const lines = [
    { t: '=== Double Encoder v1.0 ===', c: 'bt-banner', d: 200 },
    { t: 'Flag encoding: ROT13 -&gt; Base64', c: 'bt-label', d: 250 },
    { t: '', c: '', d: 100 },
    { t: 'Encoded flag:', c: 'bt-label', d: 200 },
    { t: ENCODED, c: 'bt-encoded', d: 100 },
    { t: '', c: '', d: 150 },
    { t: 'Hint: the flag was encoded twice. First ROT13, then Base64.', c: 'bt-hint', d: 100 },
    { t: 'Reverse the process to recover the original flag.', c: 'bt-hint', d: 0 },
  ];

  for (const l of lines) {
    await new Promise(r => setTimeout(r, l.d));
    btLine(l.t, l.c);
  }

  btn.disabled = false;
}

/* ──────── Static tabs ──────── */
function switchStaTab(name) {
  document.querySelectorAll('.sta-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.sta-panel').forEach(p => p.classList.remove('active'));
  document.querySelector(`[onclick="switchStaTab('${name}')"]`)?.classList.add('active');
  document.getElementById(`panel-${name}`)?.classList.add('active');
}

/* ──────── Flow diagram ──────── */
function buildFlowDiagram() {
  const el = document.getElementById('flow-diagram');
  if (!el) return;

  el.innerHTML = `
    <div class="fd-label">// HOW THE BINARY ENCODES</div>
    <div class="fd-row">
      <div class="fd-box fd-plain">FlagVault{…}</div>
      <div class="fd-arrow">──── ROT13 ────▶</div>
      <div class="fd-box fd-mid">SyntInhyg{…}</div>
      <div class="fd-arrow">──── Base64 ───▶</div>
      <div class="fd-box fd-enc">${ENCODED.substring(0,20)}…</div>
    </div>
    <div class="fd-sep"></div>
    <div class="fd-label" style="margin-top:.4rem">// HOW YOU DECODE (reverse order!)</div>
    <div class="fd-row">
      <div class="fd-box fd-enc">${ENCODED.substring(0,20)}…</div>
      <div class="fd-arrow">▶ Base64 decode ▶</div>
      <div class="fd-box fd-mid">SyntInhyg{…}</div>
      <div class="fd-arrow">▶ ROT13 decode ▶</div>
      <div class="fd-box fd-plain">FlagVault{…} ✓</div>
    </div>
    <div class="fd-dir" style="margin-top:.6rem;font-family:var(--font-mono);font-size:.68rem;color:var(--text-dim)">
      Key insight: decoding order is the reverse of encoding order.
    </div>`;
}

/* ──────── Interactive decoder ──────── */
function loadEncoded() {
  const input = document.getElementById('enc-input').value.trim();
  if (!input) return;

  const stepsEl = document.getElementById('dc-steps');
  const resultEl = document.getElementById('dc-result');
  stepsEl.innerHTML = '';
  resultEl.classList.add('hidden');

  // Step 1: Base64 decode
  const step1Result = b64Decode(input);
  const step1Valid  = step1Result !== null;

  const step1 = document.createElement('div');
  step1.className = 'dc-step';
  step1.innerHTML = `
    <div class="dcs-header">
      <span class="dcs-label">LAYER 1 DECODE</span>
      <span class="dcs-op dcs-op-b64">Base64 → UTF-8</span>
    </div>
    <div class="dcs-body">
      <div class="dcs-row"><span class="dcs-k">Input</span><span class="dcs-v dcs-enc">${escHtml(input)}</span></div>
      <div class="dcs-row"><span class="dcs-k">Method</span><span class="dcs-v" style="color:var(--accent3)">atob(input)</span></div>
      <div class="dcs-row"><span class="dcs-k">Result</span><span class="dcs-v dcs-mid">${step1Valid ? escHtml(step1Result) : '<span style="color:var(--accent2)">Invalid Base64</span>'}</span></div>
      ${step1Valid ? '<div class="dcs-row"><span class="dcs-k">Status</span><span class="dcs-v dcs-ok">✓ Valid Base64 — still looks garbled → ROT13 encoded</span></div>' : ''}
    </div>`;
  stepsEl.appendChild(step1);

  if (!step1Valid) return;

  // Step 2: ROT13 decode
  const step2Result = rot13(step1Result);
  const isFlag      = step2Result === FLAG;

  const step2 = document.createElement('div');
  step2.className = 'dc-step';
  step2.innerHTML = `
    <div class="dcs-header">
      <span class="dcs-label">LAYER 2 DECODE</span>
      <span class="dcs-op dcs-op-rot">ROT13 decode</span>
    </div>
    <div class="dcs-body">
      <div class="dcs-row"><span class="dcs-k">Input</span><span class="dcs-v dcs-mid">${escHtml(step1Result)}</span></div>
      <div class="dcs-row"><span class="dcs-k">Method</span><span class="dcs-v" style="color:var(--accent)">rot13(input) — shift each letter by 13</span></div>
      <div class="dcs-row"><span class="dcs-k">Result</span><span class="dcs-v dcs-plain">${escHtml(step2Result)}</span></div>
      <div class="dcs-row"><span class="dcs-k">Status</span><span class="dcs-v dcs-ok">✓ ${isFlag ? 'FLAG RECOVERED!' : 'Decoded successfully'}</span></div>
    </div>`;
  stepsEl.appendChild(step2);

  // Final result
  resultEl.innerHTML = `
    <div class="dcr-label">🚩 FULLY DECODED FLAG</div>
    <div class="dcr-flag">${escHtml(step2Result)}</div>`;
  resultEl.classList.remove('hidden');

  if (isFlag) revealFlag();
}

/* ──────── Decoy decoder ──────── */
function decodeDecoy() {
  const decoded = b64Decode(DECOY);
  const resultEl = document.getElementById('decoy-result');
  resultEl.innerHTML = `
    <div style="font-family:var(--font-mono);font-size:.74rem;color:var(--text-dim)">Base64 decode → <span style="color:var(--accent2);font-weight:bold">${decoded}</span></div>
    <div style="font-family:var(--font-mono);font-size:.68rem;color:var(--text-dim);margin-top:.3rem">⚠ This is a decoy — it decodes directly without a ROT13 layer, and the content gives it away.</div>`;
  resultEl.classList.remove('hidden');
}

/* ──────── Flag reveal ──────── */
function revealFlag() {
  const wrap = document.getElementById('flag-reveal');
  if (!wrap || !wrap.classList.contains('hidden')) return;
  document.getElementById('fr-val').textContent = FLAG;
  wrap.classList.remove('hidden');
  setTimeout(() => wrap.scrollIntoView({ behavior:'smooth', block:'center' }), 300);
}

function copyFlag() {
  const v = document.getElementById('fr-val').textContent;
  const t = document.getElementById('copy-toast');
  navigator.clipboard.writeText(v).catch(() => {
    const ta = document.createElement('textarea');
    ta.value = v; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
  });
  t.classList.remove('hidden');
  setTimeout(() => t.classList.add('hidden'), 2000);
}

/* ──────── Hints + Submit ──────── */
function toggleHint(n) {
  const b = document.getElementById(`h${n}b`);
  const t = document.getElementById(`h${n}t`);
  const h = b.classList.toggle('hidden');
  t.textContent = h ? '▼ Reveal' : '▲ Hide';
}

function submitFlag() {
  const v = document.getElementById('flag-input').value.trim();
  const r = document.getElementById('flag-result');
  if (`FlagVault{${v}}` === FLAG) {
    r.className = 'submit-result correct';
    r.innerHTML = '✓ &nbsp;Correct! Flag accepted. +150 pts';
    revealFlag();
  } else if (v === 'not_this_one' || v.includes('not_this')) {
    r.className = 'submit-result incorrect';
    r.innerHTML = '✗ &nbsp;That\'s the decoy! The other Base64 string is the real flag.';
  } else {
    r.className = 'submit-result incorrect';
    r.innerHTML = '✗ &nbsp;Incorrect. Remember: Base64 decode first, then ROT13.';
  }
}

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

/* ──────── Boot ──────── */
document.addEventListener('DOMContentLoaded', () => {
  binTermEl = document.getElementById('bin-terminal');
  buildFlowDiagram();

  // Auto-load the encoded string into the decoder
  loadEncoded();

  document.getElementById('flag-input')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') submitFlag();
  });

  document.getElementById('enc-input')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') loadEncoded();
  });

  console.log('%c🔤 FlagVault CTF — Double Encoding', 'font-size:14px;font-weight:bold;color:#00e8c8;');
  console.log('%cBinary output: ' + ENCODED, 'color:#ff2d6b;font-family:monospace;');
  console.log('%cStep 1: atob(encoded) → ' + AFTER_B64, 'color:#f5a623;font-family:monospace;');
  console.log('%cStep 2: rot13(step1) → ' + FLAG, 'color:#00e8c8;font-family:monospace;');
});
