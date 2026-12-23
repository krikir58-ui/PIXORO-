/* PIXORO CREATE JS - v1408 FIXED */
'use strict';
let type='post',kind='image',file=null,url='',zoom=1,panX=0,panY=0;
let text='',fontF='cursive',tfColor='#fff',song='',loc='',tag='',aud='Everyone',captionVal='';
let uploading=false,activeStickers=[],stickerImgUrl='';
let adj={brightness:100,contrast:100,saturate:100};
let postFiles=[],postIdx=0,curFilter='none',curBright=100,curFace=0,curBody=100,bgColor='#000',curMode='bright',cropRatio='4/5',curAdjMode='bright';
const ICO={
volOff:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M23 9l-6 6m0-6l6 6"/></svg>',
volOn:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
sun:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/></svg>',
contrast:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z"/></svg>',
drop:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2.7l5.7 5.7a8 8 0 1 1-11.4 0z"/></svg>'
};
const FILTERS=[{name:'Normal',f:'none'},{name:'Paris',f:'brightness(1.1) saturate(1.2) contrast(1.05)'},{name:'Vivid',f:'brightness(1.15) saturate(1.5) contrast(1.1)'},{name:'B&W',f:'grayscale(1) contrast(1.2)'}];
function toast(m){
 const el=document.getElementById('toast');
 if(el){el.innerText=m;el.classList.add('show');
 setTimeout(()=>el.classList.remove('show'),2500);}
 else console.log(m);
}
function showPage(id){
 document.querySelectorAll('.page')
 .forEach(p=>p.classList.remove('on'));
 document.getElementById(id)?.classList.add('on');
 window.scrollTo(0,0);
}
function goBack(){
 const f=document.querySelector('.fullPage.on,.fullPage.show');
 if(f){f.classList.remove('on','show');return;}
 if(document.getElementById('pageEdit')?.classList.contains('on'))
 {showPage('pageHome');return;}
 history.back();
}
function _pushHist(){try{history.pushState(null,'')}catch(e){}}
function setMode(m){
 if(!['post','story','reels'].includes(m))return;
 type=m;
 document.querySelectorAll('#modePill button')
 .forEach(b=>{const on=b.dataset.mode===m;
 b.classList.toggle('on',on);
 b.style.background=on?'#fff':'#222';
 b.style.color=on?'#000':'#fff';});
 const t=document.getElementById('homeTitle');
 if(t)t.innerText=m==='story'?'New story':m==='reels'?'New reel':'New post';
}
function setModeUI(m){
 const prev=document.getElementById('galPreview');
 const pe=document.getElementById('pageEdit');
 const ph=document.getElementById('pageHome');
 if(pe){pe.classList.toggle('storyMode',m==='story');
 pe.classList.toggle('reelsMode',m==='reels');}
 if(ph)ph.classList.toggle('reelsMode',m==='reels');
 if(prev)prev.style.aspectRatio=m==='post'?'4/5':'9/16';
 cropRatio=m==='post'?'4/5':'9/16';
}
function goSelectNext(){
 if(!file&&!postFiles.length){
 document.getElementById('fileMulti')?.click();return;}
 syncCap();
 showPage(type==='post'?'pageUpload':'pageEdit');
}
function handleStoryNext(){
 if(!file)return;syncCap();
 if(type==='story')shareStory('story');
 else showPage('pageUpload');
}
function openFull(id){
 document.getElementById(id)?.classList.add('on','show');}
function closeFull(){
 document.querySelectorAll('.fullPage.on,.fullPage.show')
 .forEach(p=>p.classList.remove('on','show'));}
function openSheet(id){
 document.getElementById(id)?.classList.add('show');
 const b=document.getElementById('sheetBg2');
 if(b)b.style.display='block';}
function closeSheet(id){
 document.getElementById(id)?.classList.remove('show');
 const b=document.getElementById('sheetBg2');
 if(b)b.style.display='none';hideCropGrid();}
