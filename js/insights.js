const postId = new URLSearchParams(location.search).get('id');

async function loadInsights() {
  // Reel Views ellam eduku da
  const { data: views } = await supabase
    .from('reel_views')
    .select('*')
    .eq('post_id', postId);

  const total = views ? views.length : 0;
  const skip = views ? views.filter(v => v.is_skip).length : 0;
  const real = total - skip;

  // Post oda likes, comments eduku da
  const { data: post } = await supabase
    .from('posts')
    .select('*')
    .eq('id', postId)
    .single();

  const likes = post?.likes || 0;
  const likeRate = real > 0 ? ((likes / real) * 100).toFixed(1) : 0;

  document.getElementById('totalViews').innerText = total;
  document.getElementById('realViews').innerText = real;
  document.getElementById('skipViews').innerText = skip;
  document.getElementById('likes').innerText = likes;
  document.getElementById('comments').innerText = post?.comments || 0;
  document.getElementById('shares').innerText = post?.shares || 0;
  document.getElementById('saves').innerText = post?.saves || 0;
  document.getElementById('likeRate').innerText = likeRate + '%';

  // Country
  let india = views?.filter(v => v.country === 'India').length || 0;
  let usa = views?.filter(v => v.country === 'USA').length || 0;
  document.getElementById('countryData').innerHTML = `🇮🇳 India: ${india} <br> 🇺🇸 USA: ${usa}`;

  // Men / Women
  let men = views?.filter(v => v.gender === 'men').length || 0;
  let women = views?.filter(v => v.gender === 'women').length || 0;
  document.getElementById('genderData').innerHTML = `Men: ${men} | Women: ${women}`;

  // Graph
  new Chart(document.getElementById('myGraph'), {
    type: 'line',
    data: {
      labels: ['Day 1','Day 2','Day 3','Day 4','Day 5'],
      datasets: [{ label:'Views', data:[total, total+2, total+5, total+3, total], borderColor:'#00ff88', tension:0.4 }]
    }
  });
}

loadInsights();

// Real Time - Yaaru paathaalum odane update aagum da
supabase.channel('liveviews')
  .on('postgres_changes', { event:'INSERT', table:'reel_views' }, loadInsights)
  .subscribe();
