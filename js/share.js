// ===== PIXORO SHARE - THANI FILE DA - v1280 =====
function showToast(m){
  let t=document.getElementById('toast');
  if(!t){
    t=document.createElement('div');
    t.id='toast';
    t.style.cssText='position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#fff;color:#000;padding:10px 16px;border-radius:999px;font-size:13px;font-weight:700;z-index:6000;white-space:nowrap';
    document.body.appendChild(t);
  }
  t.innerText=m;
  t.style.display='block';
  clearTimeout(t._h);
  t._h=setTimeout(()=>t.style.display='none',2000);
}
window.showToast=showToast;

function pixoroShareBtn(id,count){
  var c=(count===undefined||count===null)?0:count;
  var clean=String(id||'').replace(/^reel-/,'');
  var icon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 4.5 Q5 4.5 5 7 Q4.2 12 9.3 19.2 Q10.8 20 11.8 18 L19 7 Q20 4.5 17 4.5 Z"/><path d="M7 13.2 L14.2 9.8"/></svg>';
  return '<button class="pixoro-share-btn" onclick="sharePost(\''+clean+'\',this)">'+icon+'<span data-share-count="'+clean+'">'+c+'</span></button>';
}
window.pixoroShareBtn=pixoroShareBtn;

async function sharePost(id,btn){
  let clean=String(id||'').replace(/^reel-/,'');
  let u=location.origin+'/index.html?id='+clean;
  let shared=false;

  if(navigator.share){
    try{
      await navigator.share({title:'Pixoro',text:'Pixoro la Paaru da',url:u});
      shared=true;
    }catch(e){
      if(e.name==='AbortError') return false;
      shared=false;
    }
  }else{
    try{
      await navigator.clipboard.writeText(u);
      showToast('Link Copy Aachu da');
      shared=true;
    }catch(e){
      let tmp=document.createElement('input');
      tmp.value=u;
      document.body.appendChild(tmp);
      tmp.select();
      try{document.execCommand('copy');}catch(err){}
      tmp.remove();
      showToast('Link Copy Aachu da');
      shared=true;
    }
  }
  if(!shared) return false;

  try{
    let s=null;
    if(window.getSupa) s=window.getSupa();
    if(!s&&window.supa) s=window.supa;
    if(!s&&window.pixoroProfileGetSupa) s=window.pixoroProfileGetSupa();
    if(s){
      if(!window.ME_ID){
        let res=await s.auth.getSession();
        if(res.data&&res.data.session) window.ME_ID=res.data.session.user.id;
      }
      let payload={post_id:clean};
      if(window.ME_ID) payload.user_id=window.ME_ID;
      let r=await s.from('shares').insert(payload);
      if(r.error&&String(r.error.code)!=='23505') throw r.error;

      let cr=await s.from('shares').select('*',{count:'exact',head:true}).eq('post_id',clean);
      let count=cr.count||0;

      document.querySelectorAll('[data-share-count="'+clean+'"]').forEach(el=>{
        el.innerText=count;
      });
      if(btn){
        let sc=btn.querySelector('[data-share-count]');
        if(sc) sc.innerText=count;
      }
      if(window.FEED_COUNTS){
        let k=String(clean);
        window.FEED_COUNTS[k]=window.FEED_COUNTS[k]||{like:0,comment:0,share:0};
        window.FEED_COUNTS[k].share=count;
      }
      try{await s.from('posts').update({shares_count:count}).eq('id',clean);}catch(e){}
      try{await s.from('reels').update({shares_count:count}).eq('id',clean);}catch(e){}
    }
  }catch(e){
    console.log('Share DB Fail',e);
  }
  return true;
}
window.sharePost=sharePost;
window.pixoroShareReal=sharePost;
window.sharePixoroPost=function(id){
  return sharePost(id,null);
};

window.openShare=async function(id,btn){
  let sheet=document.getElementById('shareSheet');
  if(sheet){
    window._CUR=String(id||'').replace(/^reel-/,'');
    sheet.classList.add('open','show');
    sheet.style.display='flex';
    sheet.style.visibility='visible';
    sheet.style.opacity='1';
    sheet.style.zIndex='9999';
    return;
  }
  await sharePost(id,btn);
};
