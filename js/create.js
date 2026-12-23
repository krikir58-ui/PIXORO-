
/* =========================================================
   PIXORO CREATE JS - v1408
   Post / Reels / Story / Media Editor
   Supabase Upload + Preview + Filters
========================================================= */

'use strict';

let type = 'post';
let kind = 'image';
let file = null;
let url = '';
let zoom = 1;
let panX = 0;
let panY = 0;

let text = '';
let fontF = 'cursive';
let tfColor = '#fff';
let song = '';
let loc = '';
let tag = '';
let aud = 'Everyone';
let captionVal = '';

let uploading = false;
let activeStickers = [];
let stickerImgUrl = '';

let adj = {
  brightness: 100,
  contrast: 100,
  saturate: 100
};

let postFiles = [];
let postIdx = 0;
let curFilter = 'none';
let curBright = 100;
let curFace = 0;
let curBody = 100;
let bgColor = '#000';
let curMode = 'bright';
let cropRatio = '4/5';
let curAdjMode = 'bright';

const ICO = {
  volOff: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M23 9l-6 6m0-6l6 6"/></svg>',
  volOn: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  sun: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/></svg>',
  contrast: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z"/></svg>',
  drop: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2.7l5.7 5.7a8 8 0 1 1-11.4 0z"/></svg>',
  thermo: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 4a2 2 0 1 0-4 0v9.3a4.5 4.5 0 1 0 4 0z"/></svg>',
  circle: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg>'
};

const STICK_SVG = {
  heart: '<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z"/></svg>',
  star: '<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z"/></svg>',
  fire: '<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><path d="M12 2c1 3-2 5-2 8a4 4 0 0 0 8 0c0-1-.5-2-1-3 2 1 3 3 3 5a8 8 0 1 1-16 0c0-5 5-7 8-10z"/></svg>',
  smile: '<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M8 10h.01M16 10h.01M8 14c1 1.5 2 2 4 2s3-.5 4-2"/></svg>',
  crown: '<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><path d="M3 18h18M4 18l-1-9 5 4 4-7 4 7 5-4-1 9z"/></svg>',
  laugh: '<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M8 10h.01M16 10h.01M8 14c1 1.5 2 2 4 2s3-.5 4-2"/></svg>',
  love: '<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/></svg>',
  party: '<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><path d="M5 21L3 3l18 2-3 7-7 3zM5 21l5-8M15 12l2-5"/></svg>',
  hundred: '<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M7 16l3-6 2 4 2-2 3 4"/></svg>',
  cool: '<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><rect x="5" y="9" width="14" height="5" rx="2"/><path d="M8 17c1 1 2.5 1.5 4 1.5S15 18 16 17"/></svg>',
  cry: '<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01M8 17c1-1.5 2.5-2 4-2s3 .5 4 2M12 3c-1 2-2 3-2 4"/></svg>',
  angry: '<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M7 9l3 2M17 9l-3 2M8 17c1-1 2.5-1.5 4-1.5S15 16 16 17"/></svg>',
  kiss: '<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M9 15c2 1.5 4 1.5 6 0M12 10c-1 1-1 2 0 3 1-1 1-2 0-3z"/></svg>'
};

const FILTERS = [
  {name:'Normal', f:'none'},
  {name:'Paris', f:'brightness(1.1) saturate(1.2) contrast(1.05)'},
  {name:'Los Angeles', f:'sepia(.3) brightness(1.05) contrast(1.1)'},
  {name:'Vivid', f:'brightness(1.15) saturate(1.5) contrast(1.1)'},
  {name:'Warm', f:'sepia(.5) contrast(1.1) brightness(1.05)'},
  {name:'Cool', f:'hue-rotate(15deg) saturate(1.2) brightness(1.05)'},
  {name:'B&W', f:'grayscale(1) contrast(1.2)'},
  {name:'Vintage', f:'sepia(.8) contrast(.9) brightness(.95)'}
];

/* =========================
   BASIC PAGE CONTROLS
========================= */

function toast(message){
  const el = document.getElementById('toast');
  if(el){
    el.innerText = message;
    el.classList.add('show');
    setTimeout(()=>el.classList.remove('show'),2500);
  }else{
    console.log(message);
  }
}

function showPage(id){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('on'));

  document.getElementById(id)?.classList.add('on');

  window.scrollTo(0,0);

  const pill = document.querySelector('.modeWrap');
  if(pill) pill.style.display = id === 'pageHome' ? 'block' : 'none';

  const pe = document.getElementById('pageEdit');

  if(pe && id === 'pageEdit'){
    pe.classList.toggle('storyMode',type === 'story');
    pe.classList.toggle('reelsMode',type === 'reels');
  }

  const ph = document.getElementById('pageHome');

  if(ph) ph.classList.toggle('reelsMode',type === 'reels');
}

function goBack(){
  const full = document.querySelector('.fullPage.on,.fullPage.show');

  if(full){
    full.classList.remove('on','show');
    return;
  }

  if(document.getElementById('pageEdit')?.classList.contains('on')){
    showPage('pageHome');
    return;
  }

  if(document.getElementById('pageUpload')?.classList.contains('on')){
    showPage(type === 'post' ? 'pageHome' : 'pageEdit');
    return;
  }

  history.back();
}

function _pushHist(){
  try{history.pushState(null,'');}catch(e){}
}

/* =========================
   MODE SELECT
========================= */

