/* PIXORO EDIT-VIDEO JS v1410 FULL da */
function evVideo(){
return document.getElementById('evVid');
}
function evImgEl(){
return document.getElementById('evImg');
}
function evToast(m){
let t=document.getElementById('toast');
if(t){
t.innerText=m;
t.classList.add('show');
setTimeout(()=>t.classList.remove('show'),1600);
}else if(typeof showToast==='function'){
showToast(m);
}else if(typeof toast==='function'){
toast(m);
}
}
function evFmt(s){
if(!s||isNaN(s))s=0;
let m=Math.floor(s/60);
let sec=Math.floor(s%60);
return m+':'+String(sec).padStart(2,'0');
}
function openInnerEdit(){
let f=document.getElementById('pageEditVideoFull');
if(f)f.classList.add('show');
let src=document.getElementById('editVid');
let dst=evVideo();
let img=evImgEl();
let eimg=document.getElementById('editImg');
if(src&&(src.src||src.currentSrc)){
dst.src=src.currentSrc||src.src;
if(img)img.style.display='none';
dst.style.display='block';
}else if(eimg&&eimg.src){
if(img){img.src=eimg.src;img.style.display='block';}
dst.style.display='none';
}
buildEvRuler();
renderTrimThumbs();
setPlayBtn(false);
evToast('Trim da');
}
function closeInnerEdit(){
let f=document.getElementById('pageEditVideoFull');
if(f)f.classList.remove('show');
let v=evVideo();
if(v)v.pause();
setPlayBtn(false);
}
function setPlayBtn(playing){
let b=document.getElementById('evPlayBtn');
if(!b)return;
b.innerHTML=playing
?'<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><path d="M8 5v14M16 5v14"/></svg>'
:'<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><path d="M7 4l13 8-13 8V4z"/></svg>';
b.classList.toggle('playing',playing);
}
function toggleEvPlay(e){
if(e)e.stopPropagation();
let v=evVideo();
if(!v||(!v.src&&!v.currentSrc)){
evToast('Video illa da');
return;
}
if(v.paused){
v.play().catch(()=>{});
}else{
v.pause();
}
}
function buildEvRuler(){
let v=evVideo();
let inner=document.getElementById('evRulerInner');
if(!inner)return;
inner.innerHTML='';
let dur=(v&&v.duration)?v.duration:15;
for(let t=0;t<=dur;t+=1){
let s=document.createElement('span');
s.style.left=(t*28)+'px';
s.innerText=evFmt(t);
inner.appendChild(s);
}
let st=document.getElementById('trimStartTxt');
let en=document.getElementById('trimEndTxt');
let du=document.getElementById('trimDurTxt');
if(st)st.innerText='0:00';
if(en)en.innerText=evFmt(dur);
if(du)du.innerText=evFmt(dur);
}
function renderTrimThumbs(){
let strip=document.getElementById('trimStrip');
let v=evVideo();
if(!strip)return;
strip.querySelectorAll('img[data-th]').forEach(e=>e.remove());
let dur=(v&&v.duration)?v.duration:15;
let count=Math.max(3,Math.floor(dur));
for(let i=0;i<count;i++){
let im=document.createElement('img');
im.setAttribute('data-th','1');
let eimg=evImgEl();
if(eimg&&eimg.src){
im.src=eimg.src;
}else{
im.style.background='#333';
}
strip.appendChild(im);
}
}
function seekVideo(pct){
let v=evVideo();
if(!v||!v.duration)return;
v.currentTime=(pct/100)*v.duration;
let inner=document.getElementById('evRulerInner');
if(inner){
inner.style.transform='translateX(-'+(v.currentTime*28)+'px)';
}
}
function toggleInnerSound(btn){
let v=evVideo();
if(!v)return;
v.muted=!v.muted;
if(btn)btn.classList.toggle('on',!v.muted);
evToast(v.muted?'Sound OFF da':'Sound ON da');
}
function toggleSpeedPop(){
let p=document.getElementById('speedPop');
if(!p)return;
p.style.display=p.style.display==='flex'?'none':'flex';
}
function setSpeed(s,btn){
let v=evVideo();
if(v)v.playbackRate=s;
document.querySelectorAll('#speedPop .fBtn').forEach(b=>{
b.classList.remove('sel');
});
if(btn)btn.classList.add('sel');
evToast('Speed '+s+'x da');
toggleSpeedPop();
}
function loadNewVideo(e){
let f=e.target.files[0];
if(!f)return;
let v=evVideo();
let img=evImgEl();
v.src=URL.createObjectURL(f);
v.style.display='block';
if(img)img.style.display='none';
v.onloadedmetadata=()=>{
buildEvRuler();
renderTrimThumbs();
evToast('Video maathita da');
};
}
function cutAtCurrent(){
let v=evVideo();
if(!v||!v.duration){
evToast('Video illa da');
return;
}
let t=v.currentTime;
let st=document.getElementById('trimStartTxt');
let en=document.getElementById('trimEndTxt');
let du=document.getElementById('trimDurTxt');
if(st)st.innerText=evFmt(t);
if(en)en.innerText=evFmt(v.duration);
if(du)du.innerText=evFmt(v.duration-t);
evToast('Cut pannita da '+evFmt(t));
}
function splitClip(){
let v=evVideo();
if(!v||!v.duration){
evToast('Video illa da');
return;
}
evToast('Split pannita da '+evFmt(v.currentTime));
renderTrimThumbs();
}
function deleteClip(){
let v=evVideo();
if(v){v.pause();v.removeAttribute('src');v.load();}
let strip=document.getElementById('trimStrip');
if(strip)strip.innerHTML='<img id="trimThumb">';
evToast('Clip delete da');
}
function syncEvPlayhead(){
let v=evVideo();
let inner=document.getElementById('evRulerInner');
if(!v||!inner)return;
inner.style.transform='translateX(-'+(v.currentTime*28)+'px)';
let st=document.getElementById('trimStartTxt');
if(st&&v.duration)st.innerText=evFmt(v.currentTime);
}
window.addEventListener('load',()=>{
let v=evVideo();
if(!v)return;
v.addEventListener('play',()=>setPlayBtn(true));
v.addEventListener('pause',()=>setPlayBtn(false));
v.addEventListener('timeupdate',syncEvPlayhead);
v.addEventListener('loadedmetadata',()=>{
buildEvRuler();
renderTrimThumbs();
});
});
