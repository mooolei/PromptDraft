'use strict';
const $=s=>document.querySelector(s), el=id=>document.getElementById(id);
const api=window.chrome.webview, send=(op,p={})=>api.postMessage({op,...p});
const icons={
 right:'M9 5l7 7-7 7',
 arrow:'M5 12h14m-6-6 6 6-6 6',
 corner:'M20 5v9H4m5-5-5 5 5 5',
 sidebar:'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 4v16',
 left:'M15 5l-7 7 7 7',
 sortUp:'M4 18h14M4 12h9M4 6h5',
 type:'M3 6h12M9 6v13M14 19l4-10 4 10M16 16h4',
 moon:'M20.5 14A8.9 8.9 0 0 1 10 3.5 8.9 8.9 0 1 0 20.5 14Z',
 sun:'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5',
 draft:'M6 3.5h12a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2z M8 9h8M8 13h5',
 clip:'M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z M9 9h6M12 6v6',
 search:'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0 M16 16l5 5',
 pin:'M8 3h8l-1 8 4 3v1H5v-1l4-3z M12 15v7',
 clock:'M3 12a9 9 0 1 0 3-6.7L3 8 M3 3v5h5 M12 7v5l3 2',
 folder:'M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z',
 plus:'M12 5v14M5 12h14', archive:'M3 4h18v5H3z M5 9v11h14V9 M10 13h4',
 trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15 M10 10v7M14 10v7',
 settings:'M4 7h5m4 0h7M4 17h10m4 0h2M9 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M14 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 write:'M15 5l4 4M4 20l5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L5 15zM13 20h8',
 expand:'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7', grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
 list:'M4 6h1M4 12h1M4 18h1M9 6h11M9 12h11M9 18h11',
 sort:'M4 5h12M4 10h8M4 15h5M17 10v10m-4-4 4 4 4-4',
 copy:'M9 8h10a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM15 5V3H4a1 1 0 0 0-1 1v11h1',
 more:'M5 12h.01M12 12h.01M19 12h.01',back:'M20 12H4m7-7-7 7 7 7',
 mini:'M19 10V4H3v14h6M12 13h9v7h-9z', focus:'M4 9V4h5m6 0h5v5m0 6v5h-5M4 15v5h5',
 down:'M6 9l6 6 6-6',tag:'M4 4h9l8 8-9 9-8-8zM9 9h.1',
 agent:'M20 11a8 8 0 0 1-8 8H9l-5 2 1-5a8 8 0 1 1 15-5M9 11h6',
 star:'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z',
 check:'M5 12l4 4 10-10',close:'M5 5l14 14M19 5L5 19'
};
const I=k=>k?'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="'+(k==='more'?3.6:1.65)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>':'';
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));


const btn=(a,ic,txt='',cl='',tip='')=>'<button data-a="'+esc(a)+'" class="'+cl+'"'+(tip?' title="'+esc(tip)+'"':'')+(!txt?' aria-label="'+esc(tip)+'"':'')+'>'+I(ic)+esc(txt)+'</button>';
const icon=(a,k,tip,c='')=>btn(a,k,'','ico '+c,tip);
const ids=['rail','mast','index','home','intro','qhead','quick','jot','pinShelf','bar','cards','desk','tools','name','meta','bodytext','panes','preview','dock','toast','pop'];
const v=Object.fromEntries(ids.map(id=>[id,el(id)]));
const label={prompt:'草稿箱',clip:'AI 收藏',pinned:'已置顶',recent:'最近复制',archive:'已归档',trash:'回收站'};
let D=[],cats=[],prefs={},page='prompt',folder=null,cur=null,mode='edit',hot=false,mini=false,focused=false,dirty=false;
let scroll=0,rememberTimer,toastTimer,renderTimer,token=0,sort='new',problem='',returnTo=null;
let previewPending=false, quickDirty=false, pendingNext=null;
let previousSearch=null, refreshAtTop=false;
const byId=id=>D.find(d=>d.Id===id);
const views=new Map();
const summary=folioSummary;
const title=d=>summary(d).title;
const date=(t,long=false)=>{
  const d=new Date(t),now=new Date(),hm=d.toTimeString().slice(0,5);
  const day=(dt)=>Date.UTC(dt.getFullYear(),dt.getMonth(),dt.getDate());
  const delta=(day(now)-day(d))/86400000;
  const md=(d.getMonth()+1)+'月'+d.getDate()+'日';
  if(long)return d.getFullYear()+'年'+md+'  '+hm;
  if(delta===0)return '今天 '+hm;
  if(delta===1)return '昨天 '+hm;
  return (d.getFullYear()===now.getFullYear()?'':d.getFullYear()+'年')+md;
};
const characters=s=>Array.from(s.replace(/\r\n/g,'\n')).length.toLocaleString('zh-CN');
function toast(t,stay=false){
  if(problem&&!stay)return;
  clearTimeout(toastTimer);
  v.toast.hidden=false;v.toast.textContent=t;
  if(!stay)toastTimer=setTimeout(()=>v.toast.hidden=true,1800);
}
function savePrefs(){
  clearTimeout(rememberTimer);
  if(cur&&D.includes(cur)){
    const previous=prefs.views[cur.Id]||{};
    prefs.views[cur.Id]={
      mode,start:v.bodytext.selectionStart,end:v.bodytext.selectionEnd,
      top:mode==='read'?(previous.top||0):v.bodytext.scrollTop,
      read:mode==='edit'||previewPending?(previous.read||0):v.preview.scrollTop
    };
  }
  quickDirty=false;
  send('prefs',{state:JSON.stringify(prefs)});
}
function defer(){clearTimeout(rememberTimer);rememberTimer=setTimeout(savePrefs,300)}
window.finish=()=>{savePrefs();send('close')};
function put(d,touch=false){
  if(!D.includes(d)){
    D.unshift(d);touch=true;
    remember(d);
    if(cur===d)sidebar();
  }
  if(touch)d.time=Date.now();
  const {Updated,DisplayTitle,time,...draft}=d;
  send('put',{draft,action:touch?'touch':''});
  dirty=true;status();
}
function status(){
  const txt=problem?'保存失败':dirty||quickDirty?'保存中…':cur&&!D.includes(cur)?'等待输入':'已保存';
  for(const x of document.querySelectorAll('.status'))x.textContent=txt;
  document.body.classList.toggle('error',!!problem);
}
function fresh(kind='prompt',body='',cat='',agent=''){
  const Id=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
  const d={Id,Body:body,Title:'',Kind:kind,Category:cat,Agent:agent,Archived:false,Deleted:false,Pinned:false,LastCopy:0};
  d.time=Date.now();
  if(body)put(d,true);
  return d;
}
function remember(d){
  prefs.history=[d.Id,...prefs.history.filter(x=>x!==d.Id)].slice(0,30);
}
function all(p=page,f=folder){
  return D.filter(d=>{
    if(p==='trash')return d.Deleted;
    if(d.Deleted)return false;
    if(p==='archive')return d.Archived;
    if(d.Archived)return false;
    if(p==='folder')return d.Category===f;
    if(p==='pinned')return d.Pinned;
    if(p==='recent')return d.LastCopy>0;
    return d.Kind===p;
  });
}
const heading=()=>page==='folder'?folder||'未分类':label[page];
const keyOfPage=()=>page==='folder'?'folder/'+folder:page;
const isWorkspace=()=>page==='prompt'||page==='clip';
function themeKey(){return icon('theme',prefs.night?'sun':'moon',prefs.night?'切换到浅色':'切换到深色','themeBtn')}
function applyTheme(){
  document.documentElement.classList.toggle('night',!!prefs.night);
  send('theme',{enabled:!!prefs.night});
  const t=$('.themeBtn');if(t)t.outerHTML=themeKey();
}