function setMode(m){
  if(!['post','story','reels'].includes(m)) return;

  type = m;

  document.querySelectorAll('#modePill button').forEach(b=>{
    const on = b.dataset.mode === m;
    b.classList.toggle('on',on);
    b.style.background = on ? '#fff' : '#222';
    b.style.color = on ? '#000' : '#fff';
  });

  const title = document.getElementById('homeTitle');

  if(title){
    title.innerText =
      m === 'story' ? 'New story' :
      m === 'reels' ? 'New reel' : 'New post';
  }

  const prev = document.getElementById('galPreview');
  const row = document.getElementById('storyTopRow');
  const tools = document.querySelector('.pixoroTools');
  const side = document.getElementById('storySide');
  const bottom = document.getElementById('storyBottom');

  const upT = document.getElementById('uploadTitle');
  const shareBtn = document.getElementById('shareBtnPost');

  const pt = document.getElementById('pixoroStoryTop');
  const ps = document.getElementById('pixoroStorySide');
  const pb = document.getElementById('pixoroStoryBottom');

  const pe = document.getElementById('pageEdit');
  const ph = document.getElementById('pageHome');

  if(pe){
    pe.classList.toggle('storyMode',m === 'story');
    pe.classList.toggle('reelsMode',m === 'reels');
  }

  if(ph) ph.classList.toggle('reelsMode',m === 'reels');

  if(m === 'post'){
    cropRatio = ['4/5','1/1','free'].includes(cropRatio) ? cropRatio : '4/5';

    if(prev) prev.style.aspectRatio = cropRatio === 'free' ? 'auto' : cropRatio;

    const chip = document.getElementById('pvChipTxt');
    if(chip) chip.innerText = cropRatio + ' - Drag to adjust';

    if(row) row.style.display = 'none';
    if(tools) tools.style.display = 'flex';
    if(side) side.style.display = 'none';
    if(bottom) bottom.style.display = 'none';
    if(pt) pt.style.display = 'none';
    if(ps) ps.style.display = 'none';
    if(pb) pb.style.display = 'none';

    if(upT) upT.innerText = 'New post';
    if(shareBtn) shareBtn.innerText = 'Share';
  }

  if(m === 'story'){
    cropRatio = '9/16';

    if(prev) prev.style.aspectRatio = '9/16';

    const chip = document.getElementById('pvChipTxt');
    if(chip) chip.innerText = '9:16 - Drag to adjust';

    if(row) row.style.display = 'flex';
    if(tools) tools.style.display = 'none';
    if(side) side.style.display = 'flex';
    if(bottom) bottom.style.display = 'flex';
    if(pt) pt.style.display = 'flex';
    if(ps) ps.style.display = 'flex';
    if(pb) pb.style.display = 'flex';

    if(upT) upT.innerText = 'Your story';
    if(shareBtn) shareBtn.innerText = 'Your story';
  }

  if(m === 'reels'){
    cropRatio = '9/16';

    if(prev) prev.style.aspectRatio = '9/16';

    const chip = document.getElementById('pvChipTxt');
    if(chip) chip.innerText = '9:16 - Drag to adjust';

    if(row) row.style.display = 'none';
    if(tools) tools.style.display = 'none';
    if(side) side.style.display = 'none';
    if(bottom) bottom.style.display = 'none';
    if(pt) pt.style.display = 'none';
    if(ps) ps.style.display = 'none';
    if(pb) pb.style.display = 'none';

    if(upT) upT.innerText = 'New reel';
    if(shareBtn) shareBtn.innerText = 'Share reel';

    const et = document.getElementById('editTitle');
    if(et) et.innerText = 'New reel';
  }

  const ptBox = document.getElementById('postTools');
  if(ptBox) ptBox.style.display = m === 'post' && postFiles.length ? 'block' : 'none';

  const cb = document.getElementById('cropBar');
  if(cb) cb.style.display = m === 'post' && postFiles.length ? 'block' : 'none';

  const bb = document.getElementById('postBottomBar');
  if(bb) bb.style.display = m === 'post' && postFiles.length ? 'block' : 'none';
}

function goSelectNext(){
  if(!file && !postFiles.length){
    document.getElementById('fileMulti')?.click();
    return;
  }

  syncCap();

  showPage(type === 'post' ? 'pageUpload' : 'pageEdit');
}

function handleStoryNext(){
  if(!file) return;

  syncCap();

  if(type === 'story') shareStory('story');
  else showPage('pageUpload');
}

/* =========================
   SHEETS / FULL PAGES
========================= */

function openFull(id){
  const el = document.getElementById(id);
  if(!el) return;

  el.classList.add('on','show');
}

function closeFull(){
  document.querySelectorAll('.fullPage.on,.fullPage.show')
    .forEach(p=>p.classList.remove('on','show'));
}

function openSheet(id){
  document.getElementById(id)?.classList.add('show');

  const bg = document.getElementById('sheetBg2');
  if(bg) bg.style.display = 'block';
}

function closeSheet(id){
  document.getElementById(id)?.classList.remove('show');

  const bg = document.getElementById('sheetBg2');
  if(bg) bg.style.display = 'none';

  hideCropGrid();
}

function closeAllSheets(){
  document.querySelectorAll('.iSheet')
    .forEach(s=>s.classList.remove('show'));

  const bg = document.getElementById('sheetBg2');
  if(bg) bg.style.display = 'none';

  hideCropGrid();
}

function openRatioSheet(){
  openSheet('ratioSheet');
  showCropGrid();
}

