let type='post', kind='image', file=null, url='', zoom=1, panX=0, panY=0;
let text='', fontF='cursive', tfColor='#fff', song='', loc='', tag='', aud='Everyone', captionVal='';
let uploading=false, activeStickers=[], stickerImgUrl='';
let adj={brightness:100,contrast:100,saturate:100};
let postFiles=[], postIdx=0, curFilter='none', curBright=100, curFace=0, curBody=100, bgColor='#000', curMode='bright', cropRatio='4/5';

const FILTERS=[
  {name:'Normal', f:'none'},
  {name:'Vivid', f:'brightness(1.15) saturate(1.5) contrast(1.1)'},
  {name:'Warm', f:'sepia(.5) contrast(1.1) brightness(1.05)'},
  {name:'Cool', f:'hue-rotate(15deg) saturate(1.2) brightness(1.05)'},
  {name:'B&W', f:'grayscale(1) contrast(1.2)'},
  {name:'Vintage', f:'sepia(.8) contrast(.9) brightness(.95)'},
  {name:'Pop', f:'saturate(2) contrast(1.2)'},
];

function toast(m){let t=document.getElementById('toast');if(!t)return;t.innerText=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200);}
function showPage(id){document.querySelectorAll('.page').forEach(p=>p.classList.remove('on'));document.getElementById(id)?.classList.add('on');window.scrollTo(0,0);let pill=document.querySelector('.modeWrap');if(pill)pill.style.display=(id==='pageHome')?'block':'none';let pe=document.getElementById('pageEdit');if(pe&&id==='pageEdit')pe.classList.toggle('storyMode',type==='story');}
function goBack(){let o=document.querySelector('.fullPage.on');if(o){o.classList.remove('on');return;}if(document.getElementById('pageEdit')?.classList.contains('on')){showPage('pageHome');return;}if(document.getElementById('pageUpload')?.classList.contains('on')){showPage(type==='post'?'pageHome':'pageEdit');return;}history.back();}
function _pushHist(){try{history.pushState(null,'');}catch(e){}}

function setMode(m){
  type=m;
  document.querySelectorAll('#modePill button').forEach(b=>{let on=b.dataset.mode===m;b.classList.toggle('on',on);b.style.background=on?'#fff':'#222';b.style.color=on?'#000':'#fff';});
  let t=document.getElementById('homeTitle');if(t)t.innerText=m==='story'?'New story':m==='reels'?'New reel':'New post';
  let prev=document.getElementById('galPreview');let row=document.getElementById('storyTopRow');let tools=document.querySelector('.pixoroTools');let side=document.getElementById('storySide');let bottom=document.getElementById('storyBottom');let upT=document.getElementById('uploadTitle');let shareBtn=document.getElementById('shareBtnPost');let pt=document.getElementById('pixoroStoryTop');let ps=document.getElementById('pixoroStorySide');let pb=document.getElementById('pixoroStoryBottom');let pe=document.getElementById('pageEdit');
  if(pe)pe.classList.toggle('storyMode',m==='story');
  if(m==='post'){if(prev)prev.style.aspectRatio=cropRatio==='free'?'auto':cropRatio;if(row)row.style.display='none';if(tools)tools.style.display='flex';if(side)side.style.display='none';if(bottom)bottom.style.display='none';if(pt)pt.style.display='none';if(ps)ps.style.display='none';if(pb)pb.style.display='none';if(upT)upT.innerText='New post';if(shareBtn)shareBtn.innerText='Share';}
  if(m==='story'){cropRatio='9/16';if(prev)prev.style.aspectRatio='9/16';if(row)row.style.display='flex';if(tools)tools.style.display='none';if(side)side.style.display='flex';if(bottom)bottom.style.display='flex';if(pt)pt.style.display='flex';if(ps)ps.style.display='flex';if(pb)pb.style.display='flex';if(upT)upT.innerText='Your story';if(shareBtn)shareBtn.innerText='Your story';}
  if(m==='reels'){cropRatio='9/16';if(prev)prev.style.aspectRatio='9/16';if(row)row.style.display='none';if(tools)tools.style.display='flex';if(side)side.style.display='none';if(bottom)bottom.style.display='none';if(pt)pt.style.display='none';if(ps)ps.style.display='none';if(pb)pb.style.display='none';if(upT)upT.innerText='New reel';if(shareBtn)shareBtn.innerText='Share reel';}
  let ptBox=document.getElementById('postTools'); if(ptBox) ptBox.style.display = (m==='post' && postFiles.length)?'block':'none';
  let cb=document.getElementById('cropBar'); if(cb) cb.style.display = postFiles.length?'block':'none';
}