const logo='<button class="brand" data-a="nav:prompt" title="返回草稿箱">Folio<span>.</span></button>';
let libraryRailY=0;
function orderItems(items,scope){
  return items.sort((a,b)=>scope==='recent'?b.LastCopy-a.LastCopy:
    sort==='name'?title(a).localeCompare(title(b),'zh'):sort==='old'?a.time-b.time:b.time-a.time);
}
function indexEntry(d){
  const name=title(d),active=cur===d;
  return '<button data-a="open:'+esc(d.Id)+'" class="indexLink'+(active?' on':'')+'"'+
    (active?' aria-current="true"':'')+' title="'+esc(name+' · '+date(d.time,true))+'"><span class="cut">'+esc(name)+'</span></button>';
}
// Keep the editor index fixed for this visit. The history is updated separately
// and takes effect the next time the editor opens from the library.
function selectIndexEntry(){
  const row=Array.from(v.index.querySelectorAll('.recent button')).find(b=>b.dataset.a==='open:'+cur.Id);
  if(!row)return false;
  const active=v.index.querySelector('.recent .on');
  if(active){active.classList.remove('on');active.removeAttribute('aria-current')}
  row.classList.add('on');row.setAttribute('aria-current','true');
  row.querySelector('span').textContent=title(cur);
  row.title=title(cur)+' · '+date(cur.time,true);
  if(row!==document.activeElement)row.scrollIntoView({block:'nearest',inline:'nearest'});
  return true;
}
function sidebar(){
  const y=v.rail.scrollTop;
  const editing=document.body.classList.contains('editing');
  if(cur&&!editing)libraryRailY=y;
  if(cur&&editing&&selectIndexEntry()){
    document.body.classList.remove('showIndex');
    status();return;
  }
  const navigation=(p)=>'<button data-a="nav:'+p+'"'+(page===p?' class="current" aria-current="page"':'')+'>'+label[p]+'</button>';
  v.mast.innerHTML=logo+'<nav>'+['prompt','clip','pinned','recent'].map(navigation).join('')+'</nav>'+
    '<span class="sp"></span><button class="find" data-a="search">'+I('search')+'<span>搜索</span><kbd>Ctrl K</kbd></button><div class="headTools">'+themeKey()+icon('settings','settings','偏好与快捷键')+'</div>'+icon('toggleIndex','sidebar','目录','indexToggle');
  document.body.classList.toggle('editing',!!cur);
  document.body.classList.remove('showIndex');
  let b='';
  if(cur){
    v.pinShelf.hidden=true;
    const scope=all().includes(cur)||!D.includes(cur)&&isWorkspace()&&cur.Kind===page
      ?page:cur.Deleted?'trash':cur.Archived?'archive':cur.Kind;
    const entries=orderItems(all(scope),scope);
    const available=new Set(entries);
    const used=[cur,...prefs.history.map(byId).filter(d=>d!==cur&&available.has(d))].slice(0,12);
    const more=entries.filter(d=>!used.includes(d));
    b='<div class="recent"><div class="cap">最近打开</div>'+used.map(indexEntry).join('')+
      (more.length?'<div class="cap">'+esc(scope===page?heading():label[scope])+'</div>'+more.map(indexEntry).join(''):'')+'</div>';
  }else{
    b='<div class="cap"><span title="包含草稿和 AI 收藏">分类</span><span class="sp"></span>'+icon('addfolder','plus','新建分类')+'</div><div id="folders">';
    b+=[...cats,''].map((c,i)=>'<button title="'+esc(c||'未分类')+' · 草稿和收藏" data-a="folder:'+i+'" class="indexLink '+(page==='folder'&&folder===c?'on':'')+'"><span class="cut">'+esc(c||'未分类')+'</span><em>'+all('folder',c).length+'</em></button>').join('');
    b+='</div><div id="utility">'+['archive','trash'].map(p=>'<button class="indexLink '+(page===p?'on':'')+'" data-a="nav:'+p+'">'+I(p)+label[p]+'<em>'+all(p).length+'</em></button>').join('')+'</div>';
  }
  v.index.innerHTML=b;
  v.rail.scrollTop=cur?0:editing?libraryRailY:y;status();
}