function showCropGrid(){
  const el = document.getElementById('cropGrid');
  if(el) el.style.display = 'block';
}

function hideCropGrid(){
  const el = document.getElementById('cropGrid');
  if(el) el.style.display = 'none';
}

/* =========================
   VIDEO CONTROLS
========================= */

function setPlayUI(playing){
  const prev = document.getElementById('editPreview');

  if(prev){
    prev.classList.toggle('playing',playing);
    prev.classList.toggle('paused',!playing);
  }

  const btn = document.getElementById('centerPlay');
  if(btn) btn.style.display = 'grid';

  const icon = document.getElementById('centerPlayIcon');

  if(icon){
    icon.innerHTML = playing
      ? '<path d="M8 5v14M16 5v14"/>'
      : '<path d="M8 5l11 7-11 7V5z"/>';
  }
}

function onlyOnePlay(activeId){
  const ids = [
    'pvVid','editVid','upVidPost',
    'auVid','evVid','voVid','tfVid'
  ];

  ids.forEach(id=>{
    const v = document.getElementById(id);
    if(!v) return;

    if(id === activeId){
      v.play().catch(()=>{});
      if(id === 'editVid') setPlayUI(true);
    }else{
      v.pause();
    }
  });
}

function toggleSound(e){
  e?.stopPropagation();

  const v =
    document.getElementById('editVid') ||
    document.getElementById('pvVid') ||
    document.getElementById('evVid');

  const all = [
    'pvVid','editVid','upVidPost','evVid',
    'auVid','tfVid','voVid'
  ].map(id=>document.getElementById(id)).filter(Boolean);

  const muted = v ? !v.muted : true;

  all.forEach(x=>{
    x.muted = muted;
    if(!muted) x.volume = 1;
  });

  document.querySelectorAll('.soundBtn,.editSound')
    .forEach(b=>b.classList.toggle('on',!muted));

  const on = document.getElementById('soundOnIcon');
  const off = document.getElementById('soundOffIcon');

  if(on) on.style.display = muted ? 'none' : 'grid';
  if(off) off.style.display = muted ? 'grid' : 'none';

  const on2 = document.getElementById('soundOnIconEdit');
  const off2 = document.getElementById('soundOffIconEdit');

  if(on2) on2.style.display = muted ? 'none' : 'grid';
  if(off2) off2.style.display = muted ? 'grid' : 'none';

  const usb = document.getElementById('uploadSoundBtn');
  if(usb) usb.innerHTML = muted ? ICO.volOff : ICO.volOn;
}

function toggleUploadSound(e){
  toggleSound(e);
}

function togglePreviewPlay(e){
  e?.stopPropagation();
  togglePlay(e);
}

function tapPreviewPlay(e){
  if(e?.target?.closest('.pixoroTools,.pixoroBottom,.top,.editSound,.ovText,.ovStick')) return;
  togglePlay(e);
}

function togglePlay(e){
  e?.stopPropagation();

  const v = document.getElementById('editVid');

  if(!v || !v.src) return;

  if(v.paused){
    v.play().catch(()=>{});
    setPlayUI(true);
  }else{
    v.pause();
    setPlayUI(false);
  }
}

function tapOvText(e){
  e?.stopPropagation();
  openFull('pageTextFull');
}

function tapSticker(e){
  e?.stopPropagation();
}

/* =========================
   DRAG / DELETE
========================= */

function makeDragDelete(el){
  if(!el || el.dataset.dragInit) return;

  el.dataset.dragInit = '1';

  let sx = 0;
  let sy = 0;
  let drag = false;

  el.addEventListener('touchstart',e=>{
    const t = e.touches[0];
    sx = t.clientX;
    sy = t.clientY;
    drag = true;
    el.classList.add('dragging');
  },{passive:true});

  el.addEventListener('touchmove',e=>{
    if(!drag) return;

    const t = e.touches[0];

    el.style.transform =
      `translate(calc(-50% + ${t.clientX-sx}px),calc(-50% + ${t.clientY-sy}px))`;

    const bin = document.getElementById('dragDelete');

    if(bin){
      bin.classList.add('show');
      bin.classList.toggle('hot',t.clientY > window.innerHeight - 160);
    }

    e.preventDefault();
  },{passive:false});

  el.addEventListener('touchend',e=>{
    drag = false;
    el.classList.remove('dragging');

    const bin = document.getElementById('dragDelete');
    const t = e.changedTouches[0];
    const hot = t && t.clientY > window.innerHeight - 160;

    if(bin) bin.classList.remove('show','hot');

    if(hot){
      if(el.id === 'ovText'){
        text = '';
        el.innerText = '';
        el.style.display = 'none';
      }

      if(el.id === 'ovStick'){
        el.innerHTML = '';
        el.style.display = 'none';
        activeStickers = [];
      }
    }else{
      el.style.transform = 'translate(-50%,-50%)';
    }
  });
}

/* =========================
   FILTERS / ADJUSTMENTS
========================= */

function renderMedia(){
  const g = document.getElementById('mediaGridHome');

  if(g){
    g.innerHTML =
      '<div style="grid-column:1/-1;text-align:center;color:#888;padding:20px;font-size:13px">Photo Select Pannu</div>';
  }
}

function renderQuickBar(){}

function updatePreview(){
  applyAllFilters();
}

function buildFilter(){
  let base =
    `brightness(${curBright}%) contrast(${100+curFace/4}%) saturate(${curBody}%)`;

  if(curFilter && curFilter !== 'none') base += ' ' + curFilter;

  if(curFace > 15) base += ' blur(0.4px)';

  return base;
}

