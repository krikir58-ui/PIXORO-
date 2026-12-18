const style=document.createElement('style');
style.innerHTML='body{background:#000;color:#fff;font-family:sans-serif;padding:15px;margin:0}.card{background:#1a1a1a;padding:15px;border-radius:15px;margin-bottom:15px}.big{font-size:28px;font-weight:bold}.small{color:#aaa;font-size:13px}.row{display:flex;justify-content:space-between;align-items:center;padding:8px 0}.left{display:flex;align-items:center;gap:10px}';
document.head.appendChild(style);

function getClient2(){
  if(window.getSupa) return window.getSupa();
  if(window.pixoroProfileGetSupa) return window.pixoroProfileGetSupa();
  if(window.pixoroGetSupa) return window.pixoroGetSupa();
  return window.supa||window.supabaseClient||null;
}

let _q=new URLSearchParams(location.search);
let postId=String(_q.get('id')||_q.get('post_id')||localStorage.getItem('pixoro_insight_id')||window._CUR||'').replace('reel-','').trim();

async function loadInsights(){
  const supa=getClient2();
  if(!supa){setTimeout(loadInsights,800);return;}
  if(!postId){
    const one=await supa.from('posts').select('id').order('created_at',{ascending:false}).limit(1).maybeSingle();
    if(one.data) postId=String(one.data.id).replace('reel-','').trim();
  }
  if(!postId) return;
  const vr=await supa.from('reel_views').select('*').eq('post_id',postId);
  const list=vr.data||[];
  const total=list.length;
  const skip=list.filter(function(v){return v.is_skip;}).length;
  const real=total-skip;
  const pr=await supa.from('posts').select('*').eq('id',postId).maybeSingle();
  const post=pr.data||{};
  const likes=post.likes_count||0;
  function set(id,val){const e=document.getElementById(id);if(e)e.innerText=val;}
  set('totalViews',total);
  set('realViews',real);
  set('skipViews',skip);
  set('likes',likes);
  set('comments',post.comments_count||0);
  set('shares',post.shares_count||0);
  set('saves',post.saves_count||0);
  set('likeRate',(real>0?((likes/real)*100).toFixed(1):0)+'%');
  const cd=document.getElementById('countryData');
  if(cd)cd.innerHTML='India: '+list.filter(function(v){return v.country==='India';}).length+'<br>Total: '+total;
  const gd=document.getElementById('genderData');
  if(gd)gd.innerHTML='Men: '+list.filter(function(v){return v.gender==='men';}).length+' | Women: '+list.filter(function(v){return v.gender==='women';}).length;
}
loadInsights();
setInterval(loadInsights,4000);
window.addEventListener('pixoro-supa-ready',loadInsights);
