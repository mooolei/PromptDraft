// Run with node tests/navigation.cjs. The WebView2 bridge and records are simulated.
const makeFixture = require('./fixtures.cjs');
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
let stage = 'create fixtures';

async function run() {
  const state = makeFixture();
  const rows = state.Drafts;
  const active = rows.filter(r => !r.Archived && !r.Deleted);
  const groups = {
    prompt: active.filter(r => (r.Kind || 'prompt') === 'prompt'),
    clip: active.filter(r => r.Kind === 'clip'),
    pinned: active.filter(r => r.Pinned),
    recent: active.filter(r => r.LastCopy > 0),
    archive: rows.filter(r => r.Archived && !r.Deleted),
    trash: rows.filter(r => r.Deleted)
  };
  const folders = [...new Set([...(state.Categories || []), ...rows.map(r => r.Category)].filter(Boolean)), ''];
  const html = read('index.html').replace('/*STYLE*/', () => read('studio.css'))
    .replace('/*SCRIPT*/', () => read('excerpts.js') + '\n;\n' + read('studio.js'));
  stage = 'start offline Edge';
  const browser = await chromium.launch({channel:'msedge', headless:true,
    args:['--disable-background-networking', '--no-first-run']});
  try {
    const page = await browser.newPage({offline:true, viewport:{width:1314,height:852},
      locale:'zh-CN', reducedMotion:'reduce', serviceWorkers:'block'});
    page.setDefaultTimeout(5000);
    let errors = 0;
    page.on('pageerror', () => errors++);
    stage = 'load library';
    await page.evaluate(data => {
      const source = new Map(data.Drafts.map(r => [r.Id, r]));
      let receive, rendered, writes = 0;
      const reply = packet => queueMicrotask(() => receive({data:packet}));
      window.chrome ||= {};
      window.chrome.webview = {
        addEventListener(type, fn) { if (type === 'message') receive = fn; },
        postMessage(p) {
          if (p.op === 'init') reply({op:'load', data:structuredClone(data), hot:false, mini:false});
          if (p.op === 'prefs' || p.op === 'save') reply({op:'saved'});
          if (['put','remove','categories','copy'].includes(p.op)) writes++;
          if (p.op === 'render') {
            rendered = {body:p.text, marker:'preview-' + p.id};
            reply({op:'preview', id:p.id, text:'<p>' + rendered.marker + '</p>'});
          }
        }
      };
      const get = selector => document.querySelector(selector);
      const normalized = s => (s || '').replace(/\r\n?/g, '\n');
      window.testNavigation = {
        readOnly: () => writes === 0,
        opened(id) {
          const row = source.get(id);
          if (!row || get('#desk').hidden || !get('#home').hidden) return false;
          if (get('#tools [data-a^="menu:"]')?.dataset.a !== 'menu:' + id) return false;
          const selected = get('#index .recent [aria-current="true"]');
          if (selected?.dataset.a !== 'open:' + id || get('#docTitle').textContent !== selected.textContent) return false;
          if (get('#bodytext').value !== normalized(row.Body)) return false;
          if (row.Kind !== 'clip') return !get('#bodytext').hidden;
          if (!row.Body) return true;
          return !get('#preview').hidden && rendered?.body === row.Body &&
            get('#preview').textContent === rendered.marker;
        },
        async checkIndex() {
          const cards = [...document.querySelectorAll('#cards .item')];
          const expected = new Set(cards.map(c => c.dataset.id));
          const buttons = [...document.querySelectorAll('#index .recent .indexLink')];
          if (buttons.length !== expected.size) return 0;
          for (const [i, button] of buttons.entries()) {
            const id = button.dataset.a.slice(5);
            if (!expected.delete(id)) return i;
            button.click();
            if (source.get(id).Kind === 'clip' && get('#preview').hidden)
              get('#tools [data-a="view:read"]').click();
            await Promise.resolve();
            if (document.querySelectorAll('#index .recent .indexLink')[i] !== button || !this.opened(id)) return i;
          }
          return -1;
        },
        async checkAll() {
          const ids = [...document.querySelectorAll('#cards .item')].map(node => node.dataset.id);
          for (let i = 0; i < ids.length; i++) {
            const id = ids[i];
            rendered = null;
            const card = document.querySelectorAll('#cards .item')[i];
            if (card?.dataset.id !== id) return i;
            card.querySelector('.openCard').click();
            if (source.get(id).Kind === 'clip' && get('#preview').hidden)
              get('#tools [data-a="view:read"]').click();
            await Promise.resolve();
            if (!this.opened(id)) return i;
            get('#tools [data-a="back"]').click();
            if (get('#home').hidden || !get('#desk').hidden) return i;
          }
          return -1;
        }
      };
    }, state);
    await page.setContent(html);
    await page.locator('#intro h1').waitFor();

    async function verifyList(expected) {
      const ok = await page.evaluate(ids => {
        const actual = [...document.querySelectorAll('#cards .item')].map(n => n.dataset.id);
        const found = new Set(actual);
        return !document.querySelector('#home').hidden && document.querySelector('#desk').hidden &&
          Number(document.querySelector('#intro .tally').textContent) === ids.length &&
          actual.length === ids.length && found.size === ids.length && ids.every(id => found.has(id));
      }, expected.map(row => row.Id));
      if (!ok || errors) throw Error();
    }
    for (const [name, expected] of Object.entries(groups)) {
      stage = 'section ' + name;
      const nav = ['archive','trash'].includes(name) ? '#utility' : '#mast nav';
      const button = page.locator(nav + ' [data-a="nav:' + name + '"]');
      await button.click();
      await verifyList(expected);
      if (!expected.length || !['prompt','clip'].includes(name)) continue;
      stage = name + ' mouse and keyboard';
      const first = page.locator('#cards .item').first();
      const id = await first.getAttribute('data-id');
      await first.locator('.openCard').click();
      if (name === 'clip' && await page.locator('#preview').isHidden())
        await page.locator('#tools [data-a="view:read"]').click();
      if (!(await page.evaluate(key => window.testNavigation.opened(key), id))) throw Error();
      stage = name + ' editor sidebar';
      const mismatch = await page.evaluate(() => window.testNavigation.checkIndex());
      if (mismatch !== -1) { stage += ' at row ' + (mismatch + 1); throw Error(); }
      await page.keyboard.press('Escape');
      await verifyList(expected);
      stage = name + ' bulk open and return';
      const bad = await page.evaluate(() => window.testNavigation.checkAll());
      if (bad !== -1) { stage += ' at row ' + (bad + 1); throw Error(); }
      await verifyList(expected);
    }
    for (const [index, category] of folders.entries()) {
      stage = 'folder ' + (index + 1);
      await page.locator('#folders [data-a="folder:' + index + '"]').click();
      await verifyList(active.filter(r => (r.Category || '') === category));
    }
    stage = 'return to drafts';
    await page.locator('#mast nav [data-a="nav:prompt"]').click();
    await verifyList(groups.prompt);
    if (!(await page.evaluate(() => window.testNavigation.readOnly()))) throw Error();
    console.log('Verified ' + groups.prompt.length + ' drafts, ' + groups.clip.length +
      ' collections, ' + Object.keys(groups).length + ' sections and ' + folders.length + ' folders.');
  } finally {
    await browser.close();
  }
}
run().catch(() => {
  console.error('Navigation regression failed during ' + stage + '.');
  process.exitCode = 1;
});