function applyFilter(){
  applyAllFilters();
}

function applyAllFilters(){
  const filter = buildFilter();

  ['pvImg','editImg','upImgPost'].forEach(id=>{
    const el = document.getElementById(id);
    if(el) el.style.filter = filter;
  });

  const stage = document.getElementById('pvStage');
  if(stage) stage.style.background = bgColor;
}

function setFilter(f){
  curFilter = f === 'none' ? 'none' : f;
  applyAllFilters();
  renderFilterThumbs();
  renderFilterThumbs2();
}

function setCrop(r,btn){
  cropRatio = r;

  document.querySelectorAll('.cropBtn')
    .forEach(b=>b.classList.remove('sel'));

  if(btn) btn.classList.add('sel');

  const prev = document.getElementById('galPreview');

  if(prev){
    prev.style.aspectRatio = r === 'free' ? 'auto' : r;
    prev.style.height = r === 'free' ? '56dvh' : 'auto';
  }

  const chip = document.getElementById('pvChipTxt');

  if(chip){
    chip.innerText =
      r === 'free' ? 'Free - Drag to adjust' : r + ' - Drag to adjust';
  }

  applyCrop();
}

function applyCrop(){
  const z = Number(document.getElementById('zoomRange')?.value || 100);
  const p = Number(document.getElementById('panRange')?.value || 0);

  zoom = z / 100;
  panX = p;

  const zv = document.getElementById('zoomVal');
  if(zv) zv.innerText = z + '%';

  ['pvImg','editImg'].forEach(id=>{
    const el = document.getElementById(id);

    if(el){
      el.style.transform =
        `scale(${zoom}) translateX(${p/5}px)`;
    }
  });
}

function renderFilterThumbs(){
  const box = document.getElementById('filterThumbs');

  if(!box || !url) return;

  box.innerHTML = FILTERS.map((item,i)=>`
    <div class="fThumb ${item.f === curFilter ? 'sel' : ''}"
      onclick="pickFilter(${i},this)">
      <img src="${url}" style="filter:${item.f}">
      <span>${item.name}</span>
    </div>
  `).join('');
}

function renderFilterThumbs2(){
  const box = document.getElementById('filterThumbs2');

  if(!box || !url) return;

  box.innerHTML = FILTERS.map((item,i)=>`
    <div class="fThumb ${item.f === curFilter ? 'sel' : ''}"
      onclick="pickFilter(${i},this)">
      <img src="${url}" style="filter:${item.f}">
      <span>${item.name}</span>
    </div>
  `).join('');
}

function openFilterSheet(){
  openSheet('filterSheet');
  renderFilterThumbs2();
}

function pickFilter(i,el){
  if(!FILTERS[i]) return;

  curFilter = FILTERS[i].f;

  document.querySelectorAll('.fThumb')
    .forEach(b=>b.classList.remove('sel'));

  if(el) el.classList.add('sel');

  document.querySelectorAll('.fBtn')
    .forEach(b=>b.classList.remove('sel'));

  applyAllFilters();
}

const ADJS = [
  {name:'Brightness',icon:ICO.sun,mode:'bright'},
  {name:'Contrast',icon:ICO.contrast,mode:'contrast'},
  {name:'Saturation',icon:ICO.drop,mode:'body'},
  {name:'Warmth',icon:ICO.thermo,mode:'warm'},
  {name:'Vignette',icon:ICO.circle,mode:'face'}
];

function openEditSheet(){
  openSheet('editSheet');

  const box = document.getElementById('adjRow');
  if(!box) return;

  box.innerHTML = ADJS.map(a=>`
    <div class="adjCirc ${a.mode === curAdjMode ? 'sel' : ''}"
      onclick="pickAdj('${a.mode}','${a.name}',this)">
      <div class="c">${a.icon}</div>
      <span>${a.name}</span>
    </div>
  `).join('');
}

function pickAdj(m,name,el){
  curAdjMode = m;

  document.querySelectorAll('.adjCirc')
    .forEach(b=>b.classList.remove('sel'));

  if(el) el.classList.add('sel');

  const n = document.getElementById('adjName2');
  if(n) n.innerText = name;

  const r = document.getElementById('adjRange2');

  if(r){
    r.value =
      m === 'bright' ? curBright :
      m === 'body' ? curBody :
      m === 'contrast' ? adj.contrast :
      100;

    const v = document.getElementById('adjVal2');
    if(v) v.innerText = r.value + '%';
  }
}

function applyAdjust2(v){
  v = Number(v);

  const el = document.getElementById('adjVal2');
  if(el) el.innerText = v + '%';

  if(curAdjMode === 'bright') curBright = v;
  if(curAdjMode === 'body') curBody = v;
  if(curAdjMode === 'contrast') adj.contrast = v;

  if(curAdjMode === 'warm'){
    adj.warmth = v;
  }

  applyAllFilters();
}

