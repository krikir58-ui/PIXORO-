const supa = window.supabase.createClient('https://yecpltndhlzfjplzhcpm.supabase.co','sb_publishable_byUfZPczrxfkYKTmUNco5w_oqabYQJ_');
document.getElementById('file')?.addEventListener('change', e=>{
  let f=e.target.files[0]; if(!f) return;
  let img=document.getElementById('imgPrev'), vid=document.getElementById('vidPrev');
  if(f.type.startsWith('video/')){ document.getElementById('type').value='reel'; document.getElementById('shareTxt').innerText='Share Reel'; }
  if(f.type.startsWith('image/')){ img.src=URL.createObjectURL(f); img.style.display='block'; vid.style.display='none'; }
  else { vid.src=URL.createObjectURL(f); vid.style.display='block'; img.style.display='none'; }
  if(f.size>50*1024*1024){ alert('Video Perusu da! 50MB ku Keela Mattum da'); e.target.value=''; }
});
document.getElementById('type')?.addEventListener('change',e=>{
  document.getElementById('shareTxt').innerText=e.target.value==='reel'?'Share Reel':'Share Post';
});
async function upload(){
  let f=document.getElementById('file').files[0];
  if(!f) return alert('Photo / Video select pannu da!');
  let isReel=document.getElementById('type').value==='reel'||f.type.startsWith('video/');
  let caption=document.getElementById('caption').value.trim();
  let btn=document.getElementById('shareBtn'); btn.disabled=true;
  document.getElementById('shareTxt').innerText='Uploading...';
  document.getElementById('status').innerText='Uploading...';
  document.getElementById('bar').style.display='block';
  document.getElementById('fill').style.width='20%';
  try{
    let {data:{session}}=await supa.auth.getSession();
    let user=session?.user;
    if(!user){ location.href='login.html?v=1380'; return; }
    let authId=user.id;
    // ✅ FIX da - active_id dhaan da room key - auth_id illa da
    let roomKey = localStorage.getItem('pixoro_active_id') || authId;
    let username='';
    try{
      // ✅ FIX da - id la illa, owner_id la dhaan thedanum da, active_id irundha adha eduthuko da
      let r=null;
      if(localStorage.getItem('pixoro_active_id')){
        r=await supa.from('profiles').select('username').eq('id', roomKey).maybeSingle();
      }
      if(!r?.data?.username){
        r=await supa.from('profiles').select('username').eq('owner_id', authId).order('created_at',{ascending:true}).limit(1).maybeSingle();
      }
      if(r.data?.username) username=r.data.username;
    }catch(e){}
    if(!username) username=localStorage.getItem('pixoro_username')||user.user_metadata?.username||user.email?.split('@')[0]||'Pixoro User';
    let safeName=f.name.replace(/[^a-zA-Z0-9._-]/g,'_');
    // ✅ SECRET ROOM da - ovvoru ID kum thani folder da
    let name=roomKey+'/'+Date.now()+'_'+safeName;
    document.getElementById('fill').style.width='50%';
    let up=await supa.storage.from('posts').upload(name,f,{upsert:false,contentType:f.type});
    if(up.error) throw new Error(up.error.message);
    document.getElementById('fill').style.width='80%';
    let pub=supa.storage.from('posts').getPublicUrl(name);
    let url=pub.data.publicUrl;
    let row={user_id:roomKey,username:username,caption:caption,media_url:url,image_url:isReel?null:url,video_url:isReel?url:null,media_type:isReel?'video':'image',is_reel:isReel,likes_count:0,comments_count:0};
    let ins=await supa.from('posts').insert(row);
    if(ins.error){
      let r2=await supa.from('posts').insert({user_id:roomKey,username:username,caption:caption,media_url:url,media_type:isReel?'video':'image'});
      if(r2.error) throw new Error(r2.error.message);
    }
    if(isReel){ try{ await supa.from('reels').insert({user_id:roomKey,username:username,caption:caption,media_url:url,video_url:url,media_type:'video',likes_count:0,comments_count:0}); }catch(e){} }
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