// Pinned shortcuts are a separate view. Their order never changes when copying or editing.
function pins(items){
  const list=items.filter(d=>d.Pinned);
  v.pinShelf.hidden=!isWorkspace()||!list.length;
  if(v.pinShelf.hidden){v.pinShelf.innerHTML='';return}
  const folded=!!prefs.folded[page];
  let html='<div class="shelfhead"><button class="pinHeading" data-a="fold" aria-expanded="'+!folded+'" aria-controls="books">'+
    '<span>置顶</span>'+I(folded?'right':'down')+'</button><span class="sp"></span>'+(folded?'<small>'+list.length+'</small>':'')+'</div>';
  const limit=8;
  const index=prefs.pinIds;
  for(const d of list)if(!index.includes(d.Id))index.push(d.Id);
  list.sort((a,b)=>index.indexOf(a.Id)-index.indexOf(b.Id));
  html+='<div id="books" '+(folded?'hidden':'')+'>';
  const expanded=!!prefs.showPins[page];
  html+=list.slice(0,expanded?list.length:limit).map((d,i)=>{
    const id=esc(d.Id);
    return '<div class="shortcut">'+
      '<button class="bookLink" data-a="open:'+id+'" title="'+esc(title(d))+'"><span aria-hidden="true" class="ordinal">'+String(i+1).padStart(2,'0')+'</span>'+
      '<span class="cut">'+esc(title(d))+'</span></button>'+
      icon('copy:'+id,'copy',d.Kind==='clip'?'复制 Markdown':'复制全文','shortcutCopy')+'</div>';
  }).join('');
  html+='</div>';
  if(!folded&&list.length>limit)html+=btn('allPins','',expanded?'收起更多':'显示全部 '+list.length+' 条','showPins');
  v.pinShelf.innerHTML=html;
}
function listDate(t){
  if(!prefs.rows)return date(t);
  const when=date(t), dt=new Date(t);
  const label=when.startsWith('今天')||when.startsWith('昨天')?when.slice(0,2):when;
  return '<span>'+label+'</span><small>'+dt.toTimeString().slice(0,5)+'</small>';
}
function card(d){
  const {title:ttl,excerpt}=summary(d);
  const id=esc(d.Id), t=page==='recent'?d.LastCopy:d.time;
  const cat=d.Category||'未分类';
  const info=[label[d.Kind],cat,d.Agent,date(t,true)].filter(Boolean).join(' · ');
  const body=excerpt||(!d.Body.trim()?'空白内容':'');

  const kind=!isWorkspace()?'<span class="type" title="'+label[d.Kind]+'">'+I(d.Kind==='clip'?'clip':'draft')+'</span>':'';
  return '<article class="item" data-id="'+id+'">'+
    '<button class="openCard" data-a="open:'+id+'" aria-label="'+esc(ttl)+'" title="'+esc(info)+'"></button>'+
    '<div class="cardText"><h3>'+kind+'<span>'+esc(ttl)+'</span></h3>'+
    (body?'<div class="sample"><p>'+esc(body)+'</p></div>':'')+'</div>'+
    '<div class="cardMeta" title="'+esc(info)+'">'+

    '<time datetime="'+new Date(t).toISOString()+'">'+listDate(t)+'</time>'+
    (page!=='folder'?'<span class="itemFolder cut">'+esc(cat)+'</span>':'')+
    (d.Agent?'<span class="itemAgent cut">'+esc(d.Agent)+'</span>':'')+'</div>'+
    '<div class="actions">'+
    (d.Deleted?icon('restore:'+id,'clock','恢复'):icon('pin:'+id,'pin',d.Pinned?'取消置顶':'置顶',d.Pinned?'pinned':''))+
    icon('copy:'+id,'copy',d.Kind==='clip'?'复制 Markdown':'复制全文')+
    icon('menu:'+id,'more','更多操作')+'</div></article>';
}
function library(){
  sidebar();
  const items=all(), isClip=page==='clip';
  const recent=isWorkspace()&&prefs.history.map(byId).find(d=>d&&d.Kind===page&&!d.Deleted&&!d.Archived);
  v.intro.innerHTML='<h1 class="cut">'+esc(heading())+'</h1>'+
    '<span class="tally">'+items.length+'</span>'+(page==='folder'&&folder?icon('editfolder','more','管理分类'):'')+
    '<span class="sp"></span>'+(recent?btn('open:'+recent.Id,'','继续上次','resume',title(recent)):'')+
    btn('new','plus',isClip?'新建收藏':'新建草稿','primary','Ctrl+N');
  v.quick.hidden=!isWorkspace();
  if(isWorkspace()){
    v.qhead.innerHTML=I(isClip?'clip':'write');
    v.jot.placeholder=isClip?'粘贴回答，快速收藏…':'随手写点什么，或粘贴一段提示词…';
    v.jot.setAttribute('aria-label',isClip?'快速收藏':'随手写');
    if(v.jot.value!==(prefs[page]||''))v.jot.value=prefs[page]||'';
    el('expand').innerHTML='<span>'+(isClip?'展开预览':'展开写作')+'</span>'+I('expand');
    el('expand').title=isClip?'展开预览':'展开写作';
    el('keep').innerHTML=(isClip?'存入收藏':'存为草稿')+'<kbd>Ctrl Enter</kbd>';
    quickState();
  }
  pins(items);
  const rec=page==='recent';
  const orderLabel=rec?'最近复制':sort==='name'?'按标题':sort==='old'?'最早编辑':'最近编辑';
  v.bar.innerHTML=(rec?'<strong>复制时间</strong>':
    '<button id="orderBy" data-a="sort" aria-haspopup="menu" title="更改排序">'+orderLabel+I('down')+'</button>')+
    '<span class="sp"></span><div class="tabs" aria-label="显示方式">'+
    icon('grid','grid','卡片视图',!prefs.rows?'sel':'')+icon('list','list','列表视图',prefs.rows?'sel':'')+'</div>';
  orderItems(items,page);
  v.cards.className=prefs.rows?'rows':'tiles';
  const empty={recent:'复制过的内容会出现在这里',pinned:'在卡片上点图钉，就能把内容放在这里',archive:'还没有归档的内容',trash:'回收站是空的'};
  v.cards.innerHTML=items.map(card).join('')||'<div class="blank">'+I(rec?'clock':'folder')+
    (empty[page]||'还没有内容，写下第一条吧')+'</div>';
}
function quickState(){
  const value=v.jot.value, active=!!value.trim();
  v.quick.classList.toggle('started',!!value);
  $('.qfoot').hidden=!value;
  el('keep').disabled=!active;
  el('qs').textContent=value?characters(value)+' 字符'+(quickDirty?'':'   ·   已暂存'):'';
  v.jot.style.height='0px';
  v.jot.style.height=Math.max(26,Math.min(v.jot.scrollHeight,Math.min(200,innerHeight*.23)))+'px';
}
v.jot.oninput=()=>{
  quickDirty=true;status();prefs[page]=v.jot.value;quickState();defer();
};
function capture(expand){
  if(!isWorkspace()||(!expand&&!v.jot.value.trim()))return;
  const d=fresh(page,v.jot.value);
  prefs[page]='';v.jot.value='';quickDirty=false;savePrefs();
  if(expand)openDoc(d,page==='clip'&&d.Body?'split':'edit',true);
  else{
    library();toast('已加入'+heading());v.jot.focus();
    if(sort!=='new')toast('已加入'+heading()+'，当前按'+(sort==='old'?'最早编辑':'标题')+'排序');
  }
}
window.addEventListener('resize',()=>{if(!v.home.hidden&&!v.quick.hidden)quickState()});
function leave(){
  clearTimeout(renderTimer);
  savePrefs();
  if(mini)send('mini');
  focused=false;document.body.classList.remove('focus');
  cur=null;v.home.hidden=false;v.desk.hidden=true;
  library();v.home.scrollTop=refreshAtTop?0:scroll;
  if(returnTo&&!refreshAtTop){
    const target=Array.from(v.home.querySelectorAll('[data-a]')).find(x=>x.dataset.a===returnTo.a&&x.className===returnTo.cls);
    if(target)target.focus({preventScroll:true});
  }
  returnTo=null;refreshAtTop=false;
}
function go(p,f=null){
  views.set(keyOfPage(),{y:cur?scroll:v.home.scrollTop,sort});
  page=p;folder=f;
  const old=views.get(keyOfPage());scroll=old?.y||0;
  sort=old?.sort||'new';refreshAtTop=false;returnTo=null;
  leave();
}