function goSelectNext(){if(!file && !postFiles.length){toast('Photo Select Pannu da');document.getElementById('fileMulti')?.click();return;}syncCap();if(type==='post')showPage('pageUpload');else showPage('pageEdit');}
function handleStoryNext(){if(!file){toast('Photo Select Pannu da');return;}syncCap();if(type==='story')shareStory('story');else showPage('pageUpload');}
function openFull(id){document.getElementById(id)?.classList.add('on');}
function closeFull(){document.querySelectorAll('.fullPage.on').forEach(p=>p.classList.remove('on'));}

function toggleSound(e){
  e?.stopPropagation();
  let vids=['pvVid','editVid','upVidPost'].map(id=>document.getElementById(id)).filter(Boolean);
  let nowMuted=true;
  vids.forEach(v=>{v.muted=!v.muted; nowMuted=v.muted;});
  document.querySelectorAll('.soundBtn,.editSound').forEach(b=>b.classList.toggle('on',!nowMuted));
  let on=document.getElementById('soundOnIcon'), off=document.getElementById('soundOffIcon');
  if(on)on.style.display=nowMuted?'none':'grid'; if(off)off.style.display=nowMuted?'grid':'none';
  let on2=document.getElementById('soundOnIconEdit'), off2=document.getElementById('soundOffIconEdit');
  if(on2)on2.style.display=nowMuted?'none':'grid'; if(off2)off2.style.display=nowMuted?'grid':'none';
  let usb=document.getElementById('uploadSoundBtn'); if(usb)usb.innerText=nowMuted?'🔇':'🔊';
  toast(nowMuted?'Muted':'Unmuted 🔊');
}
function toggleUploadSound(e){toggleSound(e);}
function togglePreviewPlay(e){e?.stopPropagation();}
function tapPreviewPlay(e){}
function togglePlay(e){e?.stopPropagation();let v=document.getElementById('editVid');if(v&&v.paused)v.play();else if(v)v.pause();}
function tapOvText(e){e?.stopPropagation();openFull('pageTextFull');}
function tapSticker(e){e?.stopPropagation();}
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
function setFilter(f){curFilter=f==='none'?'none':f;applyAllFilters();renderFilterThumbs();}

// CROP - 2 size + zoom/move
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

// FILTER THUMBS - Photo oda kaatum da
function renderFilterThumbs(){
  let box=document.getElementById('filterThumbs'); if(!box||!url)return;
  box.innerHTML=FILTERS.map((item,i)=>`
    <div class="fThumb ${item.f===curFilter?'sel':''}" onclick="pickFilter(${i},this)">
      <img src="${url}" style="filter:${item.f}">
      <span>${item.name}</span>
    </div>`).join('');
}
function pickFilter(i,el){
  curFilter=FILTERS[i].f;
  document.querySelectorAll('.fThumb').forEach(b=>b.classList.remove('sel'));
  if(el)el.classList.add('sel');
  document.querySelectorAll('.fBtn').forEach(b=>b.classList.remove('sel'));
  applyAllFilters();
}

