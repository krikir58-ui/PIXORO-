// ===== PIXORO UPLOAD.JS - v1380 - UPLOAD LOGIC MATTUM da =====
let uploadType='post';
function getSupaUpload(){
  try{ if(window.pixoroGetSupa){ let s=window.pixoroGetSupa(); if(s&&s.auth) return s; } }catch(e){}
  try{ if(window.getSupa){ let s=window.getSupa(); if(s&&s.auth) return s; } }catch(e){}
  if(window.supa) return window.supa;
  if(window.supabase) return window.supabase.createClient('https://yecpltndhlzfjplzhcpm.supabase.co','sb_publishable_byUfZPczrxfkYKTmUNco5w_oqabYQJ_');
  return null;
}
function setType(t){
  uploadType=t;
  let p=document.getElementById('tabPost'), r=document.getElementById('tabReel');
  if(p) p.classList.toggle('on',t==='post');
  if(r) r.classList.toggle('on',t==='reel');
  let txt=document.getElementById('shareTxt');
  if(txt) txt.innerText=t==='reel'?'Share Reel':'Share Post';
  let f=document.getElementById('file');
  if(f) f.accept=t==='reel'?'video/*':'image/*,video/*';
}
window.setType=setType;
document.addEventListener('change',function(e){
  if(e.target.id!=='file') return;
  let f=e.target.files[0]; if(!f) return;
  let img=document.getElementById('imgPrev'), vid=document.getElementById('vidPrev');
  if(f.type.startsWith('video/')) setType('reel');
  if(f.type.startsWith('image/')){ if(img){img.src=URL.createObjectURL(f);img.style.display='block';} if(vid)vid.style.display='none'; }
  else { if(vid){vid.src=URL.createObjectURL(f);vid.style.display='block';} if(img)img.style.display='none'; }
  if(f.size>50*1024*1024){ alert('Video Perusu da! 50MB ku Keela Mattum da'); e.target.value=''; }
});
async function upload(){
  let fileEl=document.getElementById('file');
  let f=fileEl?fileEl.files[0]:null;
  if(!f) return alert('Photo / Video select pannu da!');
  let isReel=uploadType==='reel'||f.type.startsWith('video/');
  let captionEl=document.getElementById('caption');
  let caption=captionEl?captionEl.value.trim():'';
  let statusEl=document.getElementById('status');
  let bar=document.getElementById('bar'), fill=document.getElementById('fill');
  let btn=document.getElementById('shareBtn');
  if(btn) btn.disabled=true;
  let shareTxt=document.getElementById('shareTxt'); if(shareTxt) shareTxt.innerText='Uploading...';
  if(statusEl) statusEl.innerText='Uploading...';
  if(bar) bar.style.display='block';
  if(fill) fill.style.width='20%';
  try{
    let supa=getSupaUpload();
    if(!supa) throw new Error('Supabase connect aagala da');
    let {data:{session}}=await supa.auth.getSession();
    let user=session?.user;
    if(!user){ location.href='login.html?v=1380'; return; }
    let authId=user.id;
    let username='';
    try{
      let r=await supa.from('profiles').select('username').eq('id',authId).maybeSingle();
      if(r.data?.username) username=r.data.username;
    }catch(e){}
    if(!username) username=localStorage.getItem('pixoro_username')||user.user_metadata?.username||user.email?.split('@')[0]||'Pixoro User';
    let safeName=f.name.replace(/[^a-zA-Z0-9._-]/g,'_');
    let name=authId+'/'+Date.now()+'_'+safeName;
    if(fill) fill.style.width='50%';
    let up=await supa.storage.from('posts').upload(name,f,{upsert:false,contentType:f.type});
    if(up.error) throw new Error('Storage: '+up.error.message);
    if(fill) fill.style.width='80%';
    let pub=supa.storage.from('posts').getPublicUrl(name);
    let url=pub.data.publicUrl;
    let row={user_id:authId,username:username,caption:caption,media_url:url,image_url:isReel?null:url,video_url:isReel?url:null,media_type:isReel?'video':'image',is_reel:isReel,likes_count:0,comments_count:0};
    let ins=await supa.from('posts').insert(row);
    if(ins.error){
      let r2=await supa.from('posts').insert({user_id:authId,username:username,caption:caption,media_url:url,media_type:isReel?'video':'image'});
      if(r2.error) throw new Error('DB: '+r2.error.message);
    }
    if(isReel){
      try{ await supa.from('reels').insert({user_id:authId,username:username,caption:caption,media_url:url,video_url:url,media_type:'video',likes_count:0,comments_count:0}); }catch(e){}
    }
    try{localStorage.removeItem('pixoro_feed_cache')}catch(e){}
    if(fill) fill.style.width='100%';
    if(statusEl) statusEl.innerText=isReel?'Reel Posted ✅':'Posted ✅';
    setTimeout(()=>location.href=isReel?'reels.html?v=1380':'index.html?v=1380',900);
  }catch(e){
    if(statusEl) statusEl.innerText='Error: '+e.message;
    if(btn) btn.disabled=false;
    if(shareTxt) shareTxt.innerText=isReel?'Share Reel':'Share Post';
    if(bar) bar.style.display='none';
  }
}
window.upload=upload;
console.log('PIXORO UPLOAD v1380 LOADED ❤️');
