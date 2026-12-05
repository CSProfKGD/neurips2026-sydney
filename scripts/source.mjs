import { load } from 'cheerio';
import { createHash } from 'node:crypto';

export const CALENDAR = 'https://neurips.cc/virtual/2026/loc/sydney/calendar?filter_events=&filter_rooms=';
export const clean = (text = '') => text.replace(/\s+/g, ' ').trim();
export const absolute = (url) => url ? new URL(url, 'https://neurips.cc').href : null;
const external = (url) => {
  if(!url) return null;
  try { const parsed=new URL(url.startsWith('www.')?`https://${url}`:url); return parsed.protocol==='https:'?parsed.href:null; } catch { return null; }
};
export const normalize = (text) => clean(text).toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

export function minutes(text, reference = 0) {
  text = text.toLowerCase().replace(/\./g, '');
  if (text.includes('noon')) return 720;
  const match = text.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/);
  if (!match) return null;
  let hour = Number(match[1]);
  if (match[3]) hour = hour % 12 + (match[3] === 'pm' ? 12 : 0);
  let result = hour * 60 + Number(match[2] || 0);
  if (!match[3] && result < reference && hour < 12) result += 720;
  return result;
}

export function parseCalendar(html, retrievedAt) {
  const $ = load(html);
  const roomMatch = html.match(/var room_class_map = (\{[^;]+\});/);
  if (!roomMatch) throw new Error('Official calendar room map is missing; source format may have changed.');
  const roomMap = Object.fromEntries(Object.entries(JSON.parse(roomMatch[1])).map(([label, slug]) => [slug, label]));
  const events = [];
  const make = (title, href, date, type, start, end, room, extra = {}) => ({
    id: `n26-${href?.match(/\/(\d+)\/?$/)?.[1] || createHash('sha1').update(title).digest('hex').slice(0, 12)}`,
    title, date, type, start, end, room, poster: null, people: [], description: null,
    session: null, parentId: null, site: 'Sydney', status: 'confirmed', officialUrl: absolute(href),
    projectUrl: null, paperUrl: null, topics: [],
    sources: [{ url: CALENDAR, retrievedAt }], detailChecked: false,
    timingNote: null, ...extra,
  });
  $('.container2').each((_, day) => {
    const dayNumber = Number(clean($(day).find('.hdrbox').text()).match(/(\d+) DEC/)?.[1]);
    if (dayNumber < 6 || dayNumber > 12 || !dayNumber) return;
    const date = `2026-12-${String(dayNumber).padStart(2, '0')}`;
    $(day).find('.timebox').each((_, box) => {
      const start = minutes(clean($(box).children('.time').text()));
      $(box).children('.pad').each((_, element) => {
        const el = $(element);
        const roomSlug = (el.attr('class') || '').match(/\broom-([\w-]+)/)?.[1];
        const room = roomMap[roomSlug] || null;
        const sessionTitle = el.find('.sessiontitle').first();
        if (sessionTitle.length) {
          const titleClone = sessionTitle.clone(); titleClone.find('.sessiontime').remove();
          const title = clean(titleClone.text());
          const href = sessionTitle.find('a').attr('href');
          const range = clean(sessionTitle.find('.sessiontime').text()).match(/\[([^\]]+)\]/)?.[1];
          const end = range ? minutes(range.split('-')[1], start) : null;
          const type = /oral-session/.test(el.attr('class')) ? 'Oral session' : /poster session/i.test(title) ? 'Poster session' : /education/i.test(title) ? 'Education' : /MLRC/i.test(title) ? 'Reproducibility' : 'Creative AI';
          const parent = make(title, href, date, type, start, end, room);
          events.push(parent);
          el.find('.content').each((_, child) => {
            const item = $(child);
            const raw = clean(item.text());
            const title = raw.replace(/^\[[\d:]+\]\s*/, '');
            if (!title) return;
            const childType = item.hasClass('poster') ? 'Poster' : item.hasClass('oral') ? 'Oral' : type === 'Education' ? 'Education talk' : type === 'Reproducibility' ? 'Research talk' : 'Creative AI';
            const slot = raw.match(/^\[([\d:]+)\]/)?.[1];
            const childStart = slot ? minutes(slot, start) : start;
            const childEvent = make(title, item.find('a').attr('href') || href, date, childType, childStart, childType === 'Poster' ? end : null, room, {
              parentId: parent.id, session: titleClone.text().trim(),
              timingNote: childType === 'Poster' ? 'Poster session window; choose your own visit length.' : 'Start listed in the official session; individual end time unavailable.',
            });
            if (childType !== 'Poster') childEvent.id = `${parent.id}-${createHash('sha1').update(normalize(title)).digest('hex').slice(0, 10)}`;
            events.push(childEvent);
          });
        } else {
          const title = clean(el.find('.title-style').text());
          const href = el.find('.title-style a').attr('href');
          if (!title || !href) return;
          let type = clean(el.find('.hdr-style').text()).replace(/:$/, '').replace('Sydney ', '');
          if (!type) type = 'Registration';
          if (type === 'Break' || type === 'Registration') return;
          const ending = clean(el.find('.end-time').text()).match(/ends ([^)]+)/)?.[1];
          const end = ending ? minutes(ending, start) : null;
          events.push(make(title, href, date, type, start, end, room, {
            timingNote: end === null ? 'End time unavailable; check the official listing.' : null,
          }));
        }
      });
    });
  });
  const unique = new Map();
  for (const e of events) {
    // Some split workshops are repeated in the calendar. Retain the first window
    // until its detail page supplies an authoritative complete interval.
    if (!unique.has(e.id)) unique.set(e.id, e);
  }
  if (unique.size < 1000) throw new Error(`Only ${unique.size} Sydney events found; refusing a possibly truncated refresh.`);
  return [...unique.values()];
}

export function parseDetail(html) {
  const $ = load(html);
  const title = clean($('.event-title, .main-title').first().text());
  if (!title) throw new Error(/Registration Required|logged in.*view this content/s.test(html) ? 'Registration required for detail page' : 'Official detail page has no event title.');
  const meta = $('.hero-card .meta-pill').map((_, el) => clean($(el).text())).get().filter(Boolean);
  const location = meta.find(t => !/\b2026\b|live|ended|starting/i.test(t)) || clean($('.card-header h5').text()) || null;
  const links = $('.action-buttons a, .card-header a').map((_, a) => ({label: clean($(a).text()), url: $(a).attr('href')})).get();
  return {
    title,
    people: clean($('.event-organizers, .card-subtitle').first().text()).split(/\s*[⋅·]\s*/).filter(Boolean),
    description: clean($('.abstract-text-inner, #abstractExample').first().text()).replace(/^Abstract:\s*/, '') || null,
    room: location?.split(/\s+#/)[0] || null,
    poster: location?.match(/#([\w-]+)/)?.[1] || null,
    projectUrl: external(links.find(l=>/project/i.test(l.label))?.url),
    paperUrl: external(links.find(l=>/paper|openreview|arxiv/i.test(l.label))?.url),
    startIso: html.match(/eventStartTime = new Date\("([^"]+)"\)/)?.[1] || null,
    endIso: html.match(/eventEndTime = new Date\("([^"]+)"\)/)?.[1] || null,
    bios: $('.speaker-bio-row').map((_, row) => ({ name: clean($(row).find('.speaker-bio-name').text()), bio: clean($(row).find('.speaker-bio-text').text()) })).get(),
  };
}
