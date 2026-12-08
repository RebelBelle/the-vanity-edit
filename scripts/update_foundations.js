#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const DATA_FILE = path.resolve(__dirname, '..', 'data', 'foundationsData.js');
const FIELD_ORDER = ['id', 'brand', 'product', 'shade', 'color', 'type', 'form', 'finish', 'status', 'notes'];
const VALID_STATUSES = new Set(['holy-grail', 'good', 'bad', 'untested']);

function orderedKeys(item) {
  const keys = Object.keys(item);
  return [
    ...FIELD_ORDER.filter(key => keys.includes(key)),
    ...keys.filter(key => !FIELD_ORDER.includes(key)).sort()
  ];
}

function normalizeFieldOrder(item) {
  const fields = orderedKeys(item).map(key => [key, item[key]]);
  Object.keys(item).forEach(key => delete item[key]);
  Object.assign(item, Object.fromEntries(fields));
}

function stripTrailingCommas(source) {
  let result = '';
  let inString = false;
  let escaped = false;

  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (inString) {
      result += char;
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === '"') inString = false;
      continue;
    }

    if (char === '"') {
      inString = true;
      result += char;
    } else if (char === ',') {
      let next = i + 1;
      while (/\s/.test(source[next] || '')) next++;
      if (source[next] !== '}' && source[next] !== ']') result += char;
    } else {
      result += char;
    }
  }

  return result;
}

function readData() {
  const text = fs.readFileSync(DATA_FILE, 'utf8');
  const match = /let\s+foundationsData\s*=\s*(\[[\s\S]*?\])\s*;/s.exec(text);
  if (!match) throw new Error('foundationsData array not found in data/foundationsData.js');

  try {
    const items = JSON.parse(stripTrailingCommas(match[1]));
    if (!Array.isArray(items)) throw new Error('data value is not an array');
    return { text, match, items };
  } catch (error) {
    throw new Error(`Could not parse data/foundationsData.js: ${error.message}`);
  }
}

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

function parseOptions(args) {
  const options = {};
  for (const arg of args) {
    if (arg.startsWith('--add=')) options.add = arg.slice(6);
    else if (arg.startsWith('--addFile=')) options.addFile = arg.slice(10);
    else if (arg === '--sort') options.sort = true;
    else if (arg === '--dry-run') options.dryRun = true;
    else if (arg === '--regen-all') options.regenAll = true;
    else if (arg === '--check') options.check = true;
    else throw new Error(`Unknown option: ${arg}`);
  }
  return options;
}

function validateData(items, { requireSorted = false, requireSequentialIds = false } = {}) {
  const issues = [];
  const ids = new Set();
  const validHex = /^#[\da-f]{6}$/i;
  const requiredFields = ['brand', 'product', 'shade', 'type', 'status', 'form', 'finish'];

  items.forEach((item, index) => {
    const label = `Entry ${index + 1}`;
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      issues.push(`${label} must be an object.`);
      return;
    }

    for (const field of requiredFields) {
      if (typeof item[field] !== 'string' || (field !== 'form' && field !== 'finish' && item[field].trim() === '')) {
        issues.push(`${label} is missing a valid "${field}".`);
      }
    }
    if (!VALID_STATUSES.has(item.status)) {
      issues.push(`${label} has an invalid status: ${item.status}.`);
    }
    if (['liquid', 'powder'].includes(String(item.finish).toLowerCase())) {
      issues.push(`${label} has "${item.finish}" in finish; record it as form instead.`);
    }

    if (!Number.isInteger(item.id) || ids.has(item.id)) {
      issues.push(`${label} has a missing, invalid, or duplicate id.`);
    }
    ids.add(item.id);

    const keys = Object.keys(item);
    const expectedKeys = orderedKeys(item);
    if (keys.some((key, keyIndex) => key !== expectedKeys[keyIndex])) {
      issues.push(`${label} has inconsistent field order.`);
    }

    if (item.color && !validHex.test(item.color)) {
      issues.push(`${label} has an invalid hex color: ${item.color}.`);
    } else if (item.type === 'foundation' && !validHex.test(item.color || '')) {
      issues.push(`${label} is missing a valid foundation color.`);
    }

    if (requireSequentialIds && item.id !== index + 1) {
      issues.push(`${label} should have id ${index + 1}, not ${item.id}.`);
    }
    if (requireSorted && index > 0 && compareItems(items[index - 1], item) > 0) {
      issues.push(`${label} is out of order.`);
    }
  });

  return issues;
}