function openDoc(d,how,newEntry=false,viaResult=false){
  if(!d)return;
  if(!viaResult)previousSearch=null;
  if(!cur){
    scroll=v.home.scrollTop;
    const a=document.activeElement;
    if(a?.dataset.a&&v.home.contains(a))returnTo={a:a.dataset.a,cls:a.className};
  }
  savePrefs();
  cur=d;
  const u=prefs.views[d.Id]||{};
  mode=d.Kind!=='clip'?'edit':how||u.mode||(d.Body?'read':'edit');
  if(D.includes(d))remember(d);
  v.home.hidden=true;v.desk.hidden=false;
  v.name.value=d.Title;v.name.placeholder='输入标题';v.name.hidden=!d.Title.trim();
  v.bodytext.value=d.Body;v.bodytext.readOnly=v.name.readOnly=d.Deleted;
  v.preview.replaceChildren();
  sidebar();editorChrome();
  v.bodytext.setSelectionRange(newEntry?d.Body.length:u.start||0,newEntry?d.Body.length:u.end||0);
  v.bodytext.scrollTop=newEntry?v.bodytext.scrollHeight:u.top||0;
  render(u.read||0);
  focusBody();defer();
  if(newEntry&&D.includes(d))refreshAtTop=true;
}
function focusBody(){
  (mode==='read'?v.preview:v.bodytext).focus({preventScroll:true});
}
let previewY=0;
function render(y){
  clearTimeout(renderTimer);
  token++;previewPending=false;
  if(cur&&cur.Kind==='clip'&&mode!=='edit'){
    if(!cur.Body)v.preview.textContent='粘贴 Markdown 后，预览会显示在这里。';
    else{
      previewPending=true;previewY=y??v.preview.scrollTop;
      send('render',{id:String(token),text:cur.Body});
    }
  }
}
function editorChrome(){
  const d=cur,c=d.Kind==='clip',id=d.Id;
  v.desk.className=mode==='split'?'split':'';
  const from=d.Deleted?'回收站':d.Archived?'已归档':label[d.Kind];
  v.tools.innerHTML=icon('back','left',previousSearch?'返回搜索结果':'返回  Esc','noMini')+
    '<span class="line cut">'+esc(previousSearch?'搜索结果':from)+'</span>'+
    '<span id="docTitle" class="cut">'+esc(title(d))+'</span>'+
    '<span class="sp"></span>'+
    (c?'<div class="tabs">'+[['read','阅读'],['edit','编辑'],['split','对照']].map(([a,b])=>btn('view:'+a,'',b,mode===a?'sel':'')).join('')+'</div>':'')+
    (!d.Deleted?icon('pin:'+id,'pin',d.Pinned?'取消置顶':'置顶',d.Pinned?'pinned':''):'')+
    icon('focus','focus',focused?'退出专注  F9':'专注写作  F9','noMini '+(focused?'pinned':''))+
    icon('mini','mini',mini?'还原  F8':'置顶小窗  F8',mini?'pinned':'')+
    icon('menu:'+id,'more','更多操作');
  v.meta.innerHTML=(d.Deleted?'':btn('title','plus','添加标题','addTitle'))+'<button data-a="meta" title="分类">'+I('folder')+'<span class="cut">'+esc(d.Category||'未分类')+'</span>'+I('down')+'</button>'+
    '<button data-a="meta" title="来源">'+I('agent')+'<span class="cut">'+esc(d.Agent||'添加来源')+'</span></button>'+
    '<time>'+date(d.time,true)+'</time>';
  if(d.Deleted)for(const b of v.meta.querySelectorAll('button'))b.disabled=true;
  v.bodytext.hidden=mode==='read';v.preview.hidden=mode==='edit';
  v.dock.innerHTML='<span class="status"></span><span class="chars">'+characters(d.Body)+' 字符</span><span class="sp"></span>'+
    (c?btn('copy:'+id,'','复制原文'):btn('next','plus','复制并新建','','Ctrl+Enter'))+
    '<button class="primary" data-a="primary" title="Ctrl+Shift+C">'+I('copy')+(c?'复制排版':'复制全文')+'<kbd>Ctrl Shift C</kbd></button>';
  editorButtons();status();
}
function editorButtons(){
  for(const b of v.dock.querySelectorAll('button'))b.disabled=!cur.Body;
}
function input(e){
  if(!cur||cur.Deleted)return;
  if(e.target===v.name)cur.Title=v.name.value;
  else{
    cur.Body=v.bodytext.value.replace(/\n/g,'\r\n');
    if(cur.Kind==='clip'){clearTimeout(renderTimer);renderTimer=setTimeout(()=>render(),160)}
  }
  const freshEntry=!D.includes(cur);
  put(cur,true);
  if(freshEntry)refreshAtTop=true;
  const active=$('.recent button.on');
  if(active){active.querySelector('span').textContent=title(cur);active.title=title(cur)+' · '+date(cur.time,true)}
  el('docTitle').textContent=title(cur);
  $('#meta time').textContent=date(cur.time,true);
  $('.chars').textContent=characters(cur.Body)+' 字符';
  editorButtons();defer();
}
v.name.oninput=v.bodytext.oninput=input;
v.bodytext.onscroll=v.bodytext.onselect=v.preview.onscroll=defer;
v.name.onblur=()=>{
  if(!v.name.value.trim()){
    requestAnimationFrame(()=>{if(!v.name.value.trim()&&document.activeElement!==v.name)v.name.hidden=true});
  }
};
v.name.onkeydown=e=>{
  if((e.key==='Enter'||e.key==='Escape')&&!e.isComposing){e.preventDefault();focusBody()}
};
let pendingRich=null;
function copy(d,action='raw'){
  if(!d||!d.Body)return toast('还没有可复制的正文');
  if(action==='rich'){
    if(pendingRich)return;
    pendingRich={id:d.Id,text:d.Body};
    send('render',{id:'copy',text:d.Body});return;
  }
  if(action==='next'){
    if(pendingNext)return;
    pendingNext=d.Id;
  }
  send('copy',{id:d.Id,text:d.Body,action});
}
function afterCopy(p){
  const d=byId(p.id);
  if(!d)return;
  d.LastCopy=Date.now();put(d);
  if(!cur){
    if(page==='recent')library();
    else{
      const n=$('[data-a="nav:recent"] em');
      if(n)n.textContent=all('recent').length;
    }
  }
  let next=false;
  if(p.action==='next'){
    pendingNext=null;
    if(cur===d){
      next=true;openDoc(fresh('prompt','',d.Category,d.Agent),'edit',true);
    }
  }
  toast(next?'已复制，继续写下一条':p.action==='rich'?'已复制排版':'已复制全文');
}
function dup(d){
  const n=fresh(d.Kind,d.Body,d.Category,d.Agent);
  n.Title=title(d)+' · 副本';put(n);
  openDoc(n,'edit',true);
}