function showAdjust(mode){
  curMode = mode;

  const panel = document.getElementById('adjustPanel');
  if(panel) panel.style.display = 'block';

  const name = document.getElementById('adjustName');
  const range = document.getElementById('adjustRange');
  const bg = document.getElementById('bgColors');
  const val = document.getElementById('adjustVal');

  if(bg) bg.style.display = mode === 'bg' ? 'flex' : 'none';
  if(range) range.style.display = mode === 'bg' ? 'none' : 'block';

  if(mode === 'bright'){
    name.innerText = 'Brightness';
    range.min = 50;
    range.max = 180;
    range.value = curBright;
    val.innerText = curBright + '%';
  }

  if(mode === 'face'){
    name.innerText = 'Face Smooth';
    range.min = 0;
    range.max = 100;
    range.value = curFace;
    val.innerText = curFace + '%';
  }

  if(mode === 'body'){
    name.innerText = 'Body Tone';
    range.min = 50;
    range.max = 180;
    range.value = curBody;
    val.innerText = curBody + '%';
  }

  if(mode === 'bg'){
    name.innerText = 'Background Color';
  }
}

function applyAdjust(v){
  v = Number(v);

  const el = document.getElementById('adjustVal');
  if(el) el.innerText = v + '%';

  if(curMode === 'bright') curBright = v;
  if(curMode === 'face') curFace = v;
  if(curMode === 'body') curBody = v;

  applyAllFilters();
}

function setBg(c){
  bgColor = c;
  applyAllFilters();
}

/* =========================
   FILE SELECTION
========================= */

function handleFiles(files){
  if(!files || !files.length) return;

  const selected = Array.from(files).filter(f=>
    f.type.startsWith('image/') || f.type.startsWith('video/')
  );

  if(!selected.length){
    toast('Supported image or video select pannunga');
    return;
  }

  postFiles = selected;
  postIdx = 0;

  showPostPhoto(0);
  renderPostThumbs();

  if(type === 'reels'){
    const pt = document.getElementById('postTools');
    const cb = document.getElementById('cropBar');
    const bb = document.getElementById('postBottomBar');

    if(pt) pt.style.display = 'none';
    if(cb) cb.style.display = 'none';
    if(bb) bb.style.display = 'none';

    const et = document.getElementById('editTitle');
    if(et) et.innerText = 'New reel';

    document.getElementById('pageEdit')?.classList.add('reelsMode');

    showPage('pageEdit');
  }

  const input = document.getElementById('fileMulti');
  if(input) input.value = '';
}

function renderPostThumbs(){
  const box = document.getElementById('postThumbs');
  if(!box) return;

  box.innerHTML = postFiles.map((f,i)=>{
    const u = URL.createObjectURL(f);
    const isVid = f.type.startsWith('video/');

    return isVid
      ? `<video src="${u}" class="thumb ${i === postIdx ? 'sel' : ''}" onclick="showPostPhoto(${i})" muted playsinline></video>`
      : `<img src="${u}" class="thumb ${i === postIdx ? 'sel' : ''}" onclick="showPostPhoto(${i})">`;
  }).join('') +
  `<div class="addMore" onclick="document.getElementById('fileMulti').click()">+</div>`;
}

function showPostPhoto(i){
  if(!postFiles[i]) return;

  postIdx = i;
  file = postFiles[i];

  kind = file.type.startsWith('video/') ? 'video' : 'image';

  if(url && url.startsWith('blob:')){
    URL.revokeObjectURL(url);
  }

  url = URL.createObjectURL(file);

  const img = document.getElementById('pvImg');
  const vid = document.getElementById('pvVid');
  const empty = document.getElementById('pvEmpty');

  if(kind === 'video'){
    if(img) img.style.display = 'none';

    if(vid){
      vid.style.display = 'block';
      vid.src = url;
      vid.muted = true;
    }
  }else{
    if(vid){
      vid.pause();
      vid.style.display = 'none';
    }

    if(img){
      img.style.display = 'block';
      img.src = url;
    }
  }

  if(empty) empty.style.display = 'none';

  const top = document.getElementById('pvTop');
  if(top) top.style.display = 'flex';

  const eImg = document.getElementById('editImg');

  if(eImg){
    if(kind === 'image'){
      eImg.style.display = 'block';
      eImg.src = url;
    }else{
      eImg.style.display = 'none';
    }
  }

  const eVid = document.getElementById('editVid');

  if(eVid){
    if(kind === 'video'){
      eVid.style.display = 'block';
      eVid.src = url;
      eVid.loop = true;
      eVid.playsInline = true;
    }else{
      eVid.pause();
      eVid.style.display = 'none';
    }

    eVid.onplay = ()=>setPlayUI(true);
    eVid.onpause = ()=>setPlayUI(false);
  }

  const up = document.getElementById('upImgPost');

  if(up && kind === 'image') up.src = url;

  const uv = document.getElementById('upVidPost');

  if(uv && kind === 'video') uv.src = url;

  const usb = document.getElementById('uploadSoundBtn');

  if(usb){
    usb.style.display = kind === 'video' ? 'grid' : 'none';
    usb.innerHTML = ICO.volOff;
  }

  const isPost = type === 'post';

  const tools = document.getElementById('postTools');
  if(tools) tools.style.display = isPost ? 'block' : 'none';

  const cb = document.getElementById('cropBar');
  if(cb) cb.style.display = isPost ? 'block' : 'none';

  const bb = document.getElementById('postBottomBar');
  if(bb) bb.style.display = isPost ? 'block' : 'none';

  const bt = document.getElementById('barThumb');
  if(bt) bt.src = url;

  if(kind === 'video'){
    onlyOnePlay(type === 'reels' ? 'editVid' : 'pvVid');
    setPlayUI(true);
  }else{
    setPlayUI(false);
    const cp = document.getElementById('centerPlay');
    if(cp) cp.style.display = 'none';
  }

  applyAllFilters();
  renderFilterThumbs();
  renderFilterThumbs2();
  applyCrop();
}

