const style=document.createElement('style');
style.innerHTML=`body{background:#000;color:#fff;font-family:sans-serif;padding:15px;margin:0}.card{background:#1a1a1a;padding:15px;border-radius:15px;margin-bottom:15px}.big{font-size:28px;font-weight:bold}.small{color:#aaa;font-size:13px}.row{display:flex;justify-content:space-between;align-items:center;padding:8px 0}.left{display:flex;align-items:center;gap:10px}svg{width:22px;height:22px;stroke:#fff;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}h3{display:flex;align-items:center;gap:8px;margin:10px 0}`;
document.head.appendChild(style);
if(!window.Chart){let s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/chart.js';s.onload=()=>loadInsights();document.head.appendChild(s);}
function getClient2(){if(window.getSupa)return window.getSupa();if(window.pixoroProfileGetSupa)return window.pixoroProfileGetSupa();return window.supa||window.supabaseClient||null;}
const postId=new URLSearchParams(location.search).get('id');
let myChart=null;
async function loadInsights(){
const supa=getClient2();
if(!supa||!postId){setTimeout(loadInsights,800);return;}
const {data:views}=await supa.from('reel_views').select('*').eq('post_id',postId);
const list=views||[];
const total=list.length;
const skip=list.filter(v=>v.is_skip).length;
const real=total-skip;
const {data:post}=await supa.from('posts').select('*').eq('id',postId).single();
const likes=post?.likes_count||0;
document.getElementById('totalViews').innerText=total;
document.getElementById('realViews').innerText=real;
document.getElementById('skipViews').innerText=skip;
document.getElementById('likes').innerText=likes;
document.getElementById('comments').innerText=post?.comments_count||0;
document.getElementById('shares').innerText=post?.shares_count||0;
document.getElementById('saves').innerText=post?.saves_count||0;
document.getElementById('likeRate').innerText=(real>0?((likes/real)*100).toFixed(1):0)+'%';
document.getElementById('countryData').innerHTML='India: '+list.filter(v=>v.country==='India').length+' <br> USA: '+list.filter(v=>v.country==='USA').length+' <br> Total: '+total;
document.getElementById('genderData').innerHTML='Men: '+list.filter(v=>v.gender==='men').length+' | Women: '+list.filter(v=>v.gender==='women').length;
if(window.Chart){
const ctx=document.getElementById('myGraph');
if(myChart)myChart.destroy();
myChart=new Chart(ctx,{type:'line',data:{labels:['Today'],datasets:[{label:'Views',data:[total],borderColor:'#00ff88',tension:0.4}]}});
}
}
loadInsights();
window.addEventListener('pixoro-supa-ready',loadInsights);
