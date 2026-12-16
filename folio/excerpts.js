'use strict';

// Card text is derived from the current record. Never write it back into a draft.
// The renderer still has to escape these plain strings when inserting them in HTML.
function folioSummary(d) {
  const manual = (d.Title || '').trim();
  const body = d.Body || '';
  const clip = d.Kind === 'clip';
  const cache = folioSummary.cache ||= new WeakMap();
  const prev = cache.get(d);
  if (prev && prev.manual === manual && prev.body === body && prev.clip === clip) return prev.value;

  const rows = readLines(body);
  let title = manual;
  if (!title && rows.length) {
    let first = rows.shift();
    // Skip a conversational lead-in only when the collection actually has a heading.
    if (clip && rows[0]?.heading && !first.heading && first.text.length < 100 &&
        /^(?:好的|当然|没问题|以下是|下面是|这里是|可以[，。！]|sure\b|here['’]s\b|here (?:is|are)\b|of course\b)/i.test(first.text)) {
      first = rows.shift();
    }
    const parts = headline(first.text, first.heading);
    title = parts.title;
    if (parts.rest) rows.unshift({text: parts.rest});
  }
  const same = text => text.replace(/[\s。.!！:：]+$/u, '').toLowerCase();
  while (rows.length && same(rows[0].text) === same(title)) rows.shift();
  if (manual && rows.length && rows[0].text.startsWith(title)) {
    const tail = rows[0].text.slice(title.length);
    // A shared first word (e.g. "Design" in "Design system") isn't a repeated heading.
    if (/^\s*(?:[:：。；—|]|\s-\s)/u.test(tail)) rows[0].text = tail.replace(/^[\s:：。；—|-]+/u, '');
  }
  const text = rows.map(r => r.text).join(' ').trim();
  const excerpt = text.length <= 230 ? text : trimBreak(text.slice(0, boundary(text, 229, false))) + '…';
  const value = {title: title || (clip ? '未命名收藏' : '未命名草稿'), excerpt};
  cache.set(d, {manual, body, clip, value});
  return value;

  function readLines(source) {
    // Only inspect the start; long code blocks and pasted reports can be many pages.
    const raw = source.slice(0, 8192).split(/\r\n?|\n/);
    const out = [];
    let fence = '', count = 0;
    for (let i = 0; i < raw.length && count < 480; i++) {
      let s = raw[i].trim();
      if (!s) continue;
      const marker = s.match(/^(?:\x60{3,}|~{3,})/);
      if (marker && (!fence || marker[0].startsWith(fence))) {
        fence = fence ? '' : marker[0];
        continue;
      }
      if (fence) {
        out.push({text: s, heading: false});
        count += s.length;
        continue;
      }
      s = s.replace(/^(?:>\s*)+/, '').replace(/^(?:[-+*•]|\d+[.)])\s+(?:\[[ xX]\]\s*)?/, '');
      if (!s || /^(?:[-=*_ ]{3,}|[|:\s-]*---[|:\s-]*)$/.test(s) || /^\[[^\]]+\]:\s+\S/.test(s)) continue;
      const heading = /^#{1,6}\s/.test(s) || /^\s*(?:={3,}|-{3,})\s*$/.test(raw[i + 1] || '');
      if (heading) s = s.replace(/^#{1,6}\s+/, '').replace(/\s+#+$/, '');
      if (/^\|.*\|$/.test(s)) s = s.slice(1, -1).replace(/\s*\|\s*/g, ' · ');
      s = s.replace(/!?\[([^\]\[]*)\]\((?:[^()\s]|\([^()]*\))*(?:\s+"[^"]*")?\)/g, '$1')
           .replace(/!?\[([^\]\[]+)\]\[[^\]\[]*\]/g, '$1')
           .replace(/<br\s*\/?>/gi, ' ')
           .replace(/(\*{1,3}|~~|\x60{1,2})([^\s*~\x60][^*~\x60]*?)\1/g, '$2')
           .replace(/(?<![\w])(_{1,2})([^_\s][^_]*?)\1(?![\w])/g, '$2')
           .replace(/\s+/g, ' ').trim();
      if (!s) continue;
      out.push({text: s, heading});
      count += s.length;
    }
    return out;
  }

  function headline(text, heading) {
    let end = text.length;
    if (!heading) {
      // Periods inside decimals, file names, URLs and common abbreviations stay intact.
      for (const m of text.matchAll(/[。！？]+|[!?]+(?=\s|[”’」』）"\u3400-\u9fff]|$)|\.(?=\s|$)/g)) {
        const candidate = m.index + m[0].length;
        if (candidate < 4 || (m[0] === '.' && /\b(?:e\.g|i\.e|mr|mrs|dr|vs|etc|[a-z])\.$/i.test(text.slice(0, candidate)))) continue;
        end = candidate;
        if (/[”’」』）"]/.test(text.charAt(end))) end++;
        break;
      }
    }
    const phrase = text.slice(0, end);
    const cut = boundary(phrase, 60, true);
    if (cut === phrase.length) {
      return {title: phrase.replace(/[。.]$/u, '').trim(), rest: text.slice(end).trim()};
    }
    // Prefer a coherent clause to a string of words cut off halfway through a thought.
    const prefix = phrase.slice(0, cut);
    const split = Math.max(...['，', '；', '：', ',', ';', ': '].map(c => prefix.lastIndexOf(c)));
    if (split >= 8 && split >= prefix.length * .4) {
      return {title: prefix.slice(0, split).trim(), rest: text.slice(split + 1).trim()};
    }
    return {title: trimBreak(prefix) + '…', rest: text.slice(cut).replace(/^[\s，；：,;、]+/, '')};
  }

  function trimBreak(s) {
    return s.replace(/[\s，；：,;、…]+$/u, '');
  }

  function boundary(s, budget, byWidth) {
    if (s.length * (byWidth ? 2 : 1) <= budget) return s.length;
    const words = folioSummary.words ||= new Intl.Segmenter('zh', {granularity: 'word'});
    let cost = 0, end = 0;
    for (const {segment} of words.segment(s)) {
      const width = byWidth ? segment.length + (segment.match(/[^\x00-\xff]/gu) || []).length : segment.length;
      if (cost + width > budget) break;
      end += segment.length;
      cost += width;
    }
    if (cost >= budget / 3 || end === s.length) return end;
    // A single long URL, identifier, or unbroken run can exceed the whole budget.
    const graphemes = folioSummary.graphemes ||= new Intl.Segmenter('zh', {granularity: 'grapheme'});
    end = 0;
    cost = 0;
    for (const {segment} of graphemes.segment(s)) {
      cost += byWidth && /[^\x00-\xff]/u.test(segment) ? 2 : segment.length;
      if (cost > budget) break;
      end += segment.length;
    }
    return end;
  }
}