/* =========================
   POST FILTER
========================= */

function setPostFilter(f,btn){
  curFilter = f;

  document.querySelectorAll('.fBtn')
    .forEach(b=>b.classList.remove('sel'));

  if(btn) btn.classList.add('sel');

  applyAllFilters();
  renderFilterThumbs();
  renderFilterThumbs2();
}

/* =========================
   TEXT EDITOR
========================= */

function confirmTextFull(){
  text = document.getElementById('tfInput')?.value || '';

  const o = document.getElementById('ovText');

  if(o){
    o.innerText = text;
    o.style.display = text ? 'block' : 'none';
    o.style.transform = 'translate(-50%,-50%)';
    o.style.color = tfColor;
    o.style.fontFamily = fontF;
  }

  closeFull();
  makeDragDelete(o);
}

function removeTextFull(){
  text = '';

  const o = document.getElementById('ovText');
  if(o) o.style.display = 'none';

  closeFull();
}

function removeText(){
  activeStickers = [];

  const o = document.getElementById('ovStick');

  if(o){
    o.innerHTML = '';
    o.style.display = 'none';
  }
}

function setTFFont(f,b){
  fontF = f;

  const i = document.getElementById('tfInput');
  if(i) i.style.fontFamily = f;
}

function setTFSize(v){
  const i = document.getElementById('tfInput');
  if(i) i.style.fontSize = v + 'px';

  const s = document.getElementById('tfSizeVal');
  if(s) s.innerText = v + 'px';
}

function setTFAlign(a,b){
  const i = document.getElementById('tfInput');
  if(i) i.style.textAlign = a;
}

function toggleTFBold(b){
  const i = document.getElementById('tfInput');
  if(i) i.style.fontWeight = i.style.fontWeight === 'bold' ? 'normal' : 'bold';
}

function toggleTFItalic(b){
  const i = document.getElementById('tfInput');
  if(i) i.style.fontStyle = i.style.fontStyle === 'italic' ? 'normal' : 'italic';
}

function toggleTFBg(b){
  const i = document.getElementById('tfInput');
  if(i) i.style.background = i.style.background ? '' : 'rgba(0,0,0,.6)';
}

function setTFOpacity(v){
  const i = document.getElementById('tfInput');
  if(i) i.style.opacity = Number(v)/100;
}

function setTFRotate(v){
  const i = document.getElementById('tfInput');
  if(i) i.style.transform = `rotate(${Number(v)}deg)`;
}

function setTFEffect(e,b){}

function setTFColor(c,b){
  tfColor = c;

  const i = document.getElementById('tfInput');
  if(i) i.style.color = c;
}

function startVoice(b){
  toast('Voice input is not configured');
}

function stopVoice(){}

/* =========================
   STICKERS
========================= */

function searchRealSticker(v){
  // External sticker search needs a configured sticker provider.
  console.log('Sticker search:',v);
}

function addRealSticker(t){
  pickSticker(t);
}

function pickSticker(t){
  const el = document.getElementById('ovStick');
  if(!el) return;

  el.innerHTML =
    `<div class="stSvg">${STICK_SVG[t] || STICK_SVG.smile}</div>`;

  el.style.display = 'block';
  el.style.transform = 'translate(-50%,-50%)';

  activeStickers = [t];

  makeDragDelete(el);
  closeFull();
}

/* =========================
   VIDEO / CAPTION / LOCATION
========================= */

function seekVideo(v){
  const video = document.getElementById('editVid');

  if(video && Number.isFinite(video.duration)){
    video.currentTime = video.duration * Number(v)/100;
  }
}

function promptLoc(){
  const el = document.getElementById('locInput');
  if(el){
    el.focus();
    el.select();
  }
}

function clearLoc(e){
  e?.stopPropagation();

  loc = '';

  const a = document.getElementById('locVal');
  if(a) a.innerText = '';

  const b = document.getElementById('locInput');
  if(b) b.value = '';
}

function promptTag(){
  const el = document.getElementById('tagInput');

  if(el){
    el.focus();
    el.select();
  }
}

function clearTag(e){
  e?.stopPropagation();

  tag = '';

  const a = document.getElementById('tagVal');
  if(a) a.innerText = '';

  const b = document.getElementById('tagInput');
  if(b) b.value = '';
}

function toggleAud(){
  aud = aud === 'Everyone' ? 'Close Friends' : 'Everyone';

  const el = document.getElementById('audVal');
  if(el) el.innerText = aud;
}

function syncCap(){
  captionVal =
    document.getElementById('captionPost')?.value || '';

  loc =
    document.getElementById('locInput')?.value || '';

  tag =
    document.getElementById('tagInput')?.value || '';
}

/* =========================
   RESET / DRAFT
========================= */

function removeUploadPhoto(){
  if(url.startsWith('blob:')) URL.revokeObjectURL(url);

  file = null;
  url = '';
  postFiles = [];
  postIdx = 0;

  showPage('pageHome');
}

function closeCreateSheet(){
  document.getElementById('createSheet')?.classList.remove('on');
  document.getElementById('sheetBg')?.classList.remove('on');
}

function pickCreate(m){
  closeCreateSheet();
  setMode(m);
  document.getElementById('fileMulti')?.click();
}

function startOver(){
  document.getElementById('draftPopup')?.classList.remove('on');

  if(url.startsWith('blob:')) URL.revokeObjectURL(url);

  file = null;
  url = '';
  postFiles = [];
  postIdx = 0;

  showPage('pageHome');
}

