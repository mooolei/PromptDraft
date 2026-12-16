'use strict';

// In-memory sample library for both browser tests. Make each body unique so
// that displaying the previous document cannot pass a navigation assertion.
const pins = ['书架目录', '山间小径', '色彩练习', '读书会', '周末野餐', '地图图例', '版面设计'];
const notes = [
  '春季书单\n从推荐书目中选出三本短篇集，各写一句简介，避免透露故事结局。',
  '森林漫步\n设计一条适合初次徒步者的环线，标明休息点和观景台的位置。',
  '海报设计\n为图书交换活动准备两套海报配色，说明标题与正文的对比关系。',
  '书店地图\n把沿途的独立书店排成一条步行路线，在中途留出午休时间。',
  '观察日记\n记录清晨河岸的鸟鸣、云层与水面的变化，把观察和猜想分开写。',
  '装帧练习\n比较布面与纸面精装书的触感和耐用性，给出两种封面布局。'
];

module.exports = function makeFixture() {
  const categories = ['书籍 & 设计', '户外'];
  const now = Date.now();
  const drafts = Array.from({length:177}, (_, i) => {
    const clip = i >= 105 && i < 134;
    const note = notes[i % notes.length] + '\n编号 ' + (i + 1);
    return {
      Id:'id' + i, Title:pins[i] || '', Agent:i % 3 === 1 ? '示例' : '',
      Body:clip ? '## 阅读笔记 ' + (i + 1) + '\r\n\r\n' + note : note,
      Kind:clip ? 'clip' : 'prompt', Category:categories[i % 3] || '',
      Archived:i >= 134 && i < 167, Deleted:i >= 167,
      Pinned:i < pins.length || (clip && i < 108), LastCopy:0,
      Updated:'/Date(' + (now - (i < pins.length ? 380 + i : 0.5 + (i - pins.length) * 8) * 3600000) + ')/'
    };
  });
  return {Drafts:drafts, Categories:categories, Workspace:''};
};
