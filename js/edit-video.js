let trimStart=0,trimEnd=15,trimDur=15,curSpeed=1,curVol=1;
let trimClips=[];
function fmtT(s){
s=Math.max(0,Math.floor(s||0));
return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
}
function evVideo(){
return document.getElementById('evVid');
}
function showToast(m){
let t=document.getElementById('toast');
if(!t)return;
t.innerText=m;
t.style.display='block';
setTimeout(()=>t.style.display='none',1500);
}
function openFull(id){
let e=document.getElementById(id);
if(!e)return;
e.classList.add('show');
e.style.display='flex';
}
function closeFull(){
document.querySelectorAll('.fullPage').forEach(x=>{
x.classList.remove('show');
x.style.display='none';
});
}
function makeDraggable(d){
let sx=0,sy=0,ox=0,oy=0;
d.style.touchAction='none';
d.style.cursor='grab';
d.onpointerdown=e=>{
sx=e.clientX;
sy=e.clientY;
ox=d.offsetLeft;
oy=d.offsetTop;
try{d.setPointerCapture(e.pointerId)}catch(err){}
};
d.onpointermove=e=>{
if(!sx)return;
d.style.left=(ox+e.clientX-sx)+'px';
d.style.top=(oy+e.clientY-sy)+'px';
};
d.onpointerup=()=>{sx=0;};
d.ondblclick=()=>d.remove();
}
function captureTrimThumb(){
let v=evVideo();
let th=document.getElementById('trimThumb');
if(!v||!th||!v.videoWidth)return;
try{
let c=document.createElement('canvas');
c.width=320;
c.height=180;
c.getContext('2d').drawImage(v,0,0,320,180);
th.src=c.toDataURL('image/jpeg',0.7);
}catch(e){}
}
function setPlayBtn(){
let v=evVideo();
let b=document.getElementById('evPlayBtn');
if(!b||!v)return;
if(v.paused){
b.classList.remove('playing');
b.innerHTML='<svg viewBox="0 0 24 24" fill="white"><path d="M7 4 L19 12 L7 20 Z"/></svg>';
}else{
b.classList.add('playing');
b.innerHTML='<svg viewBox="0 0 24 24" fill="white"><path d="M7 4 V20"/><path d="M17 4 V20"/></svg>';
}
}
function buildEvRuler(){
let inner=document.getElementById('evRulerInner');
let strip=document.getElementById('trimStrip');
if(!inner||!strip||!trimDur)return;
inner.innerHTML='';
let totalW=strip.scrollWidth||strip.clientWidth||300;
for(let t=0;t<=trimDur;t+=2.5){
let s=document.createElement('span');
s.innerText=(t%1===0?t.toFixed(0):t)+'s';
s.style.left=((t/trimDur)*totalW)+'px';
s.style.position='absolute';
s.style.transform='translateX(-50%)';
inner.appendChild(s);
}
inner.style.width=totalW+'px';
}
function updateTrimUI(){
let strip=document.getElementById('trimStrip');
if(!strip)return;
if(!trimDur||trimDur<=0)trimDur=15;
let v=evVideo();
if(v&&strip.scrollWidth>strip.clientWidth){
let max=strip.scrollWidth-strip.clientWidth;
let want=(v.currentTime||0)/trimDur*max;
if(!v.paused||strip.dataset.drag!=='1')strip.scrollLeft=want;
}
let ruler=document.getElementById('evRulerInner');
if(ruler&&strip)ruler.style.transform='translateX('+(-strip.scrollLeft)+'px)';
let a=document.getElementById('trimStartTxt');
let b=document.getElementById('trimEndTxt');
let c=document.getElementById('trimDurTxt');
if(a)a.innerText=fmtT(trimStart);
if(b)b.innerText=fmtT(trimEnd);
if(c)c.innerText=fmtT(Math.max(0,trimEnd-trimStart));
setPlayBtn();
}
function initTrimDrag(){
let strip=document.getElementById('trimStrip');
if(!strip||strip.dataset.init)return;
strip.dataset.init='1';
strip.addEventListener('scroll',()=>{
let ruler=document.getElementById('evRulerInner');
if(ruler)ruler.style.transform='translateX('+(-strip.scrollLeft)+'px)';
if(strip.dataset.drag!=='1')return;
let v=evVideo();
if(!v)return;
let max=strip.scrollWidth-strip.clientWidth;
if(max>0)v.currentTime=(strip.scrollLeft/max)*trimDur;
},{passive:true});
strip.addEventListener('touchstart',()=>{strip.dataset.drag='1';},{passive:true});
strip.addEventListener('touchend',()=>{strip.dataset.drag='';updateTrimUI();});
strip.addEventListener('mousedown',()=>{strip.dataset.drag='1';});
window.addEventListener('mouseup',()=>{strip.dataset.drag='';});
}
function onTrimReady(dur){
trimDur=dur&&dur>0?dur:15;
trimStart=0;
trimEnd=trimDur;
initTrimDrag();
updateTrimUI();
let v=evVideo();
if(v){
v.playbackRate=curSpeed;
v.ontimeupdate=()=>{
updateTrimUI();
if(v.currentTime>=trimEnd)v.currentTime=trimStart;
};
v.onplay=setPlayBtn;
v.onpause=setPlayBtn;
}
buildEvThumbs();
setTimeout(buildEvRuler,300);
}
function toggleEvPlay(e){
if(e)e.stopPropagation();
let v=evVideo();
if(!v)return;
if(v.paused)v.play().catch(()=>{});
else v.pause();
setTimeout(setPlayBtn,50);
}
function buildEvThumbs(){
let main=evVideo();
let box=document.getElementById('trimStrip');
if(!main||!box||!main.src||box.dataset.thumbs==='1')return;
box.dataset.thumbs='1';
box.querySelectorAll('img[data-th]').forEach(i=>i.remove());
let tv=document.createElement('video');
tv.muted=true;
tv.playsInline=true;
tv.preload='auto';
tv.src=main.src;
let frames=[0.05,0.2,0.35,0.5,0.65,0.8,0.95];
let i=0;
tv.onloadedmetadata=()=>{
tv.currentTime=tv.duration*frames[0];
};
tv.onseeked=()=>{
try{
let c=document.createElement('canvas');
c.width=160;
c.height=90;
c.getContext('2d').drawImage(tv,0,0,160,90);
let img=document.createElement('img');
img.dataset.th='1';
img.src=c.toDataURL('image/jpeg',0.7);
img.style.cssText='height:42px;width:64px;object-fit:cover;flex-shrink:0';
box.appendChild(img);
}catch(e){}
i++;
if(i<frames.length)tv.currentTime=tv.duration*frames[i];
else{
tv.removeAttribute('src');
tv.load();
updateTrimUI();
buildEvRuler();
}
};
}
function toggleSpeedPop(){
let p=document.getElementById('speedPop');
let t=document.getElementById('speedTile');
if(!p)return;
let show=p.style.display!=='flex';
p.style.display=show?'flex':'none';
if(t)t.classList.toggle('sel',show);
}
function setSpeed(s,btn){
curSpeed=s;
document.querySelectorAll('#speedPop .fBtn').forEach(b=>{
b.classList.toggle('sel',parseFloat(b.dataset.speed)===s);
});
if(btn)btn.classList.add('sel');
let v=evVideo();
if(v)v.playbackRate=s;
let p=document.getElementById('speedPop');
if(p)p.style.display='none';
let t=document.getElementById('speedTile');
if(t)t.classList.remove('sel');
showToast('Speed '+s+'x');
}
function toggleInnerSound(btn){
let v=evVideo();
if(!v)return;
v.muted=!v.muted;
curVol=v.muted?0:1;
document.querySelectorAll('.soundBtn,.editSound,#soundTile').forEach(b=>b.classList.toggle('on',!v.muted));
let sb=document.getElementById('innerSoundBtn');
if(sb)sb.classList.toggle('on',!v.muted);
showToast(v.muted?'Sound OFF':'Sound ON');
}
function setVol(vv,btn){toggleInnerSound(btn);}
function openAudioSheet(){toggleInnerSound();}
function addTextTool(){
let t=prompt('Text podu da');
if(!t)return;
let d=document.createElement('div');
d.innerText=t;
d.style.cssText='position:absolute;left:20px;top:60px;color:#fff;font-size:22px;font-weight:800;text-shadow:0 2px 8px #000;z-index:99';
let gp=document.getElementById('evWrap')||evVideo().parentNode;
if(!gp)return;
gp.style.position='relative';
gp.appendChild(d);
makeDraggable(d);
showToast('Text add aayiduchu');
}
function openStickerSheet(){
let s=prompt('Sticker emoji podu da');
if(!s)return;
let d=document.createElement('div');
d.innerText=s;
d.style.cssText='position:absolute;left:60px;top:120px;font-size:40px;z-index:99';
let gp=document.getElementById('evWrap')||evVideo().parentNode;
if(!gp)return;
gp.style.position='relative';
gp.appendChild(d);
makeDraggable(d);
}
function removeBg(){showToast('Background remove aagudhu...');}
function startVoice(){showToast('Voice recording start');}
function setCoverFromTrim(){
let v=evVideo();
if(!v||!v.videoWidth)return null;
let c=document.createElement('canvas');
c.width=v.videoWidth;
c.height=v.videoHeight;
c.getContext('2d').drawImage(v,0,0);
return c.toDataURL('image/jpeg',0.82);
}
function cutAtCurrent(){
let v=evVideo();
if(!v)return;
trimEnd=v.currentTime||trimEnd;
updateTrimUI();
showToast('Cut pannita da ✂️');
}
function splitClip(){
let v=evVideo();
if(!v)return;
let mid=v.currentTime||((trimStart+trimEnd)/2);
trimClips.push({start:trimStart,end:mid},{start:mid,end:trimEnd});
trimStart=mid;
updateTrimUI();
showToast('Split pannita da ✂️');
}
function deleteClip(){
trimStart=0;
trimEnd=trimDur;
trimClips=[];
let v=evVideo();
if(v)v.currentTime=0;
updateTrimUI();
showToast('Delete pannita da 🗑️');
}
function seekVideo(p){
let v=evVideo();
if(!v||!trimDur)return;
v.currentTime=(+p/100)*trimDur;
updateTrimUI();
}
function closeInnerEdit(){
let v=evVideo();
if(v)try{v.pause();}catch(e){}
let p=document.getElementById('speedPop');
if(p)p.style.display='none';
closeFull();
let e=document.getElementById('editVid');
if(e&&e.src)e.play().catch(()=>{});
}
function openInnerEdit(){
['editVid','pvVid'].forEach(id=>{
let x=document.getElementById(id);
if(x)try{x.pause();}catch(e){}
});
let box=document.getElementById('trimStrip');
if(box){
delete box.dataset.thumbs;
box.querySelectorAll('img[data-th]').forEach(i=>i.remove());
box.scrollLeft=0;
}
let evImg=document.getElementById('evImg');
let evVid=document.getElementById('evVid');
let src='';
if(typeof url!=='undefined'&&url)src=url;
if(!src){
let a=document.getElementById('editVid');
if(a&&a.src)src=a.src;
}
if(!src){
let a=document.getElementById('pvVid');
if(a&&a.src)src=a.src;
}
if(!src&&evVid&&evVid.src)src=evVid.src;
let isVid=false;
if(typeof kind!=='undefined'&&kind==='video')isVid=true;
if(!src)isVid=false;
let probe=document.createElement('video');
if(src&&probe.canPlayType('video/mp4'))isVid=true;
if(evImg&&src&&!isVid){
evImg.style.display='block';
evImg.src=src;
let th=document.getElementById('trimThumb');
if(th)th.src=src;
}
if(evVid&&src&&isVid){
evVid.style.display='block';
if(evImg)evImg.style.display='none';
evVid.src=src;
evVid.loop=true;
evVid.playsInline=true;
evVid.muted=false;
evVid.volume=1;
evVid.playbackRate=curSpeed;
let sb=document.getElementById('innerSoundBtn');
if(sb)sb.classList.add('on');
evVid.onloadedmetadata=()=>{
onTrimReady(evVid.duration);
captureTrimThumb();
buildEvThumbs();
setPlayBtn();
};
evVid.onplay=setPlayBtn;
evVid.onpause=setPlayBtn;
evVid.play().catch(()=>{
evVid.muted=true;
evVid.play().catch(()=>{});
});
}
openFull('pageEditVideoFull');
setTimeout(()=>{
initTrimDrag();
updateTrimUI();
captureTrimThumb();
if(evVid&&evVid.duration)onTrimReady(evVid.duration);
buildEvThumbs();
setPlayBtn();
buildEvRuler();
},80);
}
function loadNewVideo(e){
let f=e.target.files[0];
if(!f)return;
let v=evVideo();
if(!v)return;
let box=document.getElementById('trimStrip');
if(box){
delete box.dataset.thumbs;
box.innerHTML='';
}
v.src=URL.createObjectURL(f);
v.loop=true;
v.onloadedmetadata=()=>{
onTrimReady(v.duration);
v.play().catch(()=>{});
};
showToast('Video load aayiduchu 🔥');
}
document.addEventListener('DOMContentLoaded',()=>{
initTrimDrag();
let v=evVideo();
if(v){
v.addEventListener('loadedmetadata',()=>onTrimReady(v.duration));
v.addEventListener('timeupdate',updateTrimUI);
v.addEventListener('play',setPlayBtn);
v.addEventListener('pause',setPlayBtn);
}
window.addEventListener('resize',updateTrimUI);
});
console.log('PIXORO EDIT-VIDEO v1408 FINAL LOADED');
