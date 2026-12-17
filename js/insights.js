// ===== CSS ellam inga dhaan da - Thani file venaam da =====
const style = document.createElement('style');
style.innerHTML = `
  body{background:#000;color:#fff;font-family:sans-serif;padding:15px;margin:0}
  .card{background:#1a1a1a;padding:15px;border-radius:15px;margin-bottom:15px}
  .big{font-size:28px;font-weight:bold}
  .small{color:#aaa;font-size:13px}
  .row{display:flex;justify-content:space-between;align-items:center;padding:8px 0}
  .left{display:flex;align-items:center;gap:10px}
  svg{width:22px;height:22px;stroke:white;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
  h3{display:flex;align-items:center;gap:8px}
`;
document.head.appendChild(style);

// ===== Correct Supabase Code da =====
function getClient2(){
  if(window.getSupa) return window.getSupa();
  if(window.pixoroProfileGetSupa) return window.pixoroProfileGetSupa();
  return window.supa || window.supabaseClient || null;
}

const postId = new URLSearchParams(location.search).get('id');
const supa = getClient2();

async function loadInsights() {
  if(!supa || !postId) return;

  const { data: views } = await supa
    .from('reel_views')
    .select('*')
    .eq('post_id', postId);

  const total = views ? views.length : 0;
  const skip = views ? views.filter(v => v.is_skip).length : 0;
  const real = total - skip;

  const { data: post } = await supa
    .from('posts')
    .select('*')
    .eq('id', postId)
    .single();

  // ✅ CORRECT column peru da - likes_count dhaan da
  const likes = post?.likes_count || post?.likes || 0;
  const comments = post?.comments_count || post?.comments || 0;
  const shares = post?.shares_count || post?.shares || 0;
  const saves = post?.saves_count || post?.saves || 0;

  const likeRate = real > 0 ? ((likes / real) * 100).toFixed(1) : 0;

  document.getElementById('totalViews').innerText = total;
  document.getElementById('realViews').innerText = real;
  document.getElementById('skipViews').innerText = skip;
  document.getElementById('likes').innerText = likes;
  document.getElementById('comments').innerText = comments;
  document.getElementById('shares').innerText = shares;
  document.getElementById('saves').innerText = saves;
  document.getElementById('likeRate').innerText = likeRate + '%';

  let india = views?.filter(v => v.country === 'India').length || 0;
  let usa = views?.filter(v => v.country === 'USA').length || 0;
  document.getElementById('countryData').innerHTML = `India: ${india} <br> USA: ${usa}`;

  let men = views?.filter(v => v.gender === 'men').length || 0;
  let women = views?.filter(v => v.gender === 'women').length || 0;
  document.getElementById('genderData').innerHTML = `Men: ${men} | Women: ${women}`;

  new Chart(document.getElementById('myGraph'), {
    type: 'line',
    data: {
      labels: ['Day 1','Day 2','Day 3','Day 4','Day 5'],
      datasets: [{ label:'Views', data:[total, total+2, total+5, total+3, total], borderColor:'#00ff88', tension:0.4 }]
    }
  });
}

loadInsights();

// Real Time - Supabase irundha mattum dhaan da
if(supa){
  supa.channel('liveviews')
    .on('postgres_changes', { event:'INSERT', table:'reel_views' }, loadInsights)
    .subscribe();
}