// MULTI PHOTO
function handleFiles(files){
  if(!files||!files.length)return;
  Array.from(files).forEach(f=>postFiles.push(f));
  showPostPhoto(postFiles.length-1);
  toast(postFiles.length+' Photo vandhuduchu da 🔥');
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
  if(kind==='video'){if(img)img.style.display='none';if(vid){vid.style.display='block';vid.src=url;vid.muted=true;vid.play().catch(()=>{});}}
  else{if(vid)vid.style.display='none';if(img){img.style.display='block';img.src=url;}}
  if(empty)empty.style.display='none';
  let top=document.getElementById('pvTop');if(top)top.style.display='flex';
  let eImg=document.getElementById('editImg');if(eImg&&kind==='image')eImg.src=url;
  let eVid=document.getElementById('editVid');if(eVid&&kind==='video'){eVid.src=url;eVid.muted=true;eVid.play().catch(()=>{});}
  let up=document.getElementById('upImgPost');if(up&&kind==='image')up.src=url;
  let uv=document.getElementById('upVidPost');if(uv&&kind==='video'){uv.src=url;uv.muted=true;uv.play().catch(()=>{});}
  let usb=document.getElementById('uploadSoundBtn'); if(usb){usb.style.display=kind==='video'?'grid':'none'; usb.innerText='🔇';}
  let tools=document.getElementById('postTools'); if(tools)tools.style.display='block';
  let cb=document.getElementById('cropBar'); if(cb)cb.style.display='block';
  applyAllFilters(); renderPostThumbs(); renderFilterThumbs(); applyCrop();
}
function setPostFilter(f,btn){
  curFilter=f;
  document.querySelectorAll('.fBtn').forEach(b=>b.classList.remove('sel'));
  if(btn)btn.classList.add('sel');
  applyAllFilters(); renderFilterThumbs();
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
function setBg(c){bgColor=c;applyAllFilters();toast('Background maariyachu da');}

function searchSong(v){}
function confirmTextFull(){text=document.getElementById('tfInput')?.value||'';let o=document.getElementById('ovText');if(o){o.innerText=text;o.style.display=text?'block':'none';}closeFull();}
function removeTextFull(){text='';let o=document.getElementById('ovText');if(o)o.style.display='none';closeFull();}
function removeText(){activeStickers=[];}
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
function startVoice(b){toast('Recording...');}
function stopVoice(){toast('Voice stopped');}
function searchRealSticker(v){}
function addRealSticker(t){toast(t);}
function pickSticker(t){toast(t);}
function seekVideo(v){}
function cutAtCurrent(){toast('Cut');}
function splitClip(){toast('Split');}
function deleteClip(){toast('Delete');}
function promptLoc(){let el=document.getElementById('locInput');if(el){el.focus();el.select();}else{toast('Location type pannu da');}}
function clearLoc(e){e?.stopPropagation();loc='';let a=document.getElementById('locVal');if(a)a.innerText='';let b=document.getElementById('locInput');if(b)b.value='';}
function promptTag(){let el=document.getElementById('tagInput');if(el){el.focus();el.select();}else{toast('Tag type pannu da');}}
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
  if(!url||!file){toast('Photo / Video Select Pannu');return;}
  if(uploading)return;uploading=true;toast('Story Uploading...');
  try{
    let supa=getSupa();if(!supa)throw new Error('Supabase connect aagala');
    let {data:{session}}=await supa.auth.getSession();if(!session){location.href='./login.html';return;}
    let MEID=pixoroMeId(session);let ME=await pixoroMeName2(session);
    let blob=file;if(kind!=='video')blob=await makeCompressedBlob();
    let ext=kind==='video'?'mp4':'jpg'; let ctype=kind==='video'?'video/mp4':'image/jpeg';
    let fn=MEID+'/'+Date.now()+'.'+ext;
    let up=await supa.storage.from('stories').upload(fn,blob,{contentType:ctype});
    if(up.error)up=await supa.storage.from('posts').upload(fn,blob,{contentType:ctype});
    if(up.error)throw new Error(up.error.message);
    let publicUrl=supa.storage.from('stories').getPublicUrl(fn).data.publicUrl;
    let expires=new Date(Date.now()+86400000).toISOString();
    let {error}=await supa.from('stories').insert({user_id:MEID,username:ME,media_url:publicUrl,image_url:publicUrl,media_type:kind,caption:captionVal||'',expires_at:expires});
    if(error)throw new Error(error.message);
    toast('Story Uploaded 🔥');uploading=false;
    setTimeout(()=>location.href='./index.html?v=1390',800);
  }catch(e){uploading=false;toast('Story Error: '+e.message);}
}

async function saveToServer(isDraft){
  let supa=getSupa();if(!supa)throw new Error('Supabase connect aagala');
  let {data:{session}}=await supa.auth.getSession();if(!session){location.href='./login.html';return false;}
  let MEID=pixoroMeId(session);let ME=await pixoroMeName2(session);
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
  if(!file && !postFiles.length){toast('Photo Add Pannu');return;}
  uploading=true;
  let bar=document.getElementById('progressBar'), box=document.getElementById('progressBox'), txt=document.getElementById('progressText');
  if(box)box.style.display='block'; if(txt)txt.style.display='block';
  let p=0;
  let int=setInterval(()=>{p+=15;if(p>90)p=90;if(bar)bar.style.width=p+'%';if(txt)txt.innerText=p+'%';},120);
  try{
    await saveToServer(false);
    clearInterval(int); if(bar)bar.style.width='100%'; if(txt)txt.innerText='100%';
    toast('Uploaded 🔥'); setTimeout(()=>location.href='./index.html?v=1390',900);
  }catch(e){clearInterval(int);toast('Error: '+e.message);}
  uploading=false;
}

async function saveDraftAndBack(){try{await saveToServer(true);toast('Draft Saved');}catch(e){toast('Draft Error: '+e.message);}showPage('pageHome');}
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
  document.getElementById('pvEmpty')?.addEventListener('click',()=>document.getElementById('fileMulti')?.click());
  _pushHist();showPage('pageHome');renderMedia();setMode('post');cleanCreatePage();
});
console.log('PIXORO CREATE v1390 CORRECT LOADED');