function closeAllSheets(){
 document.querySelectorAll('.iSheet')
 .forEach(s=>s.classList.remove('show'));
 const b=document.getElementById('sheetBg2');
 if(b)b.style.display='none';hideCropGrid();}
function openRatioSheet(){openSheet('ratioSheet');showCropGrid();}
function showCropGrid(){const e=document.getElementById('cropGrid');if(e)e.style.display='block';}
function hideCropGrid(){const e=document.getElementById('cropGrid');if(e)e.style.display='none';}
function setPlayUI(p){
 const prev=document.getElementById('editPreview');
 if(prev){prev.classList.toggle('playing',p);
 prev.classList.toggle('paused',!p);}
 const b=document.getElementById('centerPlay');
 if(b)b.style.display='grid';
 const i=document.getElementById('centerPlayIcon');
 if(i)i.innerHTML=p?'<path d="M8 5v14M16 5v14"/>':'<path d="M8 5l11 7-11 7V5z"/>';
}
function onlyOnePlay(id){
 ['pvVid','editVid','upVidPost','auVid','evVid','voVid','tfVid']
 .forEach(x=>{const v=document.getElementById(x);if(!v)return;
 if(x===id){v.play().catch(()=>{});if(x==='editVid')setPlayUI(true);}
 else v.pause();});}
function toggleSound(e){
 e?.stopPropagation();
 const all=['pvVid','editVid','upVidPost','evVid','auVid','tfVid','voVid']
 .map(id=>document.getElementById(id)).filter(Boolean);
 const v=document.getElementById('editVid')||all[0];
 const muted=v?!v.muted:true;
 all.forEach(x=>{x.muted=muted;if(!muted)x.volume=1;});
 document.querySelectorAll('.soundBtn,.editSound')
 .forEach(b=>b.classList.toggle('on',!muted));
}
function togglePlay(e){
 e?.stopPropagation();
 const v=document.getElementById('editVid');
 if(!v||!v.src)return;
 if(v.paused){v.play().catch(()=>{});setPlayUI(true);}
 else{v.pause();setPlayUI(false);}}
function togglePreviewPlay(e){e?.stopPropagation();togglePlay(e);}
function tapPreviewPlay(e){
 if(e?.target?.closest('.pixoroTools,.editSound,.ovText,.ovStick'))return;
 togglePlay(e);}
function tapOvText(e){e?.stopPropagation();openFull('pageTextFull');}
function tapSticker(e){e?.stopPropagation();}
function toggleUploadSound(e){toggleSound(e);}
function makeDragDelete(el){
 if(!el||el.dataset.dragInit)return;
 el.dataset.dragInit='1';
 let sx=0,sy=0,drag=false;
 el.addEventListener('touchstart',e=>{
 const t=e.touches[0];sx=t.clientX;sy=t.clientY;
 drag=true;el.classList.add('dragging');},{passive:true});
   el.addEventListener('touchmove',e=>{
 if(!drag)return;const t=e.touches[0];
 el.style.transform=`translate(calc(-50% + ${t.clientX-sx}px),calc(-50% + ${t.clientY-sy}px))`;
 const bin=document.getElementById('dragDelete');
 if(bin){bin.classList.add('show');
 bin.classList.toggle('hot',t.clientY>window.innerHeight-160);}
 e.preventDefault();},{passive:false});
   el.addEventListener('touchend',e=>{
 drag=false;el.classList.remove('dragging');
 const bin=document.getElementById('dragDelete');
 const t=e.changedTouches[0];
 const hot=t&&t.clientY>window.innerHeight-160;
 if(bin)bin.classList.remove('show','hot');
 if(hot){
 if(el.id==='ovText'){text='';el.innerText='';el.style.display='none';}
 if(el.id==='ovStick'){el.innerHTML='';el.style.display='none';activeStickers=[];}
 }else el.style.transform='translate(-50%,-50%)';
});}
function renderMedia(){
 const g=document.getElementById('mediaGridHome');
 if(g)g.innerHTML='<div style="grid-column:1/-1;text-align:center;color:#888;padding:20px">Photo Select Pannu</div>';}