function printUsage() {
  console.log('Usage: node scripts/update_foundations.js [--sort] [--add=JSON | --addFile=path] [--regen-all] [--dry-run]');
  console.log('       node scripts/update_foundations.js --check');
}

function main() {
  const options = parseOptions(process.argv.slice(2));
  const isUpdate = options.sort || options.add || options.addFile || options.regenAll;
  if (options.check && (isUpdate || options.dryRun)) {
    throw new Error('--check cannot be combined with update options.');
  }

  const { text, match, items } = readData();
  if (options.check) {
    const issues = validateData(items, { requireSorted: true, requireSequentialIds: true });
    if (issues.length) throw new Error(issues.join('\n'));
    console.log(`Data OK: ${items.length} entries.`);
    return;
  }

  if (!isUpdate) {
    printUsage();
    return;
  }

  const original = new Map(items.map(item => [item, {
    id: item.id,
    color: item.color,
    form: item.form,
    finish: item.finish,
    keys: Object.keys(item)
  }]));
  if (options.addFile) {
    const addPath = path.resolve(options.addFile);
    const item = JSON.parse(stripTrailingCommas(fs.readFileSync(addPath, 'utf8')));
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw new Error('--addFile must contain one JSON object.');
    }
    items.push(item);
  }
  if (options.add) {
    const item = JSON.parse(stripTrailingCommas(options.add));
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw new Error('--add must contain one JSON object.');
    }
    items.push(item);
  }

  const shouldSort = options.sort || options.add || options.addFile;
  if (shouldSort) {
    items.sort(compareItems);
    items.forEach((item, index) => { item.id = index + 1; });
  }

  items.forEach(item => {
    const oldForm = String(item.form || '').trim();
    const oldFinish = String(item.finish || '').trim().toLowerCase();
    item.form = oldForm || (['liquid', 'powder'].includes(oldFinish) ? oldFinish : '');
    item.finish = ['liquid', 'powder'].includes(oldFinish) ? '' : (item.finish || '');

    if (!item.form) {
      const product = String(item.product || '');
      const namedForm = product.match(/\bstick\b/i) ||
        (!/\bliquid powder\b/i.test(product) && product.match(/\bpowder\b/i));
      if (namedForm) item.form = namedForm[0].toLowerCase();
    }

    if (options.regenAll) {
      item.color = generateSwatch(item);
    } else if (item.type === 'foundation' && (!item.color || !String(item.color).trim())) {
      item.color = generateSwatch(item);
    }
    normalizeFieldOrder(item);
  });

  const issues = validateData(items, {
    requireSorted: shouldSort,
    requireSequentialIds: shouldSort
  });
  if (issues.length) throw new Error(issues.join('\n'));

  const updatedArray = JSON.stringify(items, null, 2);
  const arrayStart = match.index + match[0].indexOf(match[1]);
  const output = text.slice(0, arrayStart) + updatedArray + text.slice(arrayStart + match[1].length);
  const changes = [];

  for (const item of items) {
    const before = original.get(item);
    if (!before) {
      changes.push(`Added ${item.brand} - ${item.product} - ${item.shade} (id ${item.id}, ${item.color || 'no color'}).`);
      continue;
    }
    if (before.id !== item.id) {
      changes.push(`${item.brand} - ${item.product} - ${item.shade}: id ${before.id} -> ${item.id}.`);
    }
    if (before.color !== item.color) {
      changes.push(`${item.brand} - ${item.product} - ${item.shade}: color ${before.color || '(blank)'} -> ${item.color}.`);
    }
    if (before.form !== item.form && item.form) {
      changes.push(`${item.brand} - ${item.product} - ${item.shade}: form ${before.form || '(not recorded)'} -> ${item.form || '(not recorded)'}.`);
    }
    if (before.finish !== item.finish && (before.finish || item.finish)) {
      changes.push(`${item.brand} - ${item.product} - ${item.shade}: finish ${before.finish || '(not recorded)'} -> ${item.finish || '(not recorded)'}.`);
    }
    if (before.keys.includes('form') && before.keys.join(',') !== Object.keys(item).join(',')) {
      changes.push(`${item.brand} - ${item.product} - ${item.shade}: normalized field order.`);
    }
  }

  if (options.dryRun) {
    console.log(output === text ? 'Dry run: no file changes.' : `Dry run: would update ${items.length} entries.`);
    changes.forEach(change => console.log(`- ${change}`));
  } else if (output !== text) {
    fs.writeFileSync(DATA_FILE, output, 'utf8');
    console.log(`Updated ${DATA_FILE}: ${items.length} entries.`);
  } else {
    console.log(`No changes needed: ${items.length} entries.`);
  }
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