function pop(html,cls='',anchor=null){
 const p=v.pop;if(p.open)p.close();p.className=cls;p.removeAttribute('style');p.innerHTML=html;p.showModal();
 if(anchor){const r=anchor.getBoundingClientRect();p.style.left=Math.max(8,Math.min(innerWidth-p.offsetWidth-12,r.right-p.offsetWidth))+'px';
 p.style.top=Math.max(5,r.bottom+p.offsetHeight+12<innerHeight?r.bottom+4:r.top-p.offsetHeight-5)+'px'}
}
v.pop.onclick=e=>{if(e.target===v.pop){const r=v.pop.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)v.pop.close()}};
const opt=(a,k,t,c='')=>btn(a,k,t,'opt '+c);
const ok=(a,t='确定')=>'<div class="row">'+btn('dismiss','','取消')+btn(a,'',t,'dark')+'</div>';
function menu(d,b){
 let id=d.Id;
 if(!D.includes(d)){
   pop(opt('meta:'+id,'tag','分类和来源')+opt('back','back','放弃空白草稿'),'menu',b);return
 }
 pop((d.Deleted?'':opt('pin:'+id,'pin',d.Pinned?'取消置顶':'置顶'))+opt('dup:'+id,'copy','创建副本')+(d.Deleted?opt('restore:'+id,'clock','恢复')+opt('purge:'+id,'trash','彻底删除…','red'):
 opt('meta:'+id,'tag','分类和来源')+opt('archive:'+id,'archive',d.Archived?'取消归档':'归档')+opt('delete:'+id,'trash','移入回收站','red')),'menu',b)
}


