// One description of everything the admin can edit.
// The admin panel builds its forms from this, and the server checks saved data against it.
// Field types: text, area, phone, url, image, bool, lines (one item per line), day
const f = (key, label, type = 'text', extra = {}) => ({ key, label, type, ...extra });

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const SECTIONS = {
  trainers: {
    title: 'Trainers', item: 'trainer', list: true, name: 'name',
    fields: [
      f('name', 'Name', 'text', { required: true }), f('specialty', 'Specialty'), f('tag', 'Short label', 'text', { max: 24 }),
      f('about', 'About', 'area'), f('photo', 'Photo', 'image'),
    ],
  },
  branches: {
    title: 'Franchises', item: 'franchise', list: true, name: 'name',
    help: 'Each franchise is a card next to the main branch. While "Open now" is off, the card says "Coming soon".',
    fields: [
      f('open', 'Open now', 'bool'), f('name', 'Area name', 'text', { requiredIf: 'open', max: 40 }), f('note', 'One line about it', 'area'),
      f('address', 'Address', 'area', { requiredIf: 'open' }), f('timings', 'Timings'), f('phone', 'Phone / WhatsApp', 'phone', { requiredIf: 'open' }),
      f('photo', 'Photo', 'image'),
    ],
  },
  plans: {
    title: 'Plans', item: 'plan', list: true, name: 'name',
    fields: [
      f('name', 'Plan name', 'text', { required: true, max: 40 }), f('price', 'Price', 'text', { required: true, max: 24 }), f('per', 'Period', 'text', { hint: 'For example: / year' }),
      f('features', 'What is included', 'lines', { hint: 'One per line' }), f('popular', 'Highlight this plan', 'bool'),
    ],
  },
  classes: {
    title: 'Classes', item: 'class', list: true, name: 'name',
    fields: [
      f('day', 'Day', 'day', { required: true }), f('name', 'Class', 'text', { required: true }), f('time', 'Time', 'text', { required: true }),
      f('trainer', 'Trainer'), f('level', 'Level'),
    ],
  },
  reels: {
    title: 'Reels', item: 'reel', list: true, name: 'title',
    fields: [f('title', 'Title', 'text', { required: true }), f('date', 'Date'), f('text', 'Description', 'area'), f('url', 'Link', 'url', { required: true })],
  },
  faqs: {
    title: 'Questions', item: 'question', list: true, name: 'q',
    fields: [f('q', 'Question', 'text', { required: true }), f('a', 'Answer', 'area', { required: true, hint: 'Write {address} to insert the gym address' })],
  },
  settings: {
    title: 'Gym details', list: false,
    fields: [
      f('phone', 'Phone / WhatsApp on the website', 'phone', { required: true }), f('address', 'Address', 'area', { required: true }), f('timings', 'Timings'),
      f('badge', 'Small label above the headline', 'text', { max: 60 }), f('intro', 'Introduction', 'area'),
      f('heroPhoto', 'Main photo at the top', 'image'), f('branchPhoto', 'Main branch photo', 'image'),
      f('instagram', 'Instagram link', 'url'), f('facebook', 'Facebook link', 'url'), f('youtube', 'YouTube link', 'url'), f('x', 'X (Twitter) link', 'url'),
      f('linkedin', 'LinkedIn link', 'url'), f('telegram', 'Telegram link', 'url'), f('maps', 'Google Maps link', 'url', { hint: 'Leave empty to search for the address' }),
    ],
  },
};

/** Digits with country code. A plain 10-digit number is treated as Indian. */
export function cleanPhone(value) {
  let d = String(value ?? '').replace(/\D/g, '').replace(/^0+/, '');
  if (d.length === 10) d = '91' + d;
  return d.length >= 11 && d.length <= 15 ? d : '';
}

function cleanField(field, value, row, opts) {
  const need = field.required || (field.requiredIf && row[field.requiredIf] === true);
  const fail = (m) => { throw new Error(`${field.label}: ${m}`); };
  if (field.type === 'bool') return value === true;
  if (field.type === 'lines') {
    if (!Array.isArray(value)) return [];
    return value.map((v) => String(v).trim().slice(0, 200)).filter(Boolean).slice(0, 20);
  }
  const text = String(value ?? '').trim();
  if (!text) return need ? fail('please fill this in') : '';
  if (field.type === 'phone') return cleanPhone(text) || fail('enter a valid phone number');
  if (field.type === 'day') return DAYS.includes(text) ? text : fail('choose a day');
  if (field.type === 'image' && opts.inlinePhotos && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(text)) return text; // demo only
  if (field.type === 'image') return /^\/uploads\/[a-f0-9]{32}\.(jpg|png|webp)$/.test(text) ? text : fail('upload the photo again');
  if (field.type === 'url') {
    let u; try { u = new URL(text); } catch { fail('enter a full link starting with https://'); }
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : fail('enter a full link starting with https://');
  }
  const max = field.max ?? (field.type === 'area' ? 1000 : 120);
  return text.length <= max ? text : fail(`use at most ${max} characters`);
}

/** Returns a clean copy with only known fields, or throws an Error with a readable message. */
export function validateSection(key, data, opts = {}) {
  const section = Object.hasOwn(SECTIONS, key) ? SECTIONS[key] : null;
  if (!section) throw new Error('Unknown section');
  const clean = (row) => {
    if (!row || typeof row !== 'object') throw new Error('Invalid data');
    return Object.fromEntries(section.fields.map((x) => [x.key, cleanField(x, row[x.key], row, opts)]));
  };
  if (!section.list) return clean(data);
  if (!Array.isArray(data) || data.length > 100) throw new Error('Invalid list');
  const seen = new Set();
  return data.map((row, i) => {
    let out;
    try { out = clean(row); } catch (e) { throw new Error(`${section.item[0].toUpperCase() + section.item.slice(1)} ${i + 1}. ${e.message}`); }
    const id = String(row.id ?? '');
    if (!/^[\w-]{1,60}$/.test(id) || seen.has(id)) throw new Error('Invalid list');
    seen.add(id);
    return { id, ...out };
  });
}
