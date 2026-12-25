/* PIXORO CREATE JS v1410 FULL da */
function showToast(m){
let t=document.getElementById('toast');
if(!t)return;
t.innerText=m;
t.classList.add('show');
clearTimeout(t._h);
t._h=setTimeout(()=>t.classList.remove('show'),1600);
}
function toast(m){showToast(m);}
let curMode='post';
let homeMuted=false;
let editMuted=false;
function setMode(m){
if(!m)return;
if(typeof m!=='string')m=m.dataset.mode||'post';
curMode=m;
document.querySelectorAll('.modePill button').forEach(function(b){
b.classList.toggle('on',b.dataset.mode===m);
});
let gp=document.getElementById('galPreview');
if(gp){
gp.classList.remove('post','story','reels');
gp.classList.add(m);
}
let ind=document.getElementById('modeInd');
let btn=document.querySelector('.modePill button[data-mode="'+m+'"]');
if(ind&&btn){
ind.style.width=btn.offsetWidth+'px';
ind.style.transform='translateX('+btn.offsetLeft+'px)';
}
let t=document.getElementById('homeTitle');
if(t)t.innerText=m==='post'?'New post':m==='story'?'Story':'Reels';
showToast(m.toUpperCase()+' mode da');
}
function goBack(){
let open=document.querySelector('.fullPage.show');
if(open){open.classList.remove('show');return;}
let ep=document.getElementById('pageEdit');
let hp=document.getElementById('pageHome');
if(ep&&ep.classList.contains('on')){
ep.classList.remove('on');
if(hp)hp.classList.add('on');
return;
}
showToast('Back da');
}
function goSelectNext(){
let hp=document.getElementById('pageHome');
let ep=document.getElementById('pageEdit');
let img=document.getElementById('pvImg');
let vid=document.getElementById('pvVid');
let eimg=document.getElementById('editImg');
let evid=document.getElementById('editVid');
if(vid&&vid.src){
evid.src=vid.currentSrc||vid.src;
evid.style.display='block';
eimg.style.display='none';
}else if(img&&img.src){
eimg.src=img.src;
eimg.style.display='block';
evid.style.display='none';
}else{
showToast('Photo podu da');
document.getElementById('fileMulti').click();
return;
}
if(hp)hp.classList.remove('on');
if(ep)ep.classList.add('on');
showToast('Edit da');
}
function onPick(e){
let files=[...e.target.files];
if(!files.length)return;
let grid=document.getElementById('grid');
let img=document.getElementById('pvImg');
let vid=document.getElementById('pvVid');
let empty=document.getElementById('pvEmpty');
files.forEach(function(f,i){
let url=URL.createObjectURL(f);
let tile=document.createElement('div');
if(f.type.startsWith('video')){
let v=document.createElement('video');
v.src=url;v.muted=true;v.playsinline=true;
tile.appendChild(v);
if(i===0){vid.src=url;vid.style.display='block';img.style.display='none';}
}else{
let im=document.createElement('img');
im.src=url;
tile.appendChild(im);
if(i===0){img.src=url;img.style.display='block';vid.style.display='none';}
}
tile.onclick=function(){
if(f.type.startsWith('video')){
vid.src=url;vid.style.display='block';img.style.display='none';
}else{
img.src=url;img.style.display='block';vid.style.display='none';
}
showToast('Select pannita da');
};
if(grid)grid.appendChild(tile);
});
if(empty)empty.style.display='none';
showToast(files.length+' file podita da');
}
function toggleSound(e){
if(e)e.stopPropagation();
homeMuted=!homeMuted;
let v=document.getElementById('pvVid');
if(v)v.muted=homeMuted;
let b=document.getElementById('homeSoundBtn');
if(b)b.classList.toggle('on',!homeMuted);
showToast(homeMuted?'Sound OFF da':'Sound ON da');
}
function togglePreviewPlay(e){
if(e)e.stopPropagation();
let v=document.getElementById('pvVid');
if(!v||!v.src){showToast('Video illa da');return;}
if(v.paused){v.play().catch(()=>{});}else{v.pause();}
}
function toggleEditPlay(e){
if(e)e.stopPropagation();
let v=document.getElementById('editVid');
let img=document.getElementById('editImg');
if(!v||!v.src){
if(img&&img.src){showToast('Photo da');}
return;
}
if(v.paused){v.play().catch(()=>{});}else{v.pause();}
}
function toggleEditSound(e){
if(e)e.stopPropagation();
editMuted=!editMuted;
let v=document.getElementById('editVid');
if(v)v.muted=editMuted;
let b=document.getElementById('editSoundBtn');
if(b)b.classList.toggle('on',!editMuted);
showToast(editMuted?'Sound OFF da':'Sound ON da');
}
function openFull(id){
let f=document.getElementById(id);
if(f)f.classList.add('show');
}
function closeFull(){
document.querySelectorAll('.fullPage.show').forEach(function(f){
if(f.id!=='pageEditVideoFull')f.classList.remove('show');
});
}
function setFilter(f,btn){
let v=document.getElementById('editVid');
let img=document.getElementById('editImg');
if(v)v.style.filter=f;
if(img)img.style.filter=f;
document.querySelectorAll('#filterRowFull button').forEach(function(b){b.classList.remove('sel');});
if(btn)btn.classList.add('sel');
showToast('Filter da');
}
function setFont(btn){
document.querySelectorAll('#tfFontRow button').forEach(function(b){b.classList.remove('sel');});
if(btn)btn.classList.add('sel');
}
function applyText(){
let inp=document.getElementById('tfInput');
let txt=inp?inp.value.trim():'';
if(!txt){showToast('Text podu da');return;}
showToast('Text pota da: '+txt);
closeFull();
}
function searchSong(q){
showToast('Search: '+q);
}
window.addEventListener('load',function(){
setTimeout(function(){setMode('post');},150);
let v=document.getElementById('pvVid');
if(v){
v.addEventListener('play',()=>{let p=document.getElementById('homePlay');if(p)p.style.opacity='0';});
v.addEventListener('pause',()=>{let p=document.getElementById('homePlay');if(p)p.style.opacity='1';});
}
});