function highlight(s,q){
  if(!q)return esc(s);
  const at=s.toLowerCase().indexOf(q);
  return at<0?esc(s):esc(s.slice(0,at))+'<mark>'+esc(s.slice(at,at+q.length))+'</mark>'+esc(s.slice(at+q.length));
}
function search(saved){
  const prev=saved?.prev??cur;
  pop('<div class="line searchline">'+I('search')+'<input autofocus id="query" aria-label="搜索" placeholder="搜索标题、正文、分类或来源" autocomplete="off">'+
    icon('dismiss','close','关闭')+'</div><div id="results"></div><div class="keyline"><kbd>↑</kbd><kbd>↓</kbd>选择 <kbd>Enter</kbd>打开 <span class="sp"></span><span id="matches"></span></div>','search');
  const box=el('query'),out=el('results');
  box.value=saved?.query||'';
  let active=0;
  function run(){
    const q=box.value.trim().toLowerCase();active=0;
    const items=[];
    for(const d of D){
      if(d.Deleted)continue;
      const t=title(d),cat=d.Category||'未分类';
      const term=[t,cat,d.Agent,d.Body].map(x=>x.toLowerCase().indexOf(q));
      const field=term.findIndex(i=>i!==-1);
      if(field<0)continue;
      const rank=q?(field===0?(term[0]===0?0:1):field===3?3:2):0;
      const meta=field===1||field===2, raw=field===1?'分类 · '+cat:field===2?'来源 · '+d.Agent:d.Body;
      const at=field===3?Math.max(0,term[3]-12):0;
      const fragment=meta?raw:field===3?(at?'…':'')+d.Body.slice(at,at+120).replace(/\s+/g,' '):summary(d).excerpt.slice(0,100);
      items.push({d,t,rank,fragment});
    }
    items.sort((a,b)=>Number(a.d.Archived)-Number(b.d.Archived)||a.rank-b.rank||b.d.time-a.d.time);
    el('matches').textContent=items.length+' 条 · 包含归档';
    out.innerHTML=items.map(({d,t,fragment},i)=>
      '<button type="button" class="opt '+(i?'':'active')+'" data-a="result:'+esc(d.Id)+'">'+I(d.Kind==='clip'?'clip':'draft')+
      '<span class="hit"><span class="cut">'+highlight(t,q)+'</span><span class="snippet">'+highlight(fragment,q)+'</span></span>'+
      '<small>'+esc(d.Archived?'已归档':label[d.Kind])+'</small></button>').join('')||'<div class="blank">没有匹配的内容</div>';
    out.scrollTop=0;
  }
  function move(i){
    if(!out.querySelector('button'))return;
    out.children[active]?.classList.remove('active');
    active=Math.min(out.children.length-1,Math.max(0,i));
    out.children[active].classList.add('active');
    out.children[active].scrollIntoView({block:'nearest'});
  }
  box.oninput=run;run();box.focus();
  if(saved){move(saved.index);out.scrollTop=saved.y;box.select()}
  out.onclick=e=>{
    const row=e.target.closest('button');if(!row)return;
    previousSearch={query:box.value,index:Array.prototype.indexOf.call(out.children,row),y:out.scrollTop,prev};
  };
  box.onkeydown=e=>{
    if(e.isComposing||!out.querySelector('button'))return;
    if(e.key==='Enter'){e.preventDefault();out.children[active]?.click()}
    else if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();move(active+(e.key==='ArrowDown'?1:-1))}
  };
}
function back(){
  const old=previousSearch;
  previousSearch=null;
  if(old?.prev&&(D.includes(old.prev)||!old.prev.Body&&!old.prev.Title))openDoc(old.prev);
  else leave();
  if(old)search(old);
}