function renderQuickBar(){}
function updatePreview(){applyAllFilters();}
function buildFilter(){
 let b=`brightness(${curBright}%) contrast(${100+curFace/4}%) saturate(${curBody}%)`;
 if(curFilter&&curFilter!=='none')b+=' '+curFilter;
 if(curFace>15)b+=' blur(0.4px)';return b;}
function applyAllFilters(){
 const f=buildFilter();
 ['pvImg','editImg','upImgPost'].forEach(id=>{
 const el=document.getElementById(id);if(el)el.style.filter=f;});
 const s=document.getElementById('pvStage');
 if(s)s.style.background=bgColor;}
function applyFilter(){applyAllFilters();}
function setFilter(f){curFilter=f==='none'?'none':f;applyAllFilters();renderFilterThumbs();renderFilterThumbs2();}
function setCrop(r,btn){
 cropRatio=r;
 document.querySelectorAll('.cropBtn').forEach(b=>b.classList.remove('sel'));
 if(btn)btn.classList.add('sel');
 const p=document.getElementById('galPreview');
 if(p){p.style.aspectRatio=r==='free'?'auto':r;
 p.style.height=r==='free'?'56dvh':'auto';}
 const c=document.getElementById('pvChipTxt');
 if(c)c.innerText=r==='free'?'Free - Drag to adjust':r+' - Drag to adjust';
 applyCrop();}

function applyCrop(){
 const z=Number(document.getElementById('zoomRange')?.value||100);
 const p=Number(document.getElementById('panRange')?.value||0);
 zoom=z/100;panX=p;
 const zv=document.getElementById('zoomVal');
 if(zv)zv.innerText=z+'%';
 ['pvImg','editImg'].forEach(id=>{
 const el=document.getElementById(id);
 if(el)el.style.transform=`scale(${zoom}) translateX(${p/5}px)`;});}
function renderFilterThumbs(){
 const box=document.getElementById('filterThumbs');
 if(!box||!url)return;
 box.innerHTML=FILTERS.map((it,i)=>`<div class="fThumb ${it.f===curFilter?'sel':''}" onclick="pickFilter(${i},this)"><img src="${url}" style="filter:${it.f}"><span>${it.name}</span></div>`).join('');}
function renderFilterThumbs2(){
 const box=document.getElementById('filterThumbs2');
 if(!box||!url)return;
 box.innerHTML=FILTERS.map((it,i)=>`<div class="fThumb ${it.f===curFilter?'sel':''}" onclick="pickFilter(${i},this)"><img src="${url}" style="filter:${it.f}"><span>${it.name}</span></div>`).join('');}
function openFilterSheet(){openSheet('filterSheet');renderFilterThumbs2();}
function pickFilter(i,el){
 if(!FILTERS[i])return;curFilter=FILTERS[i].f;
 document.querySelectorAll('.fThumb').forEach(b=>b.classList.remove('sel'));
 if(el)el.classList.add('sel');
 document.querySelectorAll('.fBtn').forEach(b=>b.classList.remove('sel'));
 applyAllFilters();}
const ADJS=[
 {name:'Brightness',icon:ICO.sun,mode:'bright'},
 {name:'Contrast',icon:ICO.contrast,mode:'contrast'},
 {name:'Saturation',icon:ICO.drop,mode:'body'},
 {name:'Warmth',icon:ICO.thermo,mode:'warm'},
 {name:'Vignette',icon:ICO.circle,mode:'face'}];
