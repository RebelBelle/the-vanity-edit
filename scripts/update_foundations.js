#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const DATA_FILE = path.resolve(__dirname, '..', 'data', 'foundationsData.js');
const text = fs.readFileSync(DATA_FILE, 'utf8');
const re = /let\s+foundationsData\s*=\s*(\[[\s\S]*?\])\s*;/s;
const m = re.exec(text);
if (!m) {
  console.error('foundationsData block not found in data/foundationsData.js');
  process.exit(1);
}

let arr = JSON.parse(m[1]);

// --- Color swatch generation helpers ---
function hashString(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h) + str.charCodeAt(i); // djb2
  return Math.abs(h >>> 0);
}

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

function hslToHex(h, s, l) {
  // h in [0,360], s,l in [0,100]
  s /= 100; l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = n => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function shadeToLightness(shade) {
  if (!shade) return 78;
  const s = String(shade).toLowerCase();
  const m = s.match(/^(\d+)/);
  if (m) {
    const n = Number(m[1]);
    // For 3-digit or larger codes (e.g., 118, 410) use last two digits with a gentle scale
    if (n >= 100) {
      const n2 = n % 100;
      return clamp(Math.round(86 - n2 * 0.25), 36, 92);
    }
    // For smaller numeric codes, use a mild scale and keep fairly light
    return clamp(Math.round(86 - n * 0.35), 36, 92);
  }
  if (s.includes('porcelain') || s.includes('ivory') || s.includes('fair')) return 90;
  if (s.includes('light')) return 84;
  if (s.includes('beige') || s.includes('nude')) return 74;
  if (s.includes('medium')) return 60;
  if (s.includes('tan') || s.includes('bronze')) return 48;
  if (s.includes('deep') || s.includes('rich') || s.includes('dark')) return 36;
  return 74;
}


// Centralized swatch adjustment rules. Each rule has an optional `type` (e.g. 'foundation' or 'concealer')
// and a `pattern` (RegExp) matched against brand+product+shade. Adjustments are applied additively.
const SWATCH_RULES = [
  { name: 'ethereal-light', pattern: /ethereal light/i, lightDelta: 14 },
  { name: 'ivory-nudge', type: 'foundation', pattern: /\bivory\b/i, hueShift: -4, satDelta: 3 },
  { name: 'punjab-brighten', type: 'foundation', pattern: /punjab/i, lightDelta: 20, satDelta: -4 },
  { name: 'revlon-180-sand-beige', type: 'foundation', pattern: /180\s*sand\s*beige/i, lightDelta: 18 },
  { name: 'age-rewind-brightener', pattern: /age\s*rewind[\s\S]*brighten|brighten[\s\S]*age\s*rewind|brightener/i, hueShift: -24, satDelta: 4, lightDelta: 10 }
];

function generateSwatch(item) {
  // Prefer deterministic result based on brand+product+shade
  const seed = `${item.brand || ''}||${item.product || ''}||${item.shade || ''}`;
  const hsh = hashString(seed);
  // skin-tone hue base around 15-45 (red-orange-brown)
  let hue = 18 + (hsh % 28); // 18-45
  let sat = clamp(18 + (hsh % 20), 16, 36); // 16-36%
  let light = shadeToLightness(item.shade);

  // Apply centralized rules
  const combined = `${item.brand || ''} ${item.product || ''} ${item.shade || ''}`;
  const combinedLower = combined.toLowerCase();
  for (const rule of SWATCH_RULES) {
    if (rule.type && rule.type !== item.type) continue;
    if (!rule.pattern) continue;
    if (!rule.pattern.test(combinedLower)) continue;
    if (rule.hueShift) hue = (hue + rule.hueShift + 360) % 360;
    if (rule.satDelta) sat = clamp(sat + rule.satDelta, 8, 60);
    if (rule.lightDelta) light = clamp(light + rule.lightDelta, 8, 96);
  }
  return hslToHex(hue, sat, light);
}

// Simple argv parsing for flags: --add='JSON'  --addFile=path --sort --dry-run
const argv = process.argv.slice(2);
const opts = {};
argv.forEach(a => {
  if (a.startsWith('--add=')) opts.add = a.slice(6);
  else if (a.startsWith('--addFile=')) opts.addFile = a.slice(10);
  else if (a === '--sort') opts.sort = true;
  else if (a === '--dry-run') opts.dry = true;
  else if (a === '--regen-all') opts.regenAll = true;
});

function shadeKey(s = '') {
  const str = String(s).trim().toLowerCase();
  const m = str.match(/^(\d+)/);
  if (m) return { type: 0, n: Number(m[1]), s: str };
  return { type: 1, s };
}

function cmp(a = '', b = '') {
  return String(a).toLowerCase().localeCompare(String(b).toLowerCase(), undefined, { sensitivity: 'base' });
}

function compareItems(a, b) {
  const bc = cmp(a.brand, b.brand);
  if (bc !== 0) return bc;
  const pc = cmp(a.product, b.product);
  if (pc !== 0) return pc;
  const sa = shadeKey(a.shade);
  const sb = shadeKey(b.shade);
  if (sa.type !== sb.type) return sa.type - sb.type;
  if (sa.type === 0) return sa.n - sb.n || sa.s.localeCompare(sb.s);
  return sa.s.localeCompare(sb.s);
}

let changed = false;
if (opts.addFile) {
  const p = path.resolve(opts.addFile);
  const raw = fs.readFileSync(p, 'utf8');
  const obj = JSON.parse(raw);
  arr.push(obj);
  changed = true;
}
if (opts.add) {
  const obj = JSON.parse(opts.add);
  arr.push(obj);
  changed = true;
}
if (opts.sort) {
  arr.sort(compareItems);
  changed = true;
}

// Always sort when new items are added so the data stays alphabetized
if (opts.addFile || opts.add) {
  arr.sort(compareItems);
  changed = true;
}

if (changed) {
  // renumber ids
  arr.forEach((it, i) => { it.id = i + 1; });

  // Generate missing swatches for foundations
  arr.forEach(it => {
    // If regen-all requested, overwrite all colors for any item type
    if (opts.regenAll) {
      it.color = generateSwatch(it);
      return;
    }
    if (it.type === 'foundation' && (!it.color || String(it.color).trim() === '' || it.color === null)) {
      it.color = generateSwatch(it);
    }
  });

  const formatted = JSON.stringify(arr, null, 2);
  const arrayStart = text.indexOf(m[1], m.index);
  const arrayEnd = arrayStart + m[1].length;
  const out = text.slice(0, arrayStart) + formatted + text.slice(arrayEnd);
  if (opts.dry) {
    console.log(out);
  } else {
    fs.writeFileSync(DATA_FILE, out, 'utf8');
    console.log('wrote', DATA_FILE, 'entries=', arr.length);
  }
} else {
  console.log('Usage: node update_foundations.js [--add=JSON] [--addFile=path] [--sort] [--dry-run]');
  console.log('--add: provide a JSON object literal for the entry (quote it)');
  console.log('--addFile: path to a JSON file containing the entry');
  console.log('--sort: sort array by brand/product/shade');
  console.log('--dry-run: print output instead of writing');
}
