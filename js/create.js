let type='post', kind='image', file=null, url='', zoom=1, panX=0, panY=0;
let text='', fontF='cursive', tfColor='#fff', song='', loc='', tag='', aud='Everyone', captionVal='';
let uploading=false, activeStickers=[], stickerImgUrl='';
let adj={brightness:100,contrast:100,saturate:100};
let postFiles=[], postIdx=0, curFilter='none', curBright=100, curFace=0, curBody=100, bgColor='#000', curMode='bright', cropRatio='4/5';

const ICO={
  volOff:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
  volOn:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  sun:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  contrast:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z"/></svg>',
  drop:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2.7l5.7 5.7a8 8 0 1 1-11.4 0z"/></svg>',
  thermo:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M14 4a2 2 0 1 0-4 0v9.3a4.5 4.5 0 1 0 4 0z"/><circle cx="12" cy="18" r="1.5"/></svg>',
  circle:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg>'
};
const STICK_SVG={
  heart:'<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z"/></svg>',
  star:'<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z"/></svg>',
  fire:'<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><path d="M12 2c1 3-2 5-2 8a4 4 0 0 0 8 0c0-1-.5-2-1-3 2 1 3 3 3 5a8 8 0 1 1-16 0c0-5 5-7 8-10z"/></svg>',
  smile:'<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M8 10h.01M16 10h.01M8 14c1 1.5 2 2 4 2s3-.5 4-2"/></svg>',
  crown:'<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><path d="M3 18h18M4 18l-1-9 5 4 4-7 4 7 5-4-1 9z"/></svg>',
  laugh:'<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M8 10h.01M16 10h.01M8 14c1 1.5 2 2 4 2s3-.5 4-2"/></svg>',
  love:'<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/></svg>',
  party:'<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><path d="M5 21L3 3l18 2-3 7-7 3zM5 21l5-8M15 12l2-5"/></svg>',
  hundred:'<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M7 16l3-6 2 4 2-2 3 4"/></svg>',
  cool:'<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><rect x="5" y="9" width="14" height="5" rx="2"/><path d="M8 17c1 1 2.5 1.5 4 1.5S15 18 16 17"/></svg>',
  cry:'<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01M8 17c1-1.5 2.5-2 4-2s3 .5 4 2M12 3c-1 2-2 3-2 4"/></svg>',
  angry:'<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M7 9l3 2M17 9l-3 2M8 17c1-1 2.5-1.5 4-1.5S15 16 16 17"/></svg>',
  kiss:'<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M9 15c2 1.5 4 1.5 6 0M12 10c-1 1-1 2 0 3 1-1 1-2 0-3z"/></svg>'
};
const FILTERS=[
  {name:'Normal', f:'none'},
  {name:'Paris', f:'brightness(1.1) saturate(1.2) contrast(1.05)'},
  {name:'Los Angeles', f:'sepia(.3) brightness(1.05) contrast(1.1)'},
  {name:'Vivid', f:'brightness(1.15) saturate(1.5) contrast(1.1)'},
  {name:'Warm', f:'sepia(.5) contrast(1.1) brightness(1.05)'},
  {name:'Cool', f:'hue-rotate(15deg) saturate(1.2) brightness(1.05)'},
  {name:'B&W', f:'grayscale(1) contrast(1.2)'},
  {name:'Vintage', f:'sepia(.8) contrast(.9) brightness(.95)'},
];
function toast(m){ return; }
function showPage(id){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('on'));
  document.getElementById(id)?.classList.add('on');
  window.scrollTo(0,0);
  let pill=document.querySelector('.modeWrap');
  if(pill)pill.style.display=(id==='pageHome')?'block':'none';
  let pe=document.getElementById('pageEdit');
  if(pe&&id==='pageEdit'){ pe.classList.toggle('storyMode',type==='story'); pe.classList.toggle('reelsMode',type==='reels'); }
  let ph=document.getElementById('pageHome');
  if(ph)ph.classList.toggle('reelsMode',type==='reels');
}
function goBack(){let o=document.querySelector('.fullPage.on,.fullPage.show');if(o){o.classList.remove('on','show');return;}if(document.getElementById('pageEdit')?.classList.contains('on')){showPage('pageHome');return;}if(document.getElementById('pageUpload')?.classList.contains('on')){showPage(type==='post'?'pageHome':'pageEdit');return;}history.back();}
function _pushHist(){try{history.pushState(null,'');}catch(e){}}
function setMode(m){
  type=m;
  document.querySelectorAll('#modePill button').forEach(b=>{let on=b.dataset.mode===m;b.classList.toggle('on',on);b.style.background=on?'#fff':'#222';b.style.color=on?'#000':'#fff';});
  let t=document.getElementById('homeTitle');if(t)t.innerText=m==='story'?'New story':m==='reels'?'New reel':'New post';
  let prev=document.getElementById('galPreview');let row=document.getElementById('storyTopRow');let tools=document.querySelector('.pixoroTools');let side=document.getElementById('storySide');let bottom=document.getElementById('storyBottom');let upT=document.getElementById('uploadTitle');let shareBtn=document.getElementById('shareBtnPost');let pt=document.getElementById('pixoroStoryTop');let ps=document.getElementById('pixoroStorySide');let pb=document.getElementById('pixoroStoryBottom');let pe=document.getElementById('pageEdit');let ph=document.getElementById('pageHome');
  if(pe){pe.classList.toggle('storyMode',m==='story'); pe.classList.toggle('reelsMode',m==='reels');}
  if(ph)ph.classList.toggle('reelsMode',m==='reels');
  if(m==='post'){
    if(cropRatio!=='4/5' && cropRatio!=='1/1' && cropRatio!=='free') cropRatio='4/5';
    if(prev)prev.style.aspectRatio=cropRatio==='free'?'auto':cropRatio;
    let chip=document.getElementById('pvChipTxt'); if(chip)chip.innerText=cropRatio+' - Drag to adjust';
    if(row)row.style.display='none'; if(tools)tools.style.display='flex'; if(side)side.style.display='none'; if(bottom)bottom.style.display='none'; if(pt)pt.style.display='none'; if(ps)ps.style.display='none'; if(pb)pb.style.display='none'; if(upT)upT.innerText='New post'; if(shareBtn)shareBtn.innerText='Share';
  }
  if(m==='story'){
    cropRatio='9/16';
    if(prev)prev.style.aspectRatio='9/16';
    let chip=document.getElementById('pvChipTxt'); if(chip)chip.innerText='9:16 - Drag to adjust';
    if(row)row.style.display='flex'; if(tools)tools.style.display='none'; if(side)side.style.display='flex'; if(bottom)bottom.style.display='flex'; if(pt)pt.style.display='flex'; if(ps)ps.style.display='flex'; if(pb)pb.style.display='flex'; if(upT)upT.innerText='Your story'; if(shareBtn)shareBtn.innerText='Your story';
  }
  if(m==='reels'){
    cropRatio='9/16';
    if(prev)prev.style.aspectRatio='9/16';
    let chip=document.getElementById('pvChipTxt'); if(chip)chip.innerText='9:16 - Drag to adjust';
    if(row)row.style.display='none'; if(tools)tools.style.display='none'; if(side)side.style.display='none'; if(bottom)bottom.style.display='none'; if(pt)pt.style.display='none'; if(ps)ps.style.display='none'; if(pb)pb.style.display='none';
    if(upT)upT.innerText='New reel'; if(shareBtn)shareBtn.innerText='Share reel';
    let et=document.getElementById('editTitle'); if(et)et.innerText='New reel';
    setTimeout(()=>document.getElementById('fileMulti')?.click(),50);
  }
  let ptBox=document.getElementById('postTools'); if(ptBox) ptBox.style.display = (m==='post' && postFiles.length)?'block':'none';
  let cb=document.getElementById('cropBar'); if(cb) cb.style.display = (m==='post' && postFiles.length)?'block':'none';
  let bb=document.getElementById('postBottomBar'); if(bb) bb.style.display = (m==='post' && postFiles.length)?'block':'none';
}
function goSelectNext(){if(!file && !postFiles.length){document.getElementById('fileMulti')?.click();return;}syncCap();if(type==='post')showPage('pageUpload');else showPage('pageEdit');}
function handleStoryNext(){if(!file){return;}syncCap();if(type==='story')shareStory('story');else showPage('pageUpload');}
function openFull(id){let el=document.getElementById(id);if(!el)return;el.classList.add('on');el.classList.add('show');}
function closeFull(){document.querySelectorAll('.fullPage.on,.fullPage.show').forEach(p=>p.classList.remove('on','show'));}
function openSheet(id){document.getElementById(id)?.classList.add('show');let bg=document.getElementById('sheetBg2');if(bg)bg.style.display='block';}
function closeSheet(id){document.getElementById(id)?.classList.remove('show');let bg=document.getElementById('sheetBg2');if(bg)bg.style.display='none';hideCropGrid();}
function closeAllSheets(){document.querySelectorAll('.iSheet').forEach(s=>s.classList.remove('show'));let bg=document.getElementById('sheetBg2');if(bg)bg.style.display='none';hideCropGrid();}
function openRatioSheet(){openSheet('ratioSheet');showCropGrid();}
function showCropGrid(){let g=document.getElementById('cropGrid');if(g)g.style.display='block';}
function hideCropGrid(){let g=document.getElementById('cropGrid');if(g)g.style.display='none';}
function openInnerEdit(){
  let evImg=document.getElementById('evImg'); if(evImg&&url&&kind==='image'){evImg.style.display='block';evImg.src=url;}
  let evVid=document.getElementById('evVid');
  if(evVid&&url&&kind==='video'){
    evVid.style.display='block'; evVid.src=url; evVid.loop=true; evVid.playsInline=true;
    evVid.onplay=()=>setPlayUI(true); evVid.onpause=()=>setPlayUI(false);
    evVid.play().catch(()=>{});
  }
  let th=document.getElementById('trimThumb'); if(th&&url)th.src=url;
  openFull('pageEditVideoFull');
  setTimeout(()=>{ if(typeof initTrimDrag==='function')initTrimDrag(); if(typeof updateTrimUI==='function')updateTrimUI(); if(evVid&&evVid.duration&&typeof onTrimReady==='function')onTrimReady(evVid.duration); },80);
}
function setPlayUI(playing){
  let prev=document.getElementById('editPreview');
  if(prev){prev.classList.toggle('playing',playing);prev.classList.toggle('paused',!playing);}
  let btn=document.getElementById('centerPlay'); if(btn)btn.style.display='grid';
  let icon=document.getElementById('centerPlayIcon'); if(icon)icon.innerHTML=playing?'<path d="M8 5v14M16 5v14"/>':'<path d="M8 5l11 7-11 7V5z"/>';
}
function onlyOnePlay(activeId){
  ['pvVid','editVid','upVidPost','auVid','evVid','voVid','tfVid'].forEach(id=>{
    let v=document.getElementById(id); if(!v)return;
    if(id===activeId){ v.play().catch(()=>{}); if(id==='editVid')setPlayUI(true); }
    else{ try{v.pause();}catch(e){} }
  });
}
function toggleSound(e){
  e?.stopPropagation();
  let v=document.getElementById('editVid')||document.getElementById('pvVid')||document.getElementById('evVid');
  let all=['pvVid','editVid','upVidPost','evVid','auVid','tfVid','voVid'].map(id=>document.getElementById(id)).filter(Boolean);
  let newMuted=v?!v.muted:true;
  all.forEach(x=>{ x.muted=newMuted; if(!newMuted)x.volume=1; });
  document.querySelectorAll('.soundBtn,.editSound').forEach(b=>b.classList.toggle('on',!newMuted));
  let on=document.getElementById('soundOnIcon'), off=document.getElementById('soundOffIcon');
  if(on)on.style.display=newMuted?'none':'grid'; if(off)off.style.display=newMuted?'grid':'none';
  let on2=document.getElementById('soundOnIconEdit'), off2=document.getElementById('soundOffIconEdit');
  if(on2)on2.style.display=newMuted?'none':'grid'; if(off2)off2.style.display=newMuted?'grid':'none';
  let usb=document.getElementById('uploadSoundBtn'); if(usb)usb.innerHTML=newMuted?ICO.volOff:ICO.volOn;
  if(!newMuted&&v&&v.paused)v.play().catch(()=>{});
}
function toggleUploadSound(e){toggleSound(e);}
function togglePreviewPlay(e){e?.stopPropagation();togglePlay(e);}
function tapPreviewPlay(e){ if(e?.target?.closest('.pixoroTools,.pixoroBottom,.top,.editSound,.ovText,.ovStick'))return; togglePlay(e); }
function togglePlay(e){
  e?.stopPropagation();
  let v=document.getElementById('editVid'); if(!v||!v.src)return;
  if(v.paused){ v.play().catch(()=>{}); setPlayUI(true); }
  else{ v.pause(); setPlayUI(false); }
}
function tapOvText(e){e?.stopPropagation();openFull('pageTextFull');}
function tapSticker(e){e?.stopPropagation();}
function makeDragDelete(el){
  if(!el||el.dataset.dragInit)return; el.dataset.dragInit='1';
  let sx=0,sy=0,drag=false;
  el.addEventListener('touchstart',e=>{let t=e.touches[0];sx=t.clientX;sy=t.clientY;drag=true;el.classList.add('dragging');},{passive:true});
  el.addEventListener('touchmove',e=>{
    if(!drag)return; let t=e.touches[0];
    el.style.transform=`translate(calc(-50% + ${t.clientX-sx}px), calc(-50% + ${t.clientY-sy}px))`;
    let bin=document.getElementById('dragDelete');
    if(bin){bin.classList.add('show');bin.classList.toggle('hot',t.clientY>window.innerHeight-160);}
    e.preventDefault();
  },{passive:false});
  el.addEventListener('touchend',e=>{
    drag=false; el.classList.remove('dragging');
    let bin=document.getElementById('dragDelete'); let t=e.changedTouches[0];
    let hot=t&&t.clientY>window.innerHeight-160;
    if(bin)bin.classList.remove('show','hot');
    if(hot){
      if(el.id==='ovText'){text='';el.innerText='';el.style.display='none';let i=document.getElementById('tfInput');if(i)i.value='';}
      if(el.id==='ovStick'){el.innerHTML='';el.style.display='none';activeStickers=[];}
    }else{el.style.transform='translate(-50%,-50%)';}
  });
}
function renderMedia(){let g=document.getElementById('mediaGridHome');if(g)g.innerHTML='<div style="grid-column:1/-1;text-align:center;color:#888;padding:20px;font-size:13px">Photo Select Pannu da</div>';}
function renderQuickBar(){}
function updatePreview(){applyAllFilters();}
function buildFilter(){
  let base=`brightness(${curBright}%) contrast(${100+curFace/4}%) saturate(${curBody}%)`;
  if(curFilter && curFilter!=='none') base+=' '+curFilter;
  if(curFace>15) base+=' blur(0.4px)';
  return base;
}
function applyFilter(){applyAllFilters();}
function applyAllFilters(){
  let f=buildFilter();
  ['pvImg','editImg','upImgPost'].forEach(id=>{let el=document.getElementById(id);if(el)el.style.filter=f;});
  let st=document.getElementById('pvStage'); if(st)st.style.background=bgColor;
}
function setFilter(f){curFilter=f==='none'?'none':f;applyAllFilters();renderFilterThumbs();renderFilterThumbs2();}
function setCrop(r,btn){
  cropRatio=r;
  document.querySelectorAll('.cropBtn').forEach(b=>b.classList.remove('sel'));
  if(btn)btn.classList.add('sel');
  let prev=document.getElementById('galPreview');
  if(prev){prev.style.aspectRatio=r==='free'?'auto':r; prev.style.height=r==='free'?'56dvh':'auto';}
  let chip=document.getElementById('pvChipTxt'); if(chip)chip.innerText=r==='free'?'Free - Drag to adjust':r+' - Drag to adjust';
  applyCrop();
}
function applyCrop(){
  let z=+document.getElementById('zoomRange')?.value||100;
  let p=+document.getElementById('panRange')?.value||0;
  zoom=z/100; panX=p;
  let zv=document.getElementById('zoomVal'); if(zv)zv.innerText=z+'%';
  ['pvImg','editImg'].forEach(id=>{let el=document.getElementById(id);if(el)el.style.transform=`scale(${zoom}) translateX(${p/5}px)`;});
}
function renderFilterThumbs(){
  let box=document.getElementById('filterThumbs'); if(!box||!url)return;
  box.innerHTML=FILTERS.map((item,i)=>`<div class="fThumb ${item.f===curFilter?'sel':''}" onclick="pickFilter(${i},this)"><img src="${url}" style="filter:${item.f}"><span>${item.name}</span></div>`).join('');
}
function renderFilterThumbs2(){
  let box=document.getElementById('filterThumbs2'); if(!box||!url)return;
  box.innerHTML=FILTERS.map((item,i)=>`<div class="fThumb ${item.f===curFilter?'sel':''}" onclick="pickFilter(${i},this)"><img src="${url}" style="filter:${item.f}"><span>${item.name}</span></div>`).join('');
}
function openFilterSheet(){openSheet('filterSheet');renderFilterThumbs2();}
function pickFilter(i,el){
  curFilter=FILTERS[i].f;
  document.querySelectorAll('.fThumb').forEach(b=>b.classList.remove('sel'));
  if(el)el.classList.add('sel');
  document.querySelectorAll('.fBtn').forEach(b=>b.classList.remove('sel'));
  applyAllFilters();
}
const ADJS=[
  {name:'Brightness',icon:ICO.sun,mode:'bright'},
  {name:'Contrast',icon:ICO.contrast,mode:'contrast'},
  {name:'Saturation',icon:ICO.drop,mode:'body'},
  {name:'Warmth',icon:ICO.thermo,mode:'warm'},
  {name:'Vignette',icon:ICO.circle,mode:'face'},
];
let curAdjMode='bright';
function openEditSheet(){
  openSheet('editSheet');
  let box=document.getElementById('adjRow'); if(!box)return;
  box.innerHTML=ADJS.map(a=>`<div class="adjCirc ${a.mode===curAdjMode?'sel':''}" onclick="pickAdj('${a.mode}','${a.name}',this)"><div class="c">${a.icon}</div><span>${a.name}</span></div>`).join('');
}
function pickAdj(m,name,el){
  curAdjMode=m;
  document.querySelectorAll('.adjCirc').forEach(b=>b.classList.remove('sel')); if(el)el.classList.add('sel');
  let n=document.getElementById('adjName2'); if(n)n.innerText=name;
  let r=document.getElementById('adjRange2'); if(r){r.value=m==='bright'?curBright:m==='body'?curBody:100; let v=document.getElementById('adjVal2'); if(v)v.innerText=r.value+'%';}
}
function applyAdjust2(v){
  v=+v; let el=document.getElementById('adjVal2'); if(el)el.innerText=v+'%';
  if(curAdjMode==='bright')curBright=v;
  if(curAdjMode==='body')curBody=v;
  if(curAdjMode==='contrast')curFilter=`contrast(${v}%)`;
  applyAllFilters();
}
function handleFiles(files){
  if(!files||!files.length)return;
  Array.from(files).forEach(f=>postFiles.push(f));
  showPostPhoto(postFiles.length-1);
  if(type==='reels'){
    let pt=document.getElementById('postTools'); if(pt)pt.style.display='none';
    let cb=document.getElementById('cropBar'); if(cb)cb.style.display='none';
    let bb=document.getElementById('postBottomBar'); if(bb)bb.style.display='none';
    let et=document.getElementById('editTitle'); if(et)et.innerText='New reel';
    document.getElementById('pageEdit')?.classList.add('reelsMode');
    showPage('pageEdit');
  }
}
function renderPostThumbs(){
  let box=document.getElementById('postThumbs'); if(!box)return;
  box.innerHTML=postFiles.map((f,i)=>{
    let u=URL.createObjectURL(f);
    let isVid=f.type.startsWith('video');
    return isVid?`<video src="${u}" class="thumb ${i===postIdx?'sel':''}" onclick="showPostPhoto(${i})" muted playsinline></video>`
                :`<img src="${u}" class="thumb ${i===postIdx?'sel':''}" onclick="showPostPhoto(${i})">`;
  }).join('')+`<div class="addMore" onclick="document.getElementById('fileMulti').click()">+</div>`;
}
function showPostPhoto(i){
  postIdx=i; file=postFiles[i]; kind=file.type.startsWith('video')?'video':'image';
  if(url)URL.revokeObjectURL(url); url=URL.createObjectURL(file);
  let img=document.getElementById('pvImg'),vid=document.getElementById('pvVid'),empty=document.getElementById('pvEmpty');
  if(kind==='video'){if(img)img.style.display='none';if(vid){vid.style.display='block';vid.src=url;vid.muted=true;}}
  else{if(vid)vid.style.display='none';if(img){img.style.display='block';img.src=url;}}
  if(empty)empty.style.display='none';
  let top=document.getElementById('pvTop');if(top)top.style.display='flex';
  let eImg=document.getElementById('editImg');if(eImg){if(kind==='image'){eImg.style.display='block';eImg.src=url;}else eImg.style.display='none';}
  let eVid=document.getElementById('editVid');
  if(eVid){
    if(kind==='video'){eVid.style.display='block';eVid.src=url;eVid.loop=true;eVid.playsInline=true;}
    else eVid.style.display='none';
    eVid.onplay=()=>setPlayUI(true); eVid.onpause=()=>setPlayUI(false); eVid.onwaiting=()=>setPlayUI(false);
  }
  let up=document.getElementById('upImgPost');if(up&&kind==='image')up.src=url;
  let uv=document.getElementById('upVidPost');if(uv&&kind==='video'){uv.src=url;}
  let usb=document.getElementById('uploadSoundBtn'); if(usb){usb.style.display=kind==='video'?'grid':'none'; usb.innerHTML=ICO.volOff;}
  let isPost = type==='post';
  let tools=document.getElementById('postTools'); if(tools)tools.style.display=isPost?'block':'none';
  let cb=document.getElementById('cropBar'); if(cb)cb.style.display=isPost?'block':'none';
  let bb=document.getElementById('postBottomBar'); if(bb)bb.style.display=isPost?'block':'none';
  let bt=document.getElementById('barThumb'); if(bt&&url)bt.src=url;
  if(kind==='video'){ onlyOnePlay(type==='reels'?'editVid':'pvVid'); setPlayUI(true); }
  else{ setPlayUI(false); let cp=document.getElementById('centerPlay'); if(cp)cp.style.display='none'; }
  applyAllFilters(); renderPostThumbs(); renderFilterThumbs(); renderFilterThumbs2(); applyCrop();
}
function setPostFilter(f,btn){
  curFilter=f;
  document.querySelectorAll('.fBtn').forEach(b=>b.classList.remove('sel'));
  if(btn)btn.classList.add('sel');
  applyAllFilters(); renderFilterThumbs(); renderFilterThumbs2();
}
function showAdjust(mode){
  curMode=mode;
  let p=document.getElementById('adjustPanel'); if(p)p.style.display='block';
  let name=document.getElementById('adjustName'), range=document.getElementById('adjustRange'), bg=document.getElementById('bgColors'), val=document.getElementById('adjustVal');
  if(bg)bg.style.display=mode==='bg'?'flex':'none';
  if(range)range.style.display=mode==='bg'?'none':'block';
  if(mode==='bright'){name.innerText='Brightness';range.min=50;range.max=180;range.value=curBright;val.innerText=curBright+'%';}
  if(mode==='face'){name.innerText='Face Smooth';range.min=0;range.max=100;range.value=curFace;val.innerText=curFace+'%';}
  if(mode==='body'){name.innerText='Body Tone';range.min=50;range.max=180;range.value=curBody;val.innerText=curBody+'%';}
  if(mode==='bg'){name.innerText='Background Color';}
}
function applyAdjust(v){
  v=+v; let el=document.getElementById('adjustVal'); if(el)el.innerText=v+'%';
  if(curMode==='bright')curBright=v;
  if(curMode==='face')curFace=v;
  if(curMode==='body')curBody=v;
  applyAllFilters();
}
function setBg(c){bgColor=c;applyAllFilters();}
function searchSong(v){}
function confirmTextFull(){
  text=document.getElementById('tfInput')?.value||'';
  let o=document.getElementById('ovText');
  if(o){o.innerText=text;o.style.display=text?'block':'none';o.style.transform='translate(-50%,-50%)';}
  closeFull(); makeDragDelete(document.getElementById('ovText'));
}
function removeTextFull(){text='';let o=document.getElementById('ovText');if(o)o.style.display='none';closeFull();}
function removeText(){activeStickers=[];let o=document.getElementById('ovStick');if(o){o.innerHTML='';o.style.display='none';}}
function setTFFont(f,b){fontF=f;}
function setTFSize(v){let i=document.getElementById('tfInput');if(i)i.style.fontSize=v+'px';let s=document.getElementById('tfSizeVal');if(s)s.innerText=v+'px';}
function setTFAlign(a,b){}
function toggleTFBold(b){}
function toggleTFItalic(b){}
function toggleTFBg(b){}
function setTFOpacity(v){}
function setTFRotate(v){}
function setTFEffect(e,b){}
function setTFColor(c,b){tfColor=c;}
function startVoice(b){}
function stopVoice(){}
function searchRealSticker(v){}
function addRealSticker(t){}
function pickSticker(t){
  let el=document.getElementById('ovStick'); if(!el)return;
  el.innerHTML=`<div class="stSvg">${STICK_SVG[t]||STICK_SVG.smile}</div>`;
  el.style.display='block'; el.style.transform='translate(-50%,-50%)';
  activeStickers=[t]; makeDragDelete(el); closeFull();
}
function seekVideo(v){}
function promptLoc(){let el=document.getElementById('locInput');if(el){el.focus();el.select();}}
function clearLoc(e){e?.stopPropagation();loc='';let a=document.getElementById('locVal');if(a)a.innerText='';let b=document.getElementById('locInput');if(b)b.value='';}
function promptTag(){let el=document.getElementById('tagInput');if(el){el.focus();el.select();}}
function clearTag(e){e?.stopPropagation();tag='';let a=document.getElementById('tagVal');if(a)a.innerText='';let b=document.getElementById('tagInput');if(b)b.value='';}
function toggleAud(){aud=aud==='Everyone'?'Close Friends':'Everyone';let el=document.getElementById('audVal');if(el)el.innerText=aud;}
function syncCap(){captionVal=document.getElementById('captionPost')?.value||''; loc=document.getElementById('locInput')?.value||''; tag=document.getElementById('tagInput')?.value||'';}
function removeUploadPhoto(){file=null;url='';postFiles=[];postIdx=0;showPage('pageHome');}
function closeCreateSheet(){document.getElementById('createSheet')?.classList.remove('on');document.getElementById('sheetBg')?.classList.remove('on');}
function pickCreate(m){closeCreateSheet();setMode(m);document.getElementById('fileMulti')?.click();}
function startOver(){document.getElementById('draftPopup')?.classList.remove('on');file=null;url='';postFiles=[];showPage('pageHome');}
function closeDraft(){document.getElementById('draftPopup')?.classList.remove('on');}
function getStickersForSave(){return activeStickers;}
function clearOwnStoryViewed(){}
function getSupa(){if(typeof window.pixoroGetSupa==='function'){try{let s=window.pixoroGetSupa();if(s&&s.auth)return s;}catch(e){}}if(typeof window.getSupa==='function'){try{let s=window.getSupa();if(s&&s.auth)return s;}catch(e){}}return window.supa||null;}
function pixoroMeId(session){return session?.user?.id||'';}
async function pixoroMeName2(session){let supa=getSupa();let uid=session?.user?.id||'';try{let r=await supa.from('profiles').select('username').eq('id',uid).maybeSingle();if(r.data?.username)return r.data.username;}catch(e){}return localStorage.getItem('pixoro_username')||session?.user?.email?.split('@')[0]||'user';}
async function drawStickerOnCanvas(ctx,W,H){return;}
function makeBlobFor(srcUrl,srcFile){
  return new Promise(res=>{
    let img=new Image();
    img.onload=()=>{
      let W=1080,H=1350;
      if(cropRatio==='1/1')H=1080;
      else if(cropRatio==='9/16'||type==='reels'||type==='story')H=1920;
      else if(cropRatio==='4/5')H=1350;
      let cc=document.createElement('canvas');cc.width=W;cc.height=H;
      let ctx=cc.getContext('2d');ctx.fillStyle=bgColor;ctx.fillRect(0,0,W,H);
      ctx.filter=buildFilter();
      let sc=Math.max(W/img.width,H/img.height)*zoom;
      let dw=img.width*sc,dh=img.height*sc;
      ctx.drawImage(img,(W-dw)/2+panX*2,(H-dh)/2+panY*2,dw,dh);
      ctx.filter='none';
      if(text){ctx.font='900 60px '+fontF;ctx.textAlign='center';ctx.fillStyle=tfColor;ctx.fillText(text,W/2,H*0.35);}
      cc.toBlob(b=>res(b||srcFile),'image/jpeg',0.82);
    };
    img.onerror=()=>res(srcFile); img.src=srcUrl;
  });
}
async function makeCompressedBlob(){if(kind==='video')return file;return makeBlobFor(url,file);}
async function shareStory(mode){
  if(!url||!file)return;
  if(uploading)return; uploading=true;
  try{
    let supa=getSupa(); if(!supa)throw new Error('Supabase connect aagala');
    let {data:{session}}=await supa.auth.getSession(); if(!session){location.href='./login.html';return;}
    let MEID=pixoroMeId(session); let ME=await pixoroMeName2(session);
    let blob=file; if(kind!=='video')blob=await makeCompressedBlob();
    let ext=kind==='video'?'mp4':'jpg'; let ctype=kind==='video'?'video/mp4':'image/jpeg';
    let fn=MEID+'/'+Date.now()+'.'+ext;
    let up=await supa.storage.from('stories').upload(fn,blob,{contentType:ctype});
    if(up.error)up=await supa.storage.from('posts').upload(fn,blob,{contentType:ctype});
    if(up.error)throw new Error(up.error.message);
    let publicUrl=supa.storage.from('stories').getPublicUrl(fn).data.publicUrl;
    let expires=new Date(Date.now()+86400000).toISOString();
    let {error}=await supa.from('stories').insert({user_id:MEID,username:ME,media_url:publicUrl,image_url:publicUrl,media_type:kind,caption:captionVal||'',expires_at:expires});
    if(error)throw new Error(error.message);
    uploading=false;
    location.href='./index.html?v=1396';
  }catch(e){uploading=false;}
}
async function saveToServer(isDraft){
  let supa=getSupa(); if(!supa)throw new Error('Supabase connect aagala');
  let {data:{session}}=await supa.auth.getSession(); if(!session){location.href='./login.html';return false;}
  let MEID=pixoroMeId(session); let ME=await pixoroMeName2(session);
  syncCap();
  let filesToUpload = postFiles.length?postFiles:[file];
  let folder=type==='story'?'stories':type==='reels'?'reels':'posts';
  let urls=[];
  for(let f of filesToUpload){
    let isVid=f.type.startsWith('video');
    let blob=f;
    if(!isVid){let u=URL.createObjectURL(f);blob=await makeBlobFor(u,f);URL.revokeObjectURL(u);}
    let ext=isVid?'mp4':'jpg'; let ctype=isVid?'video/mp4':'image/jpeg';
    let fn=MEID+'/'+Date.now()+'-'+Math.random().toString(36).slice(2,7)+(isDraft?'-draft':'')+'.'+ext;
    let up=await supa.storage.from(folder).upload(fn,blob,{contentType:ctype});
    if(up.error)throw new Error(up.error.message);
    urls.push(supa.storage.from(folder).getPublicUrl(fn).data.publicUrl);
  }
  let publicUrl=urls[0];
  if(isDraft){await supa.from('drafts').insert({user_id:MEID,media_url:publicUrl,media_type:type,caption:captionVal||''});return true;}
  if(type==='story'){
    let expires=new Date(Date.now()+86400000).toISOString();
    await supa.from('stories').insert({user_id:MEID,username:ME,media_url:publicUrl,image_url:publicUrl,media_type:kind,caption:captionVal||'',expires_at:expires});
    return true;
  }
  let properType = type==='reels' ? 'reel' : (kind==='video'?'video':'image');
  let payload={user_id:MEID,username:ME,media_url:publicUrl,image_url:kind==='image'?publicUrl:null,video_url:kind==='video'?publicUrl:null,media_type:properType,caption:captionVal||'',location:loc||'',tagged_users:tag||'',song:song||'',privacy:aud};
  for(let i=0;i<6;i++){
    let {error}=await supa.from('posts').insert(payload);
    if(!error)return true;
    let m=(error.message||'').match(/'([^']+)' column/);
    if(m && payload.hasOwnProperty(m[1])){delete payload[m[1]];continue;}
    throw new Error(error.message);
  }
  throw new Error('Post save aagala da');
}
async function sharePost(){
  if(uploading)return;
  if(!file && !postFiles.length){return;}
  uploading=true;
  let bar=document.getElementById('progressBar'), box=document.getElementById('progressBox'), txt=document.getElementById('progressText');
  if(box)box.style.display='block'; if(txt)txt.style.display='block';
  let p=0;
  let int=setInterval(()=>{p+=15;if(p>90)p=90;if(bar)bar.style.width=p+'%';if(txt)txt.innerText=p+'%';},120);
  try{
    await saveToServer(false);
    clearInterval(int); if(bar)bar.style.width='100%'; if(txt)txt.innerText='100%';
    location.href='./index.html?v=1396';
  }catch(e){clearInterval(int);}
  uploading=false;
}
async function saveDraftAndBack(){try{await saveToServer(true);}catch(e){}showPage('pageHome');}
function cleanCreatePage(){let pv=document.getElementById('pvEmpty');if(pv)pv.onclick=()=>document.getElementById('fileMulti')?.click();}
document.addEventListener('DOMContentLoaded',()=>{
  document.getElementById('fileMulti')?.addEventListener('change',e=>handleFiles(e.target.files));
  document.getElementById('file')?.addEventListener('change',e=>handleFiles(e.target.files));
  document.getElementById('fileImage')?.addEventListener('change',e=>handleFiles(e.target.files));
  document.getElementById('captionPost')?.addEventListener('input',syncCap);
  document.getElementById('locInput')?.addEventListener('input',e=>loc=e.target.value);
  document.getElementById('tagInput')?.addEventListener('input',e=>tag=e.target.value);
  document.getElementById('adjustRange')?.addEventListener('input',e=>applyAdjust(e.target.value));
  document.getElementById('zoomRange')?.addEventListener('input',applyCrop);
  document.getElementById('panRange')?.addEventListener('input',applyCrop);
  document.getElementById('adjRange2')?.addEventListener('input',e=>applyAdjust2(e.target.value));
  document.getElementById('pvEmpty')?.addEventListener('click',()=>document.getElementById('fileMulti')?.click());
  makeDragDelete(document.getElementById('ovText'));
  makeDragDelete(document.getElementById('ovStick'));
  _pushHist();showPage('pageHome');renderMedia();setMode('post');cleanCreatePage();
});
console.log('PIXORO CREATE v1396 SOUND+PLAY+EDIT FIX LOADED');