function meta(d){
 if(!d||d.Deleted)return toast('回收站内容只读');
 pop('<h2>分类和来源</h2><label>分类 · 选择或输入新名称</label><input id="cat" maxlength="50" list="cats" placeholder="未分类" value="'+esc(d.Category)+'"><datalist id="cats">'+cats.map(x=>'<option value="'+esc(x)+'">').join('')+'</datalist><label>Agent / 来源</label><input id="agent" placeholder="例如 ChatGPT" value="'+esc(d.Agent)+'">'+ok('saveMeta:'+d.Id,'保存'))
}
function folderForm(edit){
 pop('<h2>'+(edit?'管理分类':'新建分类')+'</h2><input id="folderName" maxlength="50" placeholder="分类名称" value="'+esc(edit?folder:'')+'">'+(edit?opt('discardFolder','trash','移除分类，内容转入未分类','red'):'')+ok(edit?'rename':'create','保存'))
}
function addCategory(c){if(c&&!cats.includes(c)){cats.push(c);send('categories',{categories:cats})}}

function settings(){
 const shortcuts=[['搜索','Ctrl K'],['新建','Ctrl N'],['创建副本','Ctrl D'],['复制全文或排版','Ctrl Shift C'],['复制并新建','Ctrl Enter'],['置顶小窗','F8'],['专注写作','F9'],['返回','Esc']];
 pop('<h2>偏好设置</h2>'+opt('theme',prefs.night?'sun':'moon',prefs.night?'切换到浅色外观':'切换到深色外观')+
   opt('hot',hot?'check':'plus',(hot?'关闭':'启用')+'全局唤起　Ctrl + Alt + J')+
   '<div class="shortcuts">'+shortcuts.map(([k,n])=>'<div>'+k+'<span class="sp"></span><kbd>'+n+'</kbd></div>').join('')+
   '</div><div class="row"><span class="dim">页间 · Folio 5.0</span><span class="sp"></span>'+btn('dismiss','','完成','dark')+'</div>');
}
document.addEventListener('contextmenu',e=>{
 const item=e.target.closest('.item,.shortcut');
 if(!item)return;
 const d=byId(item.dataset.id||item.querySelector('.bookLink').dataset.a.split(':')[1]);if(!d)return;
 e.preventDefault();
 menu(d,{getBoundingClientRect:()=>({left:e.clientX,top:e.clientY,right:e.clientX+220,bottom:e.clientY})});
});
function act(raw,b){
 const sep=raw.indexOf(':'),a=sep<0?raw:raw.slice(0,sep),id=sep<0?undefined:raw.slice(sep+1);
 const d=id===undefined||id===cur?.Id?cur:byId(id);
 if(v.pop.open&&b&&v.pop.contains(b))v.pop.close();
 switch(a){
 case 'dismiss':return;
 case 'toggleIndex':document.body.classList.toggle('showIndex');return;
 case 'search':return search();
 case 'theme':prefs.night=!prefs.night;applyTheme();savePrefs();return;
 case 'settings':return settings();
 case 'hot':prefs.hot=!hot;savePrefs();send('hot',{enabled:!hot});return;
 case 'nav':previousSearch=null;return go(id);
 case 'folder':previousSearch=null;return go('folder',cats[+id]||'');
 case 'open':
   if(!d)return toast('没有找到这条记录');
   if(d===cur){document.body.classList.remove('showIndex');focusBody();return}
   return openDoc(d);
 case 'result':return openDoc(d,undefined,false,true);
 case 'back':return back();
 case 'save':savePrefs();send('save');return;
 case 'fold':
   prefs.folded[page]=!prefs.folded[page];savePrefs();pins(all());return;
 case 'allPins':
   prefs.showPins[page]=!prefs.showPins[page];savePrefs();pins(all());return;
 case 'keep':return capture(false);
 case 'expand':return capture(true);
 case 'new':{
   const kind=cur?.Kind||(page==='clip'?'clip':'prompt');
   const agent=cur?.Agent||'',cat=cur?.Category||folder||'';
   if(!isWorkspace()&&page!=='folder')go(kind);
   return openDoc(fresh(kind,'',cat,agent),'edit',true);
 }
 case 'grid':case 'list':prefs.rows=a==='list';savePrefs();return library();
 case 'sort':return pop(opt('order:new','clock','最近编辑')+opt('order:old','sort','最早编辑')+opt('order:name','draft','按标题'),'menu',b);
 case 'order':sort=id;return library();
 case 'pin':if(d&&!d.Deleted){
   d.Pinned=!d.Pinned;
   if(d.Pinned&&!prefs.pinIds.includes(d.Id))prefs.pinIds.push(d.Id);
   put(d);if(cur)editorChrome();else library();savePrefs();toast(d.Pinned?'已置顶':'已取消置顶')
 }return;
 case 'copy':return copy(d);
 case 'next':if(cur?.Kind==='prompt')copy(cur,'next');return;
 case 'primary':if(cur)copy(cur,cur.Kind==='clip'?'rich':'raw');return;
 case 'menu':return menu(d,b);
 case 'dup':if(d)dup(d);return;
 case 'delete':case 'restore':case 'archive':
 previousSearch=null;
 if(a==='archive')d.Archived=!d.Archived;else d.Deleted=a==='delete';put(d);
 if(cur)leave();else library();toast(a==='delete'?'已移入回收站':a==='restore'?'已恢复':d.Archived?'已归档':'已取消归档');return;
 case 'purge':return pop('<h2>彻底删除这条内容？</h2><p class="dim">删除后无法从回收站恢复。</p>'+ok('erase:'+id,'彻底删除'));
 case 'erase':if(d?.Deleted){if(cur)leave();D=D.filter(x=>x!==d);prefs.pinIds=prefs.pinIds.filter(x=>x!==id);prefs.history=prefs.history.filter(x=>x!==id);delete prefs.views[id];send('remove',{id});savePrefs();library()}return;
 case 'meta':return meta(d);
 case 'title':if(cur&&!cur.Deleted){
    v.name.hidden=false;v.name.focus();v.name.select();
 }return;
 case 'saveMeta':{
 const c=el('cat').value.trim();d.Category=c==='未分类'?'':c;d.Agent=el('agent').value.trim();addCategory(d.Category);put(d,true);if(cur){editorChrome();sidebar()}else library();return;}
 case 'addfolder':return folderForm(false);
 case 'editfolder':return folderForm(true);
 case 'discardFolder':return pop('<h2>确定移除分类？</h2><p>其中的内容会保留在未分类中。</p>'+ok('dropFolder','移除'));
 case 'create':case 'rename':case 'dropFolder':{
 let c=a==='dropFolder'?'':el('folderName').value.trim();
 if(a!=='dropFolder'&&(!c||c==='未分类'||cats.includes(c)))return toast('请输入未使用的分类名');
 if(a!=='create'){cats=cats.filter(x=>x!==folder);D.filter(x=>x.Category===folder).forEach(x=>{x.Category=c;put(x)})}
 if(c)cats.push(c);send('categories',{categories:cats});return go('folder',c)}
 case 'view':{
   if(id===mode)return;
   savePrefs();const u=prefs.views[cur.Id]||{};mode=id;editorChrome();render(u.read||0);
   if(mode!=='read')v.bodytext.scrollTop=u.top||0;
   focusBody();defer();return;
 }
 case 'mini':if(cur)send('mini');return;
 case 'focus':if(cur&&!mini){focused=!focused;document.body.classList.toggle('focus',focused);editorChrome();focusBody()}return;
 }
}
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('#rail,.indexToggle,#pop'))document.body.classList.remove('showIndex');
});
document.addEventListener('click',e=>{if(e.target.closest('a'))e.preventDefault();const b=e.target.closest('[data-a]');if(b)act(b.dataset.a,b)});
document.addEventListener('keydown',e=>{
 if(e.isComposing||e.keyCode===229||e.defaultPrevented)return;
 if(!v.pop.open&&e.key==='Escape'&&document.body.classList.contains('showIndex')){document.body.classList.remove('showIndex');e.preventDefault();return}
 if(v.pop.open){if(e.key==='Enter'&&e.target.matches('#agent,#cat,#folderName')){e.preventDefault();v.pop.querySelector('.dark')?.click()}return}
 let k=e.key.toLowerCase(),a;
 if(e.ctrlKey&&!e.altKey){
 if(k==='s'){e.preventDefault();savePrefs();send('save');return}
 if(k==='enter'&&e.target===v.jot)a='keep';
 else a=({n:'new',k:'search',f:'search',d:'dup',enter:'next',c:e.shiftKey?'primary':''})[k];
 }else if(k==='f8')a='mini';else if(k==='f9')a='focus';else if(k==='escape'&&cur)a=mini?'mini':focused?'focus':'back';

 if(a){e.preventDefault();act(a)}
});
api.addEventListener('message',({data:p})=>{
 if(p.op==='load'){
 D=p.data.Drafts;for(let d of D){d.time=Number(String(d.Updated).match(/-?\d+/)?.[0])||Date.now();d.Category=d.Category||'';d.Kind=d.Kind||'prompt'}
 cats=[...new Set([...p.data.Categories,...D.map(x=>x.Category)])].filter(Boolean);
 try{prefs=JSON.parse(p.data.Workspace)||{}}catch{prefs={}}
 if(!prefs.layout5){prefs.rows=true;prefs.layout5=true}
 prefs.history??=[];prefs.views??={};
 prefs.pinIds??=D.filter(d=>d.Pinned&&!d.Archived&&!d.Deleted).sort((a,b)=>a.Kind!==b.Kind?(a.Kind==='prompt'?-1:1):b.time-a.time).map(d=>d.Id);
 prefs.folded??={};prefs.showPins??={};
 applyTheme();v.home.hidden=false;
 hot=p.hot;if(prefs.hot&&!hot)send('hot',{enabled:true});
 library()
 }else if(p.op==='saved'){dirty=false;
 if(problem){problem='';v.toast.hidden=true}
 status();
 if(!v.quick.hidden&&!v.home.hidden&&!quickDirty&&v.jot.value)el('qs').textContent=characters(v.jot.value)+' 字符   ·   已暂存';}
 else if(p.op==='preview'){
 if(p.id==='copy'&&pendingRich){
 const div=document.createElement('div');div.style.cssText='position:absolute;left:-10000px;top:0;width:800px;user-select:none';div.innerHTML=p.text;document.body.append(div);
 send('copy',{...pendingRich,action:'rich',state:div.innerText});div.remove();pendingRich=null
 }else if(p.id===String(token)&&cur){v.preview.innerHTML=p.text;v.preview.scrollTop=previewY;previewPending=false;}
 }else if(p.op==='copied')afterCopy(p);
 else if(p.op==='error'){pendingRich=null;pendingNext=null;
 if((p.text||'').includes('保存')||p.action==='save'){problem=p.text;status();toast(p.text,true)}
 else toast(p.text||'操作未完成');}
 else if(p.op==='hot'){hot=p.enabled;toast(hot?'全局唤起已启用':prefs.hot?'快捷键已被占用':'全局唤起已关闭');prefs.hot=hot;savePrefs()}
 else if(p.op==='mini'){mini=p.enabled;document.body.classList.toggle('mini',mini);if(cur){editorChrome();focusBody()}}
});
send('init');
