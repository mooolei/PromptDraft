'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const summary = vm.runInNewContext(
  fs.readFileSync(path.join(__dirname, '..', 'excerpts.js'), 'utf8') + '\nfolioSummary'
);
const read = (Body, Title = '', Kind = 'prompt') => ({...summary({Body, Title, Kind})});

test('empty values have a kind-specific fallback', () => {
  assert.deepEqual(read('\n   \n'), {title:'未命名草稿', excerpt:''});
  assert.deepEqual(read('', '', 'clip'), {title:'未命名收藏', excerpt:''});
  assert.equal(summary({}).title, '未命名草稿');
});
test('a manual title is literal, and a repeated heading is omitted', () => {
  assert.deepEqual(read('# 书单  \r\n**书名** 作者', '  书单 '), {title:'书单', excerpt:'书名 作者'});
  assert.deepEqual(read('设计方向：字重与空间', '设计方向'), {title:'设计方向', excerpt:'字重与空间'});
  assert.equal(read('Design system', 'Design').excerpt, 'Design system');
  const Title = '### \x60API\x60 | ' + 'literal'.repeat(50);
  assert.equal(read('unrelated', Title).title, Title);
});
test('the first sentence becomes a title, the remainder stays readable', () => {
  assert.deepEqual(read('\r\n  整理这次的出游照片。保留沿途的风景。\r补充路线。'),
    {title:'整理这次的出游照片', excerpt:'保留沿途的风景。 补充路线。'});
  assert.deepEqual(read('Check file.js for v1.2.3 errors. Keep it concise.'),
    {title:'Check file.js for v1.2.3 errors', excerpt:'Keep it concise.'});
  assert.equal(read('Ask Dr. Zhang about the draft. Summarize it.').title, 'Ask Dr. Zhang about the draft');
  assert.deepEqual(read('Where do we begin?'), {title:'Where do we begin?', excerpt:''});
});
test('a natural clause is preferred to a hard cut', () => {
  const opening = '请基于这篇游记整理出一条适合步行的路线';
  const rest = '包括沿途的风景和休息地点，注意控制篇幅。';
  assert.deepEqual(read(opening+'，'+rest), {title:opening, excerpt:rest});
});
test('Markdown headings, lead-ins, task lists, links, emphasis, blockquotes and fenced code', () => {
  const Body = '当然可以！\n\n## 编辑检查清单 ###\n---\n- [x] **标题**\n- [ ] _来源_ 和 [链接](https://example.com/a_(b))';
  assert.deepEqual(read(Body,'','clip'), {title:'编辑检查清单',excerpt:'标题 来源 和 链接'});
  assert.deepEqual(read('Writing\n=====\n> A **short** note<br>and a \x60code\x60 span.'),
    {title:'Writing',excerpt:'A short note and a code span.'});
  assert.equal(read('## Image\n![示意图](photo.png)').excerpt,'示意图');
  assert.equal(read('## Example\n\x60\x60\x60js\nconst x = a * b;\n\x60\x60\x60').excerpt,'const x = a * b;');
  assert.equal(read('## 摘要\n| 项目 | 内容 |\n| :--- | ---: |\n| 甲 | 乙 |').excerpt,'项目 · 内容 甲 · 乙');
});
test('technical names and literal punctuation are preserved', () => {
  assert.equal(read('user_id, app_version and C# code').title,'user_id, app_version and C# code');
  const url = 'https://example.org/books?topic=notes';
  assert.equal(read(url).title,url);
  assert.equal(read('#project, a * b and 2 > 1').title,'#project, a * b and 2 > 1');
});
test('a single-line title is not echoed in the preview', () => {
  assert.deepEqual(read('今天的想法\n今天的想法\n把书读完'),{title:'今天的想法',excerpt:'把书读完'});
  assert.deepEqual(read('签收包裹'),{title:'签收包裹',excerpt:''});
});
test('word and grapheme boundaries, single-token fallback, bounded excerpts', () => {
  const english = 'A structured evaluation of how strong editorial decisions improve readability for everyone';
  const note = read(english);
  assert.ok(note.title.endsWith('…'));
  assert.equal(note.title.slice(0,-1)+' '+note.excerpt, english);
  const emoji = '👩🏽‍💻';
  const long = read(emoji.repeat(150));
  for (const str of [long.title, long.excerpt]) {
    assert.ok(str.endsWith('…'));
    assert.equal(str.slice(0,-1).split(emoji).join(''), '');
  }
  const longToken = read('x'.repeat(800));
  assert.equal(longToken.title.length,61);
  assert.equal(longToken.excerpt.length,230);
});
test('same-record edits invalidate the cached value without touching the record', () => {
  const d = {Title:'', Body:'一段正文', Kind:'prompt'};
  const value = summary(d);
  assert.strictEqual(summary(d),value);
  assert.deepEqual(Object.keys(d),['Title','Body','Kind']);
  d.Title='标题'; assert.equal(summary(d).title,'标题');
  d.Body='新内容'; assert.equal(summary(d).excerpt,'新内容');
  d.Title='';d.Body='';d.Kind='clip'; assert.equal(summary(d).title,'未命名收藏');
  assert.equal(summary(Object.freeze(d)).title,'未命名收藏');
});
