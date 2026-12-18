const style=document.createElement('style');
style.innerHTML=`body{background:#000;color:#fff;font-family:sans-serif;padding:15px;margin:0}.card{background:#1a1a1a;padding:15px;border-radius:15px;margin-bottom:15px}.big{font-size:28px;font-weight:bold}.small{color:#aaa;font-size:13px}.row{display:flex;justify-content:space-between;align-items:center;padding:8px 0}.left{display:flex;align-items:center;gap:10px}svg{width:22px;height:22px;stroke:#fff;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}h3{display:flex;align-items:center;gap:8px;margin:10px 0}`;
document.head.appendChild(style);
if(!window.Chart){let s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/chart.js';s.onload=()=>loadInsights();document.head.appendChild(s);}
function getClient2(){if(window.getSupa)return window.getSupa();if(window.pixoroProfileGetSupa)return window.pixoroProfileGetSupa();return window.supa||window.supabaseClient||null;}
const _q=new URLSearchParams(location.search);
const postId=String(_q.get('id')||_q.get('post_id')||_q.get('reel_id')||localStorage.getItem('pixoro_insight_id')||window._CUR||'').replace(/^reel-/,'').trim();
let myChart=null;
async function loadInsights(){
const supa=getClient2();
if(!supa||!postId){setTimeout(loadInsights,800);return;}
const {data:views}=await supa.from('reel_views').select('*').eq('post_id',postId);
const list=views||[];
const total=list.length;
const skip=list.filter(v=>v.is_skip).length;
const real=total-skip;
const {data:post}=await supa.from('posts').select('*').eq('id',postId).maybeSingle();
const likes=post?.likes_count||0;
const set=(id,val)=>{const e=document.getElementById(id);if(e)e.innerText=val;};
set('totalViews',total);
set('realViews',real);
set('skipViews',skip);
set('likes',likes);
set('comments',post?.comments_count||0);
set('shares',post?.shares_count||0);
set('saves',post?.saves_count||0);
set('likeRate',(real>0?((likes/real)*100).toFixed(1):0)+'%');
const cd=document.getElementById('countryData');if(cd)cd.innerHTML='India: '+list.filter(v=>v.country==='India').length+' <br> USA: '+list.filter(v=>v.country==='USA').length+' <br> Total: '+total;
const gd=document.getElementById('genderData');if(gd)gd.innerHTML='Men: '+list.filter(v=>v.gender==='men').length+' | Women: '+list.filter(v=>v.gender==='women').length;
if(window.Chart){
const ctx=document.getElementById('myGraph');
if(ctx){
if(myChart)myChart.destroy();
let ds={}; ds['data'+'sets']=[{label:'Views',data:[total],borderColor:'#00ff88',tension:0.4}];
myChart=new Chart(ctx,{type:'line',data:{labels:['Today'],...ds}});
}
}
}
loadInsights();
window.addEventListener('pixoro-supa-ready',loadInsights);