function closeDraft(){
  document.getElementById('draftPopup')?.classList.remove('on');
}

function getStickersForSave(){
  return activeStickers;
}

function clearOwnStoryViewed(){}

/* =========================
   SUPABASE
========================= */

function getSupa(){
  if(typeof window.pixoroGetSupa === 'function'){
    try{
      const s = window.pixoroGetSupa();
      if(s && s.auth && s.from) return s;
    }catch(e){}
  }

  if(typeof window.getSupa === 'function'){
    try{
      const s = window.getSupa();
      if(s && s.auth && s.from) return s;
    }catch(e){}
  }

  if(window.supa?.auth && window.supa?.from){
    return window.supa;
  }

  return null;
}

function pixoroMeId(session){
  return session?.user?.id || '';
}

async function pixoroMeName2(session){
  const supa = getSupa();
  const uid = session?.user?.id || '';

  if(!supa || !uid) return 'user';

  try{
    const {data,error} = await supa
      .from('profiles')
      .select('username')
      .eq('id',uid)
      .maybeSingle();

    if(!error && data?.username) return data.username;
  }catch(e){
    console.error(e);
  }

  return localStorage.getItem('pixoro_username') ||
    session?.user?.email?.split('@')[0] ||
    'user';
}

/* =========================
   IMAGE PROCESSING
========================= */

async function drawStickerOnCanvas(ctx,W,H){}

function makeBlobFor(srcUrl,srcFile){
  return new Promise(resolve=>{
    const img = new Image();

    img.onload = ()=>{
      let W = 1080;
      let H = 1350;

      if(cropRatio === '1/1') H = 1080;

      if(cropRatio === '9/16' || type === 'reels' || type === 'story'){
        H = 1920;
      }

      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;

      const ctx = canvas.getContext('2d');

      if(!ctx){
        resolve(srcFile);
        return;
      }

      ctx.fillStyle = bgColor;
      ctx.fillRect(0,0,W,H);

      ctx.filter = buildFilter();

      const scale = Math.max(W/img.width,H/img.height) * zoom;

      const dw = img.width * scale;
      const dh = img.height * scale;

      ctx.drawImage(
        img,
        (W-dw)/2 + panX*2,
        (H-dh)/2 + panY*2,
        dw,
        dh
      );

      ctx.filter = 'none';

      if(text){
        ctx.font = '900 60px ' + fontF;
        ctx.textAlign = 'center';
        ctx.fillStyle = tfColor;
        ctx.fillText(text,W/2,H*0.35);
      }

      canvas.toBlob(blob=>{
        resolve(blob || srcFile);
      },'image/jpeg',0.82);
    };

    img.onerror = ()=>resolve(srcFile);
    img.src = srcUrl;
  });
}

async function makeCompressedBlob(){
  if(kind === 'video') return file;
  return makeBlobFor(url,file);
}

/* =========================
   UPLOAD HELPERS
========================= */

async function pixoroGetSession(){
  const supa = getSupa();

  if(!supa) throw new Error('Supabase connection failed');

  const {data,error} = await supa.auth.getSession();

  if(error) throw error;

  if(!data?.session){
    location.href = './login.html';
    return null;
  }

  return {
    supa,
    session:data.session,
    uid:data.session.user.id,
    username:await pixoroMeName2(data.session)
  };
}

async function pixoroUploadMedia(supa,folder,uid,f,isDraft){
  const isVid = f.type.startsWith('video/');
  let blob = f;

  if(!isVid){
    const tempUrl = URL.createObjectURL(f);

    try{
      blob = await makeBlobFor(tempUrl,f);
    }finally{
      URL.revokeObjectURL(tempUrl);
    }
  }

  const ext = isVid
    ? (f.name.split('.').pop() || 'mp4')
    : 'jpg';

  const path =
    uid + '/' +
    Date.now() + '-' +
    Math.random().toString(36).slice(2,9) +
    (isDraft ? '-draft' : '') +
    '.' + ext;

  const {error} = await supa.storage
    .from(folder)
    .upload(path,blob,{
      contentType:isVid ? f.type : 'image/jpeg',
      upsert:false
    });

  if(error) throw error;

  const {data} = supa.storage
    .from(folder)
    .getPublicUrl(path);

  if(!data?.publicUrl){
    throw new Error('Could not create media URL');
  }

  return {
    url:data.publicUrl,
    type:isVid ? 'video' : 'image'
  };
}

/* =========================
   DATABASE SAVE
========================= */

async function saveToServer(isDraft){
  const auth = await pixoroGetSession();

  if(!auth) return false;

  const {supa,uid,username} = auth;

  syncCap();

  const filesToUpload = postFiles.length
    ? postFiles
    : (file ? [file] : []);

  if(!filesToUpload.length){
    throw new Error('Select a photo or video first');
  }

  const folder =
    type === 'story' ? 'stories' :
    type === 'reels' ? 'reels' : 'posts';

  const uploaded = [];

  for(const f of filesToUpload){
    uploaded.push(
      await pixoroUploadMedia(supa,folder,uid,f,isDraft)
    );
  }

  for(const media of uploaded){

    if(isDraft){
      const {error} = await supa.from('drafts').insert({
        user_id:uid,
        media_url:media.url,
        media_type:type,
        caption:captionVal || ''
      });

      if(error) throw error;
      continue;
    }

    if(type === 'story'){
      const expires = new Date(
        Date.now() + 86400000
      ).toISOString();

      const {error} = await supa.from('stories').insert({
        user_id:uid,
        username,
        media_url:media.url,
        image_url:media.type === 'image' ? media.url : null,
        media_type:media.type,
        caption:captionVal || '',
        expires_at:expires
      });

      if(error) throw error;
      continue;
    }

    const payload = {
      user_id:uid,
      username,
      media_url:media.url,
      image_url:media.type === 'image' ? media.url : null,
      video_url:media.type === 'video' ? media.url : null,
      media_type:type === 'reels' ? 'reel' : media.type,
      caption:captionVal || '',
      location:loc || '',
      tagged_users:tag || '',
      song:song || '',
      privacy:aud
    };

    const {error} = await supa.from('posts').insert(payload);

    if(error) throw error;
  }

  return true;
}