function openEditSheet(){
 openSheet('editSheet');
 const box=document.getElementById('adjRow');if(!box)return;
 box.innerHTML=ADJS.map(a=>`<div class="adjCirc ${a.mode===curAdjMode?'sel':''}" onclick="pickAdj('${a.mode}','${a.name}',this)"><div class="c">${a.icon}</div><span>${a.name}</span></div>`).join('');}
function pickAdj(m,name,el){
 curAdjMode=m;
 document.querySelectorAll('.adjCirc').forEach(b=>b.classList.remove('sel'));
 if(el)el.classList.add('sel');
 const n=document.getElementById('adjName2');if(n)n.innerText=name;
 const r=document.getElementById('adjRange2');
 if(r){r.value=m==='bright'?curBright:m==='body'?curBody:m==='contrast'?adj.contrast:100;
 const v=document.getElementById('adjVal2');if(v)v.innerText=r.value+'%';}}

  function applyAdjust2(v){
 v=Number(v);
 const el=document.getElementById('adjVal2');
 if(el)el.innerText=v+'%';
 if(curAdjMode==='bright')curBright=v;
 if(curAdjMode==='body')curBody=v;
 if(curAdjMode==='contrast')adj.contrast=v;
 if(curAdjMode==='warm')adj.warmth=v;
 applyAllFilters();
}
function showAdjust(mode){
 curMode=mode;
 const panel=document.getElementById('adjustPanel');
 if(panel)panel.style.display='block';
 const name=document.getElementById('adjustName');
 const range=document.getElementById('adjustRange');
 const bg=document.getElementById('bgColors');
 const val=document.getElementById('adjustVal');
 if(bg)bg.style.display=mode==='bg'?'flex':'none';
 if(range)range.style.display=mode==='bg'?'none':'block';
 if(mode==='bright'){name.innerText='Brightness';range.min=50;range.max=180;range.value=curBright;val.innerText=curBright+'%';}
 if(mode==='face'){name.innerText='Face Smooth';range.min=0;range.max=100;range.value=curFace;val.innerText=curFace+'%';}
 if(mode==='body'){name.innerText='Body Tone';range.min=50;range.max=180;range.value=curBody;val.innerText=curBody+'%';}
 if(mode==='bg'){name.innerText='Background Color';}
}
function applyAdjust(v){
 v=Number(v);
 const el=document.getElementById('adjustVal');
 if(el)el.innerText=v+'%';
 if(curMode==='bright')curBright=v;
 if(curMode==='face')curFace=v;
 if(curMode==='body')curBody=v;
 applyAllFilters();
}
function setBg(c){bgColor=c;applyAllFilters();}
function handleFiles(files){
 if(!files||!files.length)return;
 const selected=Array.from(files).filter(f=>f.type.startsWith('image/')||f.type.startsWith('video/'));
 if(!selected.length){toast('Supported image or video select pannunga');return;}
 postFiles=selected;postIdx=0;
 showPostPhoto(0);renderPostThumbs();
 if(type==='reels'){
  const pt=document.getElementById('postTools');
  const cb=document.getElementById('cropBar');
  const bb=document.getElementById('postBottomBar');
  if(pt)pt.style.display='none';
  if(cb)cb.style.display='none';
  if(bb)bb.style.display='none';
  const et=document.getElementById('editTitle');
  if(et)et.innerText='New reel';
  document.getElementById('pageEdit')?.classList.add('reelsMode');
  showPage('pageEdit');
 }
 const input=document.getElementById('fileMulti');
 if(input)input.value='';
}
function renderPostThumbs(){
 const box=document.getElementById('postThumbs');
 if(!box)return;
 box.innerHTML=postFiles.map((f,i)=>{
  const u=URL.createObjectURL(f);
  const isVid=f.type.startsWith('video/');
  return isVid?`<video src="${u}" class="thumb ${i===postIdx?'sel':''}" onclick="showPostPhoto(${i})" muted playsinline></video>`:`<img src="${u}" class="thumb ${i===postIdx?'sel':''}" onclick="showPostPhoto(${i})">`;
 }).join('')+`<div class="addMore" onclick="document.getElementById('fileMulti').click()">+</div>`;
}
function showPostPhoto(i){
 if(!postFiles[i])return;
 postIdx=i;file=postFiles[i];
 kind=file.type.startsWith('video/')?'video':'image';
 if(url&&url.startsWith('blob:'))URL.revokeObjectURL(url);
 url=URL.createObjectURL(file);
 const img=document.getElementById('pvImg');
 const vid=document.getElementById('pvVid');
 const empty=document.getElementById('pvEmpty');
 if(kind==='video'){
  if(img)img.style.display='none';
  if(vid){vid.style.display='block';vid.src=url;vid.muted=true;}
 }else{
  if(vid){vid.pause();vid.style.display='none';}
  if(img){img.style.display='block';img.src=url;}
 }
 if(empty)empty.style.display='none';
 const top=document.getElementById('pvTop');
 if(top)top.style.display='flex';
 const eImg=document.getElementById('editImg');
 if(eImg){
  if(kind==='image'){eImg.style.display='block';eImg.src=url;}
  else eImg.style.display='none';
 }
 const eVid=document.getElementById('editVid');
 if(eVid){
  if(kind==='video'){eVid.style.display='block';eVid.src=url;eVid.loop=true;eVid.playsInline=true;}
  else{eVid.pause();eVid.style.display='none';}
  eVid.onplay=()=>setPlayUI(true);
  eVid.onpause=()=>setPlayUI(false);
 }
 const up=document.getElementById('upImgPost');
const uv=document.getElementById('upVidPost');
if(up&&kind==='image'){up.src=url;up.style.display='block';if(uv)uv.style.display='none';}
if(uv&&kind==='video'){uv.src=url;uv.style.display='block';if(up)up.style.display='none';}
 const usb=document.getElementById('uploadSoundBtn');
 if(usb){usb.style.display=kind==='video'?'grid':'none';usb.innerHTML=ICO.volOff;}
 const isPost=type==='post';
 const tools=document.getElementById('postTools');
 if(tools)tools.style.display=isPost?'block':'none';
 const cb=document.getElementById('cropBar');
 if(cb)cb.style.display=isPost?'block':'none';
 const bb=document.getElementById('postBottomBar');
 if(bb)bb.style.display=isPost?'block':'none';
 const bt=document.getElementById('barThumb');
 if(bt)bt.src=url;
 if(kind==='video'){onlyOnePlay(type==='reels'?'editVid':'pvVid');setPlayUI(true);}
 else{setPlayUI(false);const cp=document.getElementById('centerPlay');if(cp)cp.style.display='none';}
 applyAllFilters();renderFilterThumbs();renderFilterThumbs2();applyCrop();
}
function setPostFilter(f,btn){
 curFilter=f;
 document.querySelectorAll('.fBtn').forEach(b=>b.classList.remove('sel'));
 if(btn)btn.classList.add('sel');
 applyAllFilters();renderFilterThumbs();renderFilterThumbs2();
}
function confirmTextFull(){
 text=document.getElementById('tfInput')?.value||'';
 const o=document.getElementById('ovText');
 if(o){o.innerText=text;o.style.display=text?'block':'none';
 o.style.transform='translate(-50%,-50%)';o.style.color=tfColor;o.style.fontFamily=fontF;}
 closeFull();makeDragDelete(o);
}
function removeTextFull(){
 text='';const o=document.getElementById('ovText');
 if(o)o.style.display='none';closeFull();
}
function removeText(){
 activeStickers=[];const o=document.getElementById('ovStick');
 if(o){o.innerHTML='';o.style.display='none';}
}
function setTFFont(f,b){fontF=f;const i=document.getElementById('tfInput');if(i)i.style.fontFamily=f;}
function setTFSize(v){const i=document.getElementById('tfInput');if(i)i.style.fontSize=v+'px';const s=document.getElementById('tfSizeVal');if(s)s.innerText=v+'px';}
function setTFAlign(a,b){const i=document.getElementById('tfInput');if(i)i.style.textAlign=a;}
function toggleTFBold(b){const i=document.getElementById('tfInput');if(i)i.style.fontWeight=i.style.fontWeight==='bold'?'normal':'bold';}
function toggleTFItalic(b){const i=document.getElementById('tfInput');if(i)i.style.fontStyle=i.style.fontStyle==='italic'?'normal':'italic';}
function toggleTFBg(b){const i=document.getElementById('tfInput');if(i)i.style.background=i.style.background?'':'rgba(0,0,0,.6)';}
function setTFOpacity(v){const i=document.getElementById('tfInput');if(i)i.style.opacity=Number(v)/100;}
function setTFRotate(v){const i=document.getElementById('tfInput');if(i)i.style.transform=`rotate(${Number(v)}deg)`;}
function setTFEffect(e,b){}
function setTFColor(c,b){tfColor=c;const i=document.getElementById('tfInput');if(i)i.style.color=c;}
function startVoice(b){toast('Voice input is not configured');}
function stopVoice(){}
function searchRealSticker(v){console.log('Sticker search:',v);}
function addRealSticker(t){pickSticker(t);}
function pickSticker(t){
 const el=document.getElementById('ovStick');if(!el)return;
 el.innerHTML=`<div class="stSvg">${STICK_SVG[t]||STICK_SVG.smile}</div>`;
 el.style.display='block';el.style.transform='translate(-50%,-50%)';
 activeStickers=[t];makeDragDelete(el);closeFull();
}
function seekVideo(v){
 const video=document.getElementById('editVid');
 if(video&&Number.isFinite(video.duration)){video.currentTime=video.duration*Number(v)/100;}
}
function promptLoc(){const el=document.getElementById('locInput');if(el){el.focus();el.select();}}
function clearLoc(e){e?.stopPropagation();loc='';const a=document.getElementById('locVal');if(a)a.innerText='';const b=document.getElementById('locInput');if(b)b.value='';}
function promptTag(){const el=document.getElementById('tagInput');if(el){el.focus();el.select();}}
function clearTag(e){e?.stopPropagation();tag='';const a=document.getElementById('tagVal');if(a)a.innerText='';const b=document.getElementById('tagInput');if(b)b.value='';}
function toggleAud(){aud=aud==='Everyone'?'Close Friends':'Everyone';const el=document.getElementById('audVal');if(el)el.innerText=aud;}
function syncCap(){
 captionVal=document.getElementById('captionPost')?.value||'';
 loc=document.getElementById('locInput')?.value||'';
 tag=document.getElementById('tagInput')?.value||'';
}
function removeUploadPhoto(){
 if(url.startsWith('blob:'))URL.revokeObjectURL(url);
 file=null;url='';postFiles=[];postIdx=0;showPage('pageHome');
}
function closeCreateSheet(){
 document.getElementById('createSheet')?.classList.remove('on');
 document.getElementById('sheetBg')?.classList.remove('on');
}
function pickCreate(m){closeCreateSheet();setMode(m);setModeUI(m);document.getElementById('fileMulti')?.click();}
function startOver(){
 document.getElementById('draftPopup')?.classList.remove('on');
 if(url.startsWith('blob:'))URL.revokeObjectURL(url);
 file=null;url='';postFiles=[];postIdx=0;showPage('pageHome');
}
function closeDraft(){document.getElementById('draftPopup')?.classList.remove('on');}
function getStickersForSave(){return activeStickers;}
function clearOwnStoryViewed(){}
function getSupa(){
 if(typeof window.pixoroGetSupa==='function'){try{const s=window.pixoroGetSupa();if(s&&s.auth&&s.from)return s;}catch(e){}}
 if(typeof window.getSupa==='function'){try{const s=window.getSupa();if(s&&s.auth&&s.from)return s;}catch(e){}}
 if(window.supa?.auth&&window.supa?.from)return window.supa;
 return null;
}
function pixoroMeId(session){return session?.user?.id||'';}
async function pixoroMeName2(session){
 const supa=getSupa();const uid=session?.user?.id||'';
 if(!supa||!uid)return 'user';
 try{
  const {data,error}=await supa.from('profiles').select('username').eq('id',uid).maybeSingle();
  if(!error&&data?.username)return data.username;
 }catch(e){console.error(e);}
 return localStorage.getItem('pixoro_username')||session?.user?.email?.split('@')[0]||'user';
}
async function drawStickerOnCanvas(ctx,W,H){}
function makeBlobFor(srcUrl,srcFile){
 return new Promise(resolve=>{
  const img=new Image();
  img.onload=()=>{
   let W=1080;let H=1350;
   if(cropRatio==='1/1')H=1080;
   if(cropRatio==='9/16'||type==='reels'||type==='story')H=1920;
   const canvas=document.createElement('canvas');
   canvas.width=W;canvas.height=H;
   const ctx=canvas.getContext('2d');
   if(!ctx){resolve(srcFile);return;}
   ctx.fillStyle=bgColor;ctx.fillRect(0,0,W,H);
   ctx.filter=buildFilter();
   const scale=Math.max(W/img.width,H/img.height)*zoom;
   const dw=img.width*scale;const dh=img.height*scale;
   ctx.drawImage(img,(W-dw)/2+panX*2,(H-dh)/2+panY*2,dw,dh);
   ctx.filter='none';
   if(text){ctx.font='900 60px '+fontF;ctx.textAlign='center';ctx.fillStyle=tfColor;ctx.fillText(text,W/2,H*0.35);}
   canvas.toBlob(blob=>{resolve(blob||srcFile);},'image/jpeg',0.82);
  };
  img.onerror=()=>resolve(srcFile);
  img.src=srcUrl;
 });
}
async function makeCompressedBlob(){
 if(kind==='video')return file;
 return makeBlobFor(url,file);
}
async function pixoroGetSession(){
 const supa=getSupa();
 if(!supa)throw new Error('Supabase connection failed');
 const {data,error}=await supa.auth.getSession();
 if(error)throw error;
 if(!data?.session){location.href='./login.html';return null;}
 return {supa,session:data.session,uid:data.session.user.id,username:await pixoroMeName2(data.session)};
}
async function pixoroUploadMedia(supa,folder,uid,f,isDraft){
 const isVid=f.type.startsWith('video/');
 let blob=f;
 if(!isVid){
  const tempUrl=URL.createObjectURL(f);
  try{blob=await makeBlobFor(tempUrl,f);}finally{URL.revokeObjectURL(tempUrl);}
 }
 const ext=isVid?(f.name.split('.').pop()||'mp4'):'jpg';
 const path=uid+'/'+Date.now()+'-'+Math.random().toString(36).slice(2,9)+(isDraft?'-draft':'')+'.'+ext;
 const {error}=await supa.storage.from(folder).upload(path,blob,{contentType:isVid?f.type:'image/jpeg',upsert:false});
 if(error)throw error;
 const {data}=supa.storage.from(folder).getPublicUrl(path);
 if(!data?.publicUrl)throw new Error('Could not create media URL');
 return {url:data.publicUrl,type:isVid?'video':'image'};
}
async function saveToServer(isDraft){
 const auth=await pixoroGetSession();
 if(!auth)return false;
 const {supa,uid,username}=auth;
 syncCap();
 const filesToUpload=postFiles.length?postFiles:(file?[file]:[]);
 if(!filesToUpload.length)throw new Error('Select a photo or video first');
 const folder=type==='story'?'stories':type==='reels'?'reels':'posts';
 const uploaded=[];
 for(const f of filesToUpload){uploaded.push(await pixoroUploadMedia(supa,folder,uid,f,isDraft));}
 for(const media of uploaded){
  if(isDraft){
   const {error}=await supa.from('drafts').insert({user_id:uid,media_url:media.url,media_type:type,caption:captionVal||''});
   if(error)throw error;continue;
  }
  if(type==='story'){
   const expires=new Date(Date.now()+86400000).toISOString();
   const {error}=await supa.from('stories').insert({user_id:uid,username,media_url:media.url,image_url:media.type==='image'?media.url:null,media_type:media.type,caption:captionVal||'',expires_at:expires});
   if(error)throw error;continue;
  }
  const payload={user_id:uid,username,media_url:media.url,image_url:media.type==='image'?media.url:null,video_url:media.type==='video'?media.url:null,media_type:type==='reels'?'reel':media.type,caption:captionVal||'',location:loc||'',tagged_users:tag||'',song:song||'',privacy:aud};
  const {error}=await supa.from('posts').insert(payload);
  if(error)throw error;
 }
 return true;
}
async function shareStory(mode){
 if(!file&&!postFiles.length)return;
 if(uploading)return;uploading=true;
 try{const ok=await saveToServer(false);
 if(ok)location.href='./index.html?v=1408';
 }catch(e){console.error('STORY ERROR',e);toast(e.message||'Story upload failed');}
 finally{uploading=false;}
}
async function sharePost(){
 if(uploading)return;
 if(!file&&!postFiles.length){toast('Select media first');return;}
 uploading=true;
 const bar=document.getElementById('progressBar');
 const box=document.getElementById('progressBox');
 const txt=document.getElementById('progressText');
 if(box)box.style.display='block';
 if(txt)txt.style.display='block';
 let p=0;const t=setInterval(()=>{p=Math.min(p+5,90);if(bar)bar.style.width=p+'%';if(txt)txt.innerText=p+'%';},250);
 try{const r=await saveToServer(false);if(!r)return;
 if(bar)bar.style.width='100%';if(txt)txt.innerText='100%';
 location.href='./index.html?v=1408';
 }catch(e){console.error(e);toast(e.message||'Upload failed');}
 finally{clearInterval(t);uploading=false;}
}
async function saveDraftAndBack(){
 if(uploading)return;uploading=true;
 try{await saveToServer(true);toast('Draft saved');}
 catch(e){console.error(e);toast(e.message||'Draft save failed');}
 finally{uploading=false;showPage('pageHome');}
}
function openInnerEdit(){
 const evImg=document.getElementById('evImg');
 if(evImg&&url&&kind==='image'){evImg.style.display='block';evImg.src=url;}
 const evVid=document.getElementById('evVid');
 if(evVid&&url&&kind==='video'){evVid.style.display='block';evVid.src=url;evVid.loop=true;evVid.playsInline=true;evVid.onplay=()=>setPlayUI(true);evVid.onpause=()=>setPlayUI(false);evVid.play().catch(()=>{});}
 const th=document.getElementById('trimThumb');if(th&&url)th.src=url;
 openFull('pageEditVideoFull');
 setTimeout(()=>{if(typeof initTrimDrag==='function')initTrimDrag();if(typeof updateTrimUI==='function')updateTrimUI();},80);
}
function cleanCreatePage(){
 const pv=document.getElementById('pvEmpty');
 if(pv)pv.onclick=()=>document.getElementById('fileMulti')?.click();
}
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
 _pushHist();showPage('pageHome');renderMedia();setMode('post');setModeUI('post');cleanCreatePage();
});
function openCreate(){showPage('pageCreate');}
function handleHomeMedia(e){handleFiles(e.target.files);}
function openCreatePreview(){goSelectNext();}
function closeInnerEdit(){closeFull();}
function evTool(t){toast(t);}
function toggleEvPlay(){togglePlay();}
console.log('PIXORO CREATE JS v1408 FIXED LOADED');
