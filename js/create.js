/* PIXORO v1409 - FULL FIXED */
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const LS={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set:(k,v)=>localStorage.setItem(k,JSON.stringify(v))};
const toastEl=$('#toast');
function toast(m){if(!toastEl)return;toastEl.textContent=m;toastEl.classList.add('show');clearTimeout(toastEl._t);toastEl._t=setTimeout(()=>toastEl.classList.remove('show'),1600)}
const ICO={
back:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>',
close:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
check:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
play:'<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
pause:'<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>',
volOn:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z" fill="currentColor" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
volOff:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z" fill="currentColor" stroke="none"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/></svg>',
mic:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M12 19v3"/></svg>',
music:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
search:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
download:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/></svg>',
share:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4"/><path d="m15.4 6.5-6.8 4"/></svg>',
cap:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7V5a2 2 0 0 1 2-2h2"/><path d="M16 3h2a2 2 0 0 1 2 2v2"/><path d="M4 17v2a2 2 0 0 0 2 2h2"/><path d="M16 21h2a2 2 0 0 0 2-2v-2"/><rect x="8" y="9" width="8" height="6" rx="1"/></svg>',
preset:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 2v4"/><path d="M12 18v4"/><path d="M4.9 4.9l2.8 2.8"/><path d="M16.3 16.3l2.8 2.8"/><path d="M2 12h4"/><path d="M18 12h4"/><path d="M4.9 19.1l2.8-2.8"/><path d="M16.3 7.7l2.8-2.8"/></svg>',
crop:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/></svg>',
magic:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/></svg>',
filter:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 4h16"/><path d="M7 12h10"/><path d="M10 20h4"/></svg>',
font:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><text x="12" y="18" font-size="16" font-weight="800" text-anchor="middle" fill="currentColor" stroke="none">Aa</text></svg>',
trash:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>',
cut:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9"/><path d="M14.5 14.5 20 20"/><path d="M8.1 8.1 12 12"/></svg>',
speed:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 15a7 7 0 1 1 7-7"/><path d="M12 8v4l3 2"/></svg>',
vol:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M11 5 6 9H2v6h4l5 4V5z" fill="currentColor" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>',
sun:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.9 4.9 1.4 1.4"/><path d="m17.7 17.7 1.4 1.4"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m4.9 19.1 1.4-1.4"/><path d="m17.7 6.3 1.4-1.4"/></svg>',
contrast:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none"/></svg>',
drop:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.7s6.5 7 6.5 11.3a6.5 6.5 0 0 1-13 0C5.5 9.7 12 2.7 12 2.7z"/></svg>'
};
/* FIX 1 - MISSING ICONS ADD PANNITEN */
ICO.thermo='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M14 14.8V3.5a2 2 0 0 0-4 0v11.3a4 4 0 1 0 4 0z"/><path d="M12 18a2 2 0 1 0 0-4"/></svg>';
ICO.circle='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg>';
/* FIX 2 - STICKER SVG MAP */
const STICK_SVG={smile:'😊',heart:'❤️',fire:'🔥',star:'⭐',cat:'🐱',dog:'🐶',flower:'🌸',crown:'👑',cool:'😎',party:'🎉',kiss:'😘',devil:'😈'};
const FILTERS=[
{n:'Original',f:'none'},{n:'Cinematic',f:'contrast(1.15) saturate(1.2) brightness(.95) sepia(.15)'},{n:'Vivid',f:'saturate(1.7) contrast(1.15)'},{n:'Warm',f:'sepia(.35) saturate(1.2)'},{n:'Cool',f:'hue-rotate(180deg) saturate(1.1)'},{n:'B&W',f:'grayscale(1) contrast(1.1)'},{n:'Vintage',f:'sepia(.5) contrast(.95) brightness(1.05)'},{n:'Neon',f:'saturate(2) contrast(1.3) hue-rotate(-15deg)'},{n:'Soft',f:'brightness(1.1) saturate(.85) contrast(.95)'},{n:'Golden',f:'sepia(.45) saturate(1.4) brightness(1.05)'}];
const STICKERS=['smile','heart','fire','star','cat','dog','flower','crown','cool','party','kiss','devil'];
const PRESETS=[{n:'Cinematic',desc:'Movie look',f:'contrast(1.15) saturate(1.2)'},{n:'Clean',desc:'Bright & clear',f:'brightness(1.08) saturate(1.05)'},{n:'Moody',desc:'Dark vibe',f:'brightness(.85) contrast(1.2) saturate(.9)'},{n:'Vintage',desc:'Old film',f:'sepia(.5) contrast(.95)'},{n:'Pop',desc:'Color pop',f:'saturate(1.8) contrast(1.2)'}];
const ADJS=[
{k:'brightness',label:'Brightness',icon:ICO.sun,min:-60,max:60,def:0,unit:'%'},
{k:'contrast',label:'Contrast',icon:ICO.contrast,min:-60,max:60,def:0,unit:'%'},
{k:'saturation',label:'Saturation',icon:ICO.drop,min:-80,max:80,def:0,unit:'%'},
{k:'warmth',label:'Warmth',icon:ICO.thermo,min:-60,max:60,def:0,unit:''},
{k:'tint',label:'Tint',icon:ICO.drop,min:-60,max:60,def:0,unit:''},
{k:'vignette',label:'Vignette',icon:ICO.circle,min:0,max:100,def:0,unit:'%'},
{k:'clarity',label:'Clarity',icon:ICO.contrast,min:-50,max:50,def:0,unit:''},
{k:'sharpness',label:'Sharpness',icon:ICO.sun,min:0,max:100,def:0,unit:'%'}];
const AUDIOS=[
{n:'Trending - Tamil Beat',t:'15s • Trending',icon:ICO.music},
{n:'Chill LoFi',t:'30s • Chill',icon:ICO.music},
{n:'Mass Intro BGM',t:'12s • Mass',icon:ICO.music},
{n:'Love Feel BGM',t:'20s • Love',icon:ICO.music},
{n:'Voiceover',t:'Record your voice',icon:ICO.mic}];
const TOOLS=[
{id:'audio',label:'Audio',icon:ICO.music},
{id:'text',label:'Text',icon:ICO.font},
{id:'stickers',label:'Stickers',icon:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="10" r="1.2" fill="currentColor" stroke="none"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0"/></svg>'},
{id:'edit',label:'Edit',icon:ICO.preset},
{id:'filters',label:'Filters',icon:ICO.filter},
{id:'captions',label:'Captions',icon:ICO.cap},
{id:'adjust',label:'Adjust',icon:ICO.sun},
{id:'crop',label:'Crop',icon:ICO.crop},
{id:'speed',label:'Speed',icon:ICO.speed}];
const MEDIAS=LS.get('pixoro.create.medias',[]);
let curMedia=null,curMode='reels',curTrim={s:0,e:1},playing=false,muted=false,curFilter='Original',adjustVals={},curText=null,texts=[],stickers=[],selectedClip=0,clips=[],curAudio=null,trimMode='trim',isRecording=false,mediaRecorder=null,audioChunks=[],selectedRatio='9:16',selectedPreset=null,searchQ='',textDraft={txt:'',font:'Inter',color:'#fff',size:28,bold:true,anim:'none',bg:'none'},captionDraft={on:true,style:'pop',color:'#fff'},captions=[];
function saveMedias(){LS.set('pixoro.create.medias',MEDIAS)}
function getSupa(){try{return window.supabaseClient||window.supabase||null}catch(e){return null}}
function setTopbar(){
const b=$('#backBtn');if(b)b.innerHTML=ICO.back;const x=$('#closeBtn');if(x)x.innerHTML=ICO.close;
const nb=$('#nextTopBtn');if(nb)nb.innerHTML='Next '+ICO.check;
const pb=$('#playBigBtn');if(pb)pb.innerHTML=ICO.play;
const mb=$('#muteBtn');if(mb)mb.innerHTML=ICO.volOff;}
function renderTools(){
const row=$('#toolRow');if(!row)return;row.innerHTML=TOOLS.map(t=>`<button class="tool-btn" data-tool="${t.id}"><span class="tool-ico">${t.icon}</span><span>${t.label}</span></button>`).join('');
row.querySelectorAll('.tool-btn').forEach(b=>b.onclick=()=>openTool(b.dataset.tool));
const eb=$('#editOpenBtn');if(eb)eb.onclick=()=>openEditSheet();
const nb=$('#nextBottomBtn');if(nb)nb.onclick=()=>openSaveSheet();}
function renderClips(){
const row=$('#clipRow');if(!row)return;if(!clips.length)clips=[{name:'Clip 1',dur:curMedia?.duration||0,start:0,end:curMedia?.duration||0}];
row.innerHTML=clips.map((c,i)=>`<button class="clip-chip ${i===selectedClip?'active':''}" data-i="${i}">${c.name}<small>${Math.round(c.dur||0)}s</small></button>`).join('');
row.querySelectorAll('.clip-chip').forEach(b=>b.onclick=()=>{selectedClip=+b.dataset.i;renderClips();syncTrimFromClip();});
const add=$('#addClipBtn');if(add)add.onclick=()=>{const f=document.createElement('input');f.type='file';f.accept='video/*';f.onchange=e=>{const file=e.target.files[0];if(!file)return;const url=URL.createObjectURL(file);const v2=document.createElement('video');v2.src=url;v2.onloadedmetadata=()=>{clips.push({name:'Clip '+(clips.length+1),dur:v2.duration,start:0,end:v2.duration,url});renderClips();toast('Clip add aachu')}};f.click();};}
function syncTrimFromClip(){const c=clips[selectedClip];if(!c)return;curTrim={s:0,e:1};const s=$('#trimStart'),e=$('#trimEnd');if(s)s.value=0;if(e)e.value=100;applyTrimUI();}
function applyTrimUI(){
const v=$('#videoPreview');if(!v)return;
const dur=v.duration||1;const s=curTrim.s*dur,e=curTrim.e*dur;
const tl=$('#timeLabel');if(tl)tl.textContent=`${fmt(s)} / ${fmt(e)} • ${fmt(e-s)}`;
const pf=$('#progFill');if(pf)pf.style.width=(curTrim.s*100)+'%';
const th=$('#trimHandleL');if(th)th.style.left=(curTrim.s*100)+'%';
const th2=$('#trimHandleR');if(th2)th2.style.left=(curTrim.e*100)+'%';}
function fmt(s){if(!isFinite(s))s=0;const m=Math.floor(s/60),ss=Math.floor(s%60);return m+':'+String(ss).padStart(2,'0')}
function openSheet(id){const s=$('#'+id);if(s)s.classList.add('open')}
function closeSheet(id){const s=$('#'+id);if(s)s.classList.remove('open')}
function closeAllSheets(){$$('.sheet').forEach(s=>s.classList.remove('open'))}
function openTool(id){
closeAllSheets();
if(id==='audio')return openAudioSheet();
if(id==='text')return openTextSheet();
if(id==='stickers')return openStickerSheet();
if(id==='edit')return openEditSheet();
if(id==='filters')return openFilterSheet();
if(id==='captions')return openCaptionSheet();
if(id==='adjust')return openAdjustSheet();
if(id==='crop')return openCropSheet();
if(id==='speed')return openSpeedSheet();
openSheet(id+'Sheet');}
function openEditSheet(){
closeAllSheets();
const sheet=$('#editorSheet');if(!sheet)return;
$('#editorSheetTitle').textContent='Edit';
$('#editorSheetBody').innerHTML=`
<div class="ed-grid">
<button class="ed-item" data-a="trim"><span class="ed-ico">${ICO.cut}</span>Trim</button>
<button class="ed-item" data-a="split"><span class="ed-ico">${ICO.cut}</span>Split</button>
<button class="ed-item" data-a="speed"><span class="ed-ico">${ICO.speed}</span>Speed</button>
<button class="ed-item" data-a="volume"><span class="ed-ico">${ICO.vol}</span>Volume</button>
<button class="ed-item" data-a="filters"><span class="ed-ico">${ICO.filter}</span>Filters</button>
<button class="ed-item" data-a="adjust"><span class="ed-ico">${ICO.sun}</span>Adjust</button>
<button class="ed-item" data-a="crop"><span class="ed-ico">${ICO.crop}</span>Crop</button>
<button class="ed-item" data-a="presets"><span class="ed-ico">${ICO.preset}</span>Presets</button>
</div><div class="sheet-sep"></div>
<div class="adjust-list">${ADJS.map(a=>`<div class="adj-row"><span class="adj-ico">${a.icon}</span><div class="adj-main"><div class="adj-top"><span>${a.label}</span><b>${adjustVals[a.k]??a.def}${a.unit}</b></div><input type="range" min="${a.min}" max="${a.max}" value="${adjustVals[a.k]??a.def}" data-adj="${a.k}"></div></div>`).join('')}</div>
<div class="row2"><button class="btn-ghost" id="resetAdjBtn">Reset</button><button class="btn-primary" id="applyEditBtn">Apply</button></div>`;
sheet.classList.add('open');
sheet.querySelectorAll('.ed-item').forEach(b=>b.onclick=()=>{
const a=b.dataset.a;
if(a==='trim')return openTrimSheet();
if(a==='split')return splitClip();
if(a==='speed')return openSpeedSheet();
if(a==='volume')return openVolumeSheet();
if(a==='filters')return openFilterSheet();
if(a==='adjust')return openAdjustSheet();
if(a==='crop')return openCropSheet();
if(a==='presets')return openPresetSheet();});
sheet.querySelectorAll('[data-adj]').forEach(r=>r.oninput=e=>{adjustVals[e.target.dataset.adj]=+e.target.value;applyFilter();e.target.closest('.adj-row').querySelector('b').textContent=e.target.value+(ADJS.find(x=>x.k===e.target.dataset.adj).unit||'');});
const rb=$('#resetAdjBtn');if(rb)rb.onclick=()=>{adjustVals={};applyFilter();openEditSheet();toast('Reset panniten')};
const ab=$('#applyEditBtn');if(ab)ab.onclick=()=>{closeAllSheets();toast('Edit apply aachu')};
}
function openAudioSheet(){
closeAllSheets();const sheet=$('#editorSheet');if(!sheet)return;
$('#editorSheetTitle').textContent='Audio';
$('#editorSheetBody').innerHTML=`
<div class="search-box">${ICO.search}<input id="audioSearch" placeholder="Search music..." value="${searchQ}"></div>
<button class="audio-add" id="voiceBtn"><span>${ICO.mic}</span><div><b>Voiceover</b><small>Record your voice</small></div><span class="chev">›</span></button>
<button class="audio-add" id="uploadAudioBtn"><span>${ICO.music}</span><div><b>Upload Audio</b><small>From device</small></div><span class="chev">›</span></button>
<div class="sec-label">Trending Audio</div>
<div class="audio-list">${AUDIOS.filter(a=>a.n.toLowerCase().includes(searchQ.toLowerCase())).map((a,i)=>`<button class="audio-row" data-i="${i}"><span class="audio-ico">${a.icon}</span><div class="audio-meta"><b>${a.n}</b><small>${a.t}</small></div><span class="use-btn">Use</span></button>`).join('')}</div>`;
sheet.classList.add('open');
const si=$('#audioSearch');if(si)si.oninput=e=>{searchQ=e.target.value;openAudioSheet();};
sheet.querySelectorAll('.audio-row').forEach(b=>b.onclick=()=>{curAudio=AUDIOS[+b.dataset.i];toast('Audio select panniten: '+curAudio.n);closeAllSheets();});
const vb=$('#voiceBtn');if(vb)vb.onclick=()=>startVoiceover();
const ub=$('#uploadAudioBtn');if(ub)ub.onclick=()=>{const f=document.createElement('input');f.type='file';f.accept='audio/*';f.onchange=e=>{const file=e.target.files[0];if(!file)return;curAudio={n:file.name,t:'Uploaded'};toast('Audio upload aachu')};f.click();};}
async function startVoiceover(){
try{
const stream=await navigator.mediaDevices.getUserMedia({audio:true});
mediaRecorder=new MediaRecorder(stream);audioChunks=[];
mediaRecorder.ondataavailable=e=>audioChunks.push(e.data);
mediaRecorder.onstop=()=>{const blob=new Blob(audioChunks,{type:'audio/webm'});curAudio={n:'Voiceover',t:'Recorded',blob};toast('Voiceover save aachu')};
mediaRecorder.start();isRecording=true;toast('Recording... Tap again to stop');
$('#voiceBtn').onclick=()=>{mediaRecorder.stop();stream.getTracks().forEach(t=>t.stop());isRecording=false;toast('Recording stop')};
}catch(e){toast('Mic permission venum da')}}
function openTextSheet(){
closeAllSheets();const sheet=$('#editorSheet');if(!sheet)return;
$('#editorSheetTitle').textContent='Text';
$('#editorSheetBody').innerHTML=`
<textarea id="textInput" class="text-input" placeholder="Type something...">${textDraft.txt}</textarea>
<div class="sec-label">Font</div><div class="chip-row">${['Inter','Poppins','Playfair','Mono','Cursive'].map(f=>`<button class="chip ${textDraft.font===f?'active':''}" data-font="${f}">${f}</button>`).join('')}</div>
<div class="sec-label">Color</div><div class="color-row">${['#ffffff','#000000','#ffd700','#ff4d6d','#00e5ff','#7CFFB2','#ff8a00'].map(c=>`<button class="color-dot ${textDraft.color===c?'active':''}" data-color="${c}" style="background:${c}"></button>`).join('')}</div>
<div class="sec-label">Size</div><input type="range" id="textSize" min="18" max="64" value="${textDraft.size}">
<div class="row2"><button class="btn-ghost" id="clearTextBtn">Clear</button><button class="btn-primary" id="addTextBtn">Add Text</button></div>`;
sheet.classList.add('open');
sheet.querySelectorAll('[data-font]').forEach(b=>b.onclick=()=>{textDraft.font=b.dataset.font;openTextSheet()});
sheet.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{textDraft.color=b.dataset.color;openTextSheet()});
const ti=$('#textInput');if(ti)ti.oninput=e=>textDraft.txt=e.target.value;
const ts=$('#textSize');if(ts)ts.oninput=e=>textDraft.size=+e.target.value;
const cb=$('#clearTextBtn');if(cb)cb.onclick=()=>{textDraft.txt='';openTextSheet()};
const ab=$('#addTextBtn');if(ab)ab.onclick=()=>{if(!textDraft.txt.trim())return toast('Text type pannu da');texts.push({...textDraft});renderOverlays();closeAllSheets();toast('Text add aachu')};
}
function openStickerSheet(){
closeAllSheets();const sheet=$('#editorSheet');if(!sheet)return;
$('#editorSheetTitle').textContent='Stickers';
$('#editorSheetBody').innerHTML=`<div class="sticker-grid">${STICKERS.map(s=>`<button class="sticker-btn" data-s="${s}">${STICK_SVG[s]||'⭐'}</button>`).join('')}</div>`;
sheet.classList.add('open');
sheet.querySelectorAll('.sticker-btn').forEach(b=>b.onclick=()=>pickSticker(b.dataset.s));
}
function pickSticker(key){
const emoji=STICK_SVG[key]||'⭐';
stickers.push({emoji,x:50,y:40});renderOverlays();closeAllSheets();toast('Sticker add aachu '+emoji);}
function openFilterSheet(){
closeAllSheets();const sheet=$('#editorSheet');if(!sheet)return;
$('#editorSheetTitle').textContent='Filters';
$('#editorSheetBody').innerHTML=`<div class="filter-grid">${FILTERS.map(f=>`<button class="filter-card ${curFilter===f.n?'active':''}" data-f="${f.n}"><span class="f-prev" style="filter:${f.f}">A</span><b>${f.n}</b></button>`).join('')}</div>`;
sheet.classList.add('open');
sheet.querySelectorAll('.filter-card').forEach(b=>b.onclick=()=>{curFilter=b.dataset.f;applyFilter();openFilterSheet();toast(curFilter+' filter')});
}
function openCaptionSheet(){
closeAllSheets();const sheet=$('#editorSheet');if(!sheet)return;
$('#editorSheetTitle').textContent='Captions';
$('#editorSheetBody').innerHTML=`
<label class="toggle-row"><span>Auto Captions</span><input type="checkbox" id="capToggle" ${captionDraft.on?'checked':''}><span class="toggle"></span></label>
<div class="sec-label">Style</div><div class="chip-row">${['pop','classic','neon','typewriter'].map(s=>`<button class="chip ${captionDraft.style===s?'active':''}" data-cap="${s}">${s}</button>`).join('')}</div>
<textarea id="capInput" class="text-input" placeholder="Caption inga type pannu...">${captions.join('\n')}</textarea>
<button class="btn-primary full" id="saveCapBtn">Save Caption</button>`;
sheet.classList.add('open');
sheet.querySelectorAll('[data-cap]').forEach(b=>b.onclick=()=>{captionDraft.style=b.dataset.cap;openCaptionSheet()});
const cb=$('#saveCapBtn');if(cb)cb.onclick=()=>{captions=$('#capInput').value.split('\n').filter(Boolean);captionDraft.on=$('#capToggle').checked;renderOverlays();closeAllSheets();toast('Caption save aachu')};
}
function openAdjustSheet(){
closeAllSheets();const sheet=$('#editorSheet');if(!sheet)return;
$('#editorSheetTitle').textContent='Adjust';
$('#editorSheetBody').innerHTML=`<div class="adjust-list">${ADJS.map(a=>`<div class="adj-row"><span class="adj-ico">${a.icon}</span><div class="adj-main"><div class="adj-top"><span>${a.label}</span><b>${adjustVals[a.k]??a.def}${a.unit}</b></div><input type="range" min="${a.min}" max="${a.max}" value="${adjustVals[a.k]??a.def}" data-adj="${a.k}"></div></div>`).join('')}</div><div class="row2"><button class="btn-ghost" id="resetAdj2">Reset</button><button class="btn-primary" id="applyAdj2">Apply</button></div>`;
sheet.classList.add('open');
sheet.querySelectorAll('[data-adj]').forEach(r=>r.oninput=e=>{adjustVals[e.target.dataset.adj]=+e.target.value;applyFilter();e.target.closest('.adj-row').querySelector('b').textContent=e.target.value+(ADJS.find(x=>x.k===e.target.dataset.adj).unit||'');});
const r2=$('#resetAdj2');if(r2)r2.onclick=()=>{adjustVals={};applyFilter();openAdjustSheet()};
const a2=$('#applyAdj2');if(a2)a2.onclick=()=>{closeAllSheets();toast('Adjust apply aachu')};
}
function openCropSheet(){
closeAllSheets();const sheet=$('#editorSheet');if(!sheet)return;
$('#editorSheetTitle').textContent='Crop / Ratio';
$('#editorSheetBody').innerHTML=`<div class="sec-label">Aspect Ratio</div><div class="chip-row">${['9:16','1:1','4:5','16:9'].map(r=>`<button class="chip ${selectedRatio===r?'active':''}" data-ratio="${r}">${r}</button>`).join('')}</div><button class="btn-primary full" id="applyCrop">Apply Crop</button>`;
sheet.classList.add('open');
sheet.querySelectorAll('[data-ratio]').forEach(b=>b.onclick=()=>{selectedRatio=b.dataset.ratio;openCropSheet()});
const ac=$('#applyCrop');if(ac)ac.onclick=()=>{closeAllSheets();toast('Crop apply: '+selectedRatio)};
}
function openSpeedSheet(){
closeAllSheets();const sheet=$('#editorSheet');if(!sheet)return;
$('#editorSheetTitle').textContent='Speed';
$('#editorSheetBody').innerHTML=`<div class="chip-row">${[0.5,0.75,1,1.25,1.5,2].map(s=>`<button class="chip speed-chip" data-sp="${s}">${s}x</button>`).join('')}</div><p class="hint">Speed select pannu da</p>`;
sheet.classList.add('open');
sheet.querySelectorAll('.speed-chip').forEach(b=>b.onclick=()=>{const v=$('#videoPreview');if(v)v.playbackRate=+b.dataset.sp;toast('Speed: '+b.dataset.sp+'x');closeAllSheets()});
}
function openVolumeSheet(){
closeAllSheets();const sheet=$('#editorSheet');if(!sheet)return;
$('#editorSheetTitle').textContent='Volume';
$('#editorSheetBody').innerHTML=`<div class="adj-row"><span class="adj-ico">${ICO.vol}</span><div class="adj-main"><input type="range" id="volRange" min="0" max="100" value="100"></div></div><button class="btn-primary full" id="applyVol">Apply</button>`;
sheet.classList.add('open');
const av=$('#applyVol');if(av)av.onclick=()=>{const v=$('#videoPreview');if(v)v.volume=$('#volRange').value/100;closeAllSheets();toast('Volume set aachu')};
}
function openPresetSheet(){
closeAllSheets();const sheet=$('#editorSheet');if(!sheet)return;
$('#editorSheetTitle').textContent='Presets';
$('#editorSheetBody').innerHTML=`<div class="preset-list">${PRESETS.map((p,i)=>`<button class="preset-row" data-i="${i}"><div><b>${p.n}</b><small>${p.desc}</small></div><span class="chev">›</span></button>`).join('')}</div>`;
sheet.classList.add('open');
sheet.querySelectorAll('.preset-row').forEach(b=>b.onclick=()=>{selectedPreset=PRESETS[+b.dataset.i];const v=$('#videoPreview');if(v)v.style.filter=selectedPreset.f;toast(selectedPreset.n+' preset');closeAllSheets()});
}
function openTrimSheet(){
closeAllSheets();const sheet=$('#trimSheet');if(sheet)sheet.classList.add('open');applyTrimUI();}
function closeTrimSheet(){closeSheet('trimSheet')}
function splitClip(){
const v=$('#videoPreview');if(!v||!v.duration)return
  function splitClip(){
const v=$('#videoPreview');
if(!v||!v.duration)return;
let mid=v.currentTime;
clips.push({name:'Clip '+(clips.length+1),dur:v.duration,start:0,end:v.duration});
renderClips();
toast('Split pannita da');
}
function applyFilter(){
const v=$('#videoPreview');
if(!v)return;
let f=FILTERS.find(x=>x.n===curFilter);
let css=f?f.f:'none';
let b=adjustVals.brightness||0;
let c=adjustVals.contrast||0;
let s=adjustVals.saturation||0;
css+=' brightness('+(1+b/100)+') contrast('+(1+c/100)+') saturate('+(1+s/100)+')';
v.style.filter=css;
}
function renderOverlays(){
const box=$('#overlayBox');
if(!box)return;
box.innerHTML='';
texts.forEach(t=>{
let d=document.createElement('div');
d.innerText=t.txt;
d.style.cssText='position:absolute;left:20px;top:60px;color:'+t.color+';font-size:'+t.size+'px;font-weight:800;text-shadow:0 2px 8px #000';
box.appendChild(d);
});
stickers.forEach(s=>{
let d=document.createElement('div');
d.innerText=s.emoji;
d.style.cssText='position:absolute;left:'+s.x+'%;top:'+s.y+'%;font-size:40px';
box.appendChild(d);
});
captions.forEach(cap=>{
let d=document.createElement('div');
d.innerText=cap;
d.style.cssText='position:absolute;bottom:20px;left:10px;right:10px;text-align:center;color:#fff;font-weight:bold;text-shadow:0 2px 8px #000';
box.appendChild(d);
});
}
function togglePlay(){
const v=$('#videoPreview');
if(!v||!v.src){
$('#fileInput').click();
return;
}
if(v.paused)v.play().catch(()=>{});
else v.pause();
}
function toggleMute(){
const v=$('#videoPreview');
if(!v)return;
muted=!muted;
v.muted=muted;
let mb=$('#muteBtn');
if(mb)mb.innerHTML=muted?ICO.volOff:ICO.volOn;
}
function backHome(){
const v=$('#videoPreview');
if(v)v.pause();
toast('Home ku poren da');
}
function openSaveSheet(){
closeAllSheets();
const sheet=$('#saveSheet');
if(!sheet)return;
$('#saveBody').innerHTML='<button class="btn-primary full" onclick="toast(\'Save aayiduchu 🔥\');closeAllSheets()">Save Video</button><button class="btn-ghost full" onclick="toast(\'Share pannita da\');closeAllSheets()">Share</button>';
sheet.classList.add('open');
}
function initPixoro(){
setTopbar();
renderTools();
renderClips();
const pb=$('#playBigBtn');
if(pb)pb.onclick=togglePlay;
const mb=$('#muteBtn');
if(mb)mb.onclick=toggleMute;
const bb=$('#backBtn');
if(bb)bb.onclick=backHome;
const nb=$('#nextTopBtn');
if(nb)nb.onclick=openSaveSheet;
const fi=$('#fileInput');
if(fi)fi.onchange=e=>{
let f=e.target.files[0];
if(!f)return;
curMedia={url:URL.createObjectURL(f),duration:0};
let v=$('#videoPreview');
let img=$('#previewImg');
if(f.type.includes('video')){
v.style.display='block';
img.style.display='none';
v.src=curMedia.url;
v.onloadedmetadata=()=>{
clips=[{name:'Clip 1',dur:v.duration,start:0,end:v.duration}];
renderClips();
v.play().catch(()=>{});
};
}else{
img.style.display='block';
v.style.display='none';
img.src=curMedia.url;
}
toast('Video select pannita da');
};
const ts=$('#trimStart');
const te=$('#trimEnd');
if(ts)ts.oninput=e=>{curTrim.s=e.target.value/100;applyTrimUI();};
if(te)te.oninput=e=>{curTrim.e=e.target.value/100;applyTrimUI();};
const v=$('#videoPreview');
if(v){
v.ontimeupdate=()=>{
applyTrimUI();
let pb2=$('#playBigBtn');
if(pb2)pb2.innerHTML=v.paused?ICO.play:ICO.pause;
};
}
}
document.addEventListener('DOMContentLoaded',initPixoro);