/* =========================
   STORY UPLOAD
========================= */

async function shareStory(mode){
  if(!file && !postFiles.length) return;

  if(uploading) return;

  uploading = true;

  try{
    const ok = await saveToServer(false);

    if(ok){
      location.href = './index.html?v=1408';
    }

  }catch(error){
    console.error('STORY UPLOAD ERROR:',error);
    toast(error.message || 'Story upload failed');
  }finally{
    uploading = false;
  }
}

/* =========================
   POST / REEL UPLOAD
========================= */

async function sharePost(){
  if(uploading) return;

  if(!file && !postFiles.length){
    toast('Select media first');
    return;
  }

  uploading = true;

  const bar = document.getElementById('progressBar');
  const box = document.getElementById('progressBox');
  const txt = document.getElementById('progressText');

  if(box) box.style.display = 'block';
  if(txt) txt.style.display = 'block';

  let progress = 0;

  const timer = setInterval(()=>{
    progress = Math.min(progress+5,90);

    if(bar) bar.style.width = progress + '%';
    if(txt) txt.innerText = progress + '%';
  },250);

  try{
    const result = await saveToServer(false);

    if(!result) return;

    if(bar) bar.style.width = '100%';
    if(txt) txt.innerText = '100%';

    location.href = './index.html?v=1408';

  }catch(error){
    console.error('PIXORO UPLOAD ERROR:',error);
    toast(error.message || 'Upload failed');
  }finally{
    clearInterval(timer);
    uploading = false;
  }
}

async function saveDraftAndBack(){
  if(uploading) return;

  uploading = true;

  try{
    await saveToServer(true);
    toast('Draft saved');
  }catch(error){
    console.error('DRAFT ERROR:',error);
    toast(error.message || 'Draft save failed');
  }finally{
    uploading = false;
    showPage('pageHome');
  }
}

/* =========================
   VIDEO EDIT PAGE
========================= */

function openInnerEdit(){
  const evImg = document.getElementById('evImg');

  if(evImg && url && kind === 'image'){
    evImg.style.display = 'block';
    evImg.src = url;
  }

  const evVid = document.getElementById('evVid');

  if(evVid && url && kind === 'video'){
    evVid.style.display = 'block';
    evVid.src = url;
    evVid.loop = true;
    evVid.playsInline = true;

    evVid.onplay = ()=>setPlayUI(true);
    evVid.onpause = ()=>setPlayUI(false);

    evVid.play().catch(()=>{});
  }

  const th = document.getElementById('trimThumb');
  if(th && url) th.src = url;

  openFull('pageEditVideoFull');

  setTimeout(()=>{
    if(typeof initTrimDrag === 'function') initTrimDrag();
    if(typeof updateTrimUI === 'function') updateTrimUI();

    if(
      evVid &&
      evVid.duration &&
      typeof onTrimReady === 'function'
    ){
      onTrimReady(evVid.duration);
    }
  },80);
}

/* =========================
   INIT
========================= */

function cleanCreatePage(){
  const pv = document.getElementById('pvEmpty');

  if(pv){
    pv.onclick = ()=>{
      document.getElementById('fileMulti')?.click();
    };
  }
}

document.addEventListener('DOMContentLoaded',()=>{

  document.getElementById('fileMulti')
    ?.addEventListener('change',e=>handleFiles(e.target.files));

  document.getElementById('file')
    ?.addEventListener('change',e=>handleFiles(e.target.files));

  document.getElementById('fileImage')
    ?.addEventListener('change',e=>handleFiles(e.target.files));

  document.getElementById('captionPost')
    ?.addEventListener('input',syncCap);

  document.getElementById('locInput')
    ?.addEventListener('input',e=>loc=e.target.value);

  document.getElementById('tagInput')
    ?.addEventListener('input',e=>tag=e.target.value);

  document.getElementById('adjustRange')
    ?.addEventListener('input',e=>applyAdjust(e.target.value));

  document.getElementById('zoomRange')
    ?.addEventListener('input',applyCrop);

  document.getElementById('panRange')
    ?.addEventListener('input',applyCrop);

  document.getElementById('adjRange2')
    ?.addEventListener('input',e=>applyAdjust2(e.target.value));

  document.getElementById('pvEmpty')
    ?.addEventListener('click',()=>document.getElementById('fileMulti')?.click());

  makeDragDelete(document.getElementById('ovText'));
  makeDragDelete(document.getElementById('ovStick'));

  _pushHist();

  showPage('pageHome');
  renderMedia();
  setMode('post');
  cleanCreatePage();

});

console.log('PIXORO CREATE JS v1408 LOADED');
