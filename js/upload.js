<!DOCTYPE html>
<html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Upload - Pixoro</title>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.39.0/dist/umd/supabase.min.js"></script>
<style>
*{margin:0;padding:0;box-sizing:border-box;font-family:-apple-system,sans-serif}
body{background:#000;color:#fff;max-width:450px;margin:0 auto;padding:20px}
h2{display:flex;align-items:center;gap:10px;font-size:20px}
.ic{width:24px;height:24px;stroke:#fff;fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0}
.ic-lg{width:40px;height:40px;stroke:#888;fill:none;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round}
select,input,textarea{width:100%;background:#111;border:1px solid #333;padding:12px;border-radius:10px;color:#fff;margin:10px 0}
button{background:#0095f6;border:0;color:#fff;padding:12px;width:100%;border-radius:10px;font-weight:bold;font-size:16px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px}
#bar{height:8px;background:#222;border-radius:10px;overflow:hidden;display:none;margin-top:10px}
#fill{height:100%;width:0%;background:#0095f6;transition:width .3s}
video,img{width:100%;border-radius:10px;display:none;margin-top:10px}
.drop{border:2px dashed #333;border-radius:14px;padding:28px 16px;text-align:center;color:#aaa;cursor:pointer;margin:10px 0}
.drop b{color:#fff;display:block;margin-top:8px}
</style>
</head><body>

<h2>
  <svg class="ic" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="12" cy="10" r="3"/><path d="M7 18l3-3 2 2 3-4 2 3"/></svg>
  New Post / Reel
</h2>

<select id="type">
  <option value="post">Post - Photo</option>
  <option value="reel">Reel - Video</option>
</select>

<label class="drop" for="file">
  <svg class="ic-lg" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="12" cy="10" r="3"/><path d="M7 18l3-3 2 2 3-4 2 3"/></svg>
  <b>Photo / Video select pannu da</b>
  Tap panna gallery varum da
</label>
<input type="file" id="file" accept="image/*,video/*" hidden>
<img id="imgPrev">
<video id="vidPrev" controls muted playsinline></video>
<textarea id="caption" placeholder="Caption eluthu da... #hashtag" rows="3"></textarea>
<button id="shareBtn" onclick="upload()">
  <svg class="ic" viewBox="0 0 24 24"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 20h16"/></svg>
  <span id="shareTxt">Share Post</span>
</button>
<button onclick="location.href='index.html?v=1380'" style="background:#222;margin-top:10px">Cancel</button>
<p id="status" style="text-align:center;margin-top:10px;color:#aaa"></p>
<div id="bar"><div id="fill"></div></div>

<script>
const supa = window.supabase.createClient('https://yecpltndhlzfjplzhcpm.supabase.co','sb_publishable_byUfZPczrxfkYKTmUNco5w_oqabYQJ_');
document.getElementById('file').addEventListener('change', e=>{
  let f=e.target.files[0]; if(!f) return;
  let img=document.getElementById('imgPrev'), vid=document.getElementById('vidPrev');
  if(f.type.startsWith('video/')){ document.getElementById('type').value='reel'; document.getElementById('shareTxt').innerText='Share Reel'; }
  if(f.type.startsWith('image/')){ img.src=URL.createObjectURL(f); img.style.display='block'; vid.style.display='none'; }
  else { vid.src=URL.createObjectURL(f); vid.style.display='block'; img.style.display='none'; }
  if(f.size>50*1024*1024){ alert('Video Perusu da! 50MB ku Keela Mattum da'); e.target.value=''; }
});
document.getElementById('type').addEventListener('change',e=>{
  document.getElementById('shareTxt').innerText = e.target.value==='reel'?'Share Reel':'Share Post';
});
async function upload(){
  let f=document.getElementById('file').files[0];
  if(!f) return alert('Photo / Video select pannu da!');
  let isReel=document.getElementById('type').value==='reel'||f.type.startsWith('video/');
  let caption=document.getElementById('caption').value.trim();
  let btn=document.getElementById('shareBtn');
  btn.disabled=true;
  document.getElementById('shareTxt').innerText='Uploading...';
  document.getElementById('status').innerText='Uploading...';
  document.getElementById('bar').style.display='block';
  document.getElementById('fill').style.width='20%';
  try{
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
    document.getElementById('fill').style.width='50%';
    let up=await supa.storage.from('posts').upload(name,f,{upsert:false,contentType:f.type});
    if(up.error) throw new Error(up.error.message);
    document.getElementById('fill').style.width='80%';
    let pub=supa.storage.from('posts').getPublicUrl(name);
    let url=pub.data.publicUrl;
    let row={user_id:authId,username:username,caption:caption,media_url:url,image_url:isReel?null:url,video_url:isReel?url:null,media_type:isReel?'video':'image',is_reel:isReel,likes_count:0,comments_count:0};
    let ins=await supa.from('posts').insert(row);
    if(ins.error){
      let r2=await supa.from('posts').insert({user_id:authId,username:username,caption:caption,media_url:url,media_type:isReel?'video':'image'});
      if(r2.error) throw new Error(r2.error.message);
    }
    if(isReel){
      try{ await supa.from('reels').insert({user_id:authId,username:username,caption:caption,media_url:url,video_url:url,media_type:'video',likes_count:0,comments_count:0}); }catch(e){}
    }
    try{localStorage.removeItem('pixoro_feed_cache')}catch(e){}
    document.getElementById('fill').style.width='100%';
    document.getElementById('status').innerText=isReel?'Reel Posted ✅':'Posted ✅';
    setTimeout(()=>location.href=isReel?'reels.html?v=1380':'index.html?v=1380',900);
  }catch(e){
    document.getElementById('status').innerText='Error: '+e.message;
    btn.disabled=false;
    document.getElementById('shareTxt').innerText=isReel?'Share Reel':'Share Post';
    document.getElementById('bar').style.display='none';
  }
}
</script></body></html>
