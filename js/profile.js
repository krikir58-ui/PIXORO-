// ===== PIXORO PROFILE - v1015 - FULL CORRECT DA =====
// ✅ V1015 - getSupa() Peru Maathiten da - supabase.js Overwrite Aagadhu da
// ✅ V1015 - Real getSupa() ah __pixoroRealGetSupa la irundhu Edukkuren da

function pixoroProfileGetSupa() {
  try {
    if (typeof window.__pixoroRealGetSupa === 'function') {
      let s = window.__pixoroRealGetSupa();
      if (s && s.auth) return s;
    }
  } catch(e) {}
  if (window.supa && window.supa.auth) return window.supa;
  if (window.supabaseClient && window.supabaseClient.auth) return window.supabaseClient;
  return null;
}

function cleanUser(u) {
  if (!u) return '';
  u = String(u).trim();
  if (u.includes('@')) u = u.split('@')[0];
  u = u.replace(/[^a-zA-Z0-9_.]/g, '').toLowerCase();
  return u || '';
}

function pixoroIsUuidLocal(s) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(s || ''));
}

let ME_RAW = '', ME_ID = '', VIEW_USER = '', VIEW_PROFILE = null;
let myPosts = [], savedPosts = [], allFollows = [], allProfiles = [];
let currentTab = 'all', allHighlights = [], editingHL = null, editingCover = '';
let blockedUsers = [], blockedMe = [];
let savedTouchTimer = null, savedLongPressed = false;
let _INIT_DONE = false, hiddenLocalIds = [];
let pixoroSelectedPfpFile = null, pixoroCropFile = null;

function showToast(m) {
  let t = document.getElementById('toast');
  if (!t) return;
  t.innerText = m;
  t.style.display = 'block';
  setTimeout(() => t.style.display = 'none', 2000);
}
window.showToast = showToast;

function pixoroShowError(msg) {
  let d = document.getElementById('debugBox');
  if (d) { d.style.display = 'block'; d.innerHTML += '<br>❌ ' + msg; }
}

async function pixoroSendNotification() { return; }
window.pixoroSendNotification = pixoroSendNotification;

function isReelPost(p) {
  if (p._from === 'reels') return true;
  if (p.media_type === 'reel' || p.media_type === 'video' || p.media_type === 'reels') return true;
  let m = (p.media_url || p.video_url || '').toLowerCase().split('?')[0];
  return m.endsWith('.mp4') || m.endsWith('.mov') || m.endsWith('.webm') || m.endsWith('.m4v');
}

function getBestMedia(p) {
  if (p._from === 'reels') return { url: p.video_url || p.media_url || '', isVid: true };
  let m = (p.media_url || p.video_url || '').toLowerCase().split('?')[0];
  if (m.endsWith('.mp4') || m.endsWith('.mov') || m.endsWith('.webm') || m.endsWith('.m4v')) {
    return { url: p.media_url || p.video_url, isVid: true };
  }
  return { url: p.media_url || p.video_url || p.image_url || p.image || '', isVid: false };
}

function isRealPhoto(url) {
  if (!url) return false;
  if (url.includes('ui-avatars') || url.includes('placeholder') || url.includes('undefined')) return false;
  return true;
}

function letterFor(uname) {
  let l = (cleanUser(uname || 'P').charAt(0).toUpperCase() || 'P');
  if (!/[A-Z]/.test(l)) l = 'P';
  return l;
}

function getPfpFrom(p) {
  if (!p) return '';
  if (String(p.id) === String(ME_ID) && window.MY_PFP) return window.MY_PFP;
  if (p.avatar_url || p.profile_pic || p.photo_url) return p.avatar_url || p.profile_pic || p.photo_url;
  return '';
}

function pfpErr(el, uname) {
  if (el.dataset.errDone) return;
  el.dataset.errDone = '1';
  el.onerror = null;
  el.style.display = 'none';
  let letterEl = el.parentElement?.querySelector('.avaLetterHome, .pfpLetter');
  if (letterEl) letterEl.style.display = 'grid';
}
window.pfpErr = pfpErr;

function displayNameFor(u) {
  if (!u) return ME_RAW || 'user';
  let p = allProfiles.find(x => String(x.id) === String(u)) || allProfiles.find(x => cleanUser(x.username) === cleanUser(u));
  if (p && p.username) return cleanUser(p.username);
  if (String(u) === String(ME_ID)) return ME_RAW || 'user';
  let cu = cleanUser(u);
  if (cu.length > 20) return ME_RAW || 'user';
  return cu || ME_RAW || 'user';
}

function updateFollowMsg() { return; }

function openMessageFriend() {
  if (!VIEW_PROFILE) return;
  if (blockedUsers.includes(String(VIEW_PROFILE.id))) {
    showToast('Blocked da - Unblock pannu da');
    return;
  }
  location.href = 'chat.html?user=' + encodeURIComponent(VIEW_USER);
}
window.openMessageFriend = openMessageFriend;
window.toggleFollow = window.pixoroToggleFollow;
window.toggleF = window.pixoroToggleFollow;

function cleanFollowBtnsProfile() {
  if (window.pixoroPaintAllFollowBtns) window.pixoroPaintAllFollowBtns();
}

function buildFollowMaps() {
  window.PIXORO_ID_TO_NAME = window.PIXORO_ID_TO_NAME || {};
  window.PIXORO_NAME_TO_ID = window.PIXORO_NAME_TO_ID || {};
  (allProfiles || []).forEach(pp => {
    window.PIXORO_ID_TO_NAME[String(pp.id)] = cleanUser(pp.username);
    window.PIXORO_NAME_TO_ID[cleanUser(pp.username)] = String(pp.id);
  });
  if (VIEW_PROFILE) {
    window.PIXORO_ID_TO_NAME[String(VIEW_PROFILE.id)] = cleanUser(VIEW_PROFILE.username);
    window.PIXORO_NAME_TO_ID[cleanUser(VIEW_PROFILE.username)] = String(VIEW_PROFILE.id);
  }
  window.PIXORO_FOLLOWING = new Set((allFollows || []).filter(f => String(f.follower_id) === String(ME_ID)).map(f => String(f.following_id)));
  window.PIXORO_FOLLOWING_NAMES = new Set([...window.PIXORO_FOLLOWING].map(id => cleanUser(window.PIXORO_ID_TO_NAME[id] || '')));
}

async function syncProfileFollow() {
  if (!VIEW_PROFILE || !ME_ID) return;
  let supa = pixoroProfileGetSupa();
  if (!supa) return;
  try {
    let f1 = await supa.from('follows').select('id').eq('following_id', VIEW_PROFILE.id).eq('status', 'accepted');
    let f2 = await supa.from('follows').select('id').eq('follower_id', VIEW_PROFILE.id).eq('status', 'accepted');
    let { data: myFollow } = await supa.from('follows').select('*').eq('follower_id', ME_ID).eq('following_id', VIEW_PROFILE.id).eq('status', 'accepted').maybeSingle();
    let btn = document.getElementById('followBtnMain') || document.querySelector('[data-follow-user]');
    if (btn && String(VIEW_PROFILE.id) !== String(ME_ID)) {
      btn.classList.toggle('following', !!myFollow);
      btn.innerText = myFollow ? 'Following' : 'Follow';
    }
    let fc = document.getElementById('followerCount');
    if (fc) fc.textContent = (f1.data || []).length || 0;
    let fgc = document.getElementById('followingCount');
    if (fgc) fgc.textContent = (f2.data || []).length || 0;
    cleanFollowBtnsProfile();
  } catch(e) {}
}
window.syncProfileFollow = syncProfileFollow;

document.addEventListener('visibilitychange', () => { if (!document.hidden) syncProfileFollow(); });
window.addEventListener('pixoroFollowChanged', () => { syncProfileFollow(); });

async function init() {
  if (_INIT_DONE) return;
  _INIT_DONE = true;
  try {
    for (let i = 0; i < 15; i++) {
      if (pixoroProfileGetSupa()) break;
      await new Promise(r => setTimeout(r, 200));
    }
    let supa = pixoroProfileGetSupa();
    if (!supa) {
      pixoroShowError('Supa Kedaikala da - supabase.js Load Aagala da - profile.html la supabase.js Podu da');
      _INIT_DONE = false;
      return;
    }
    let { data: { session } } = await supa.auth.getSession();
    if (!session) {
      await new Promise(r => setTimeout(r, 800));
      let s2 = await supa.auth.getSession();
      session = s2.data.session;
    }
    if (!session) { location.href = 'login.html'; return; }

    let { data: myProfile } = await supa.from('profiles').select('*').eq('id', session.user.id).maybeSingle();
    if (!myProfile) {
      let defName = cleanUser(session.user.email.split('@')[0]);
      let { data: created } = await supa.from('profiles').insert({ id: session.user.id, username: defName, avatar_url: '' }).select('*').single();
      myProfile = created || { id: session.user.id, username: defName, avatar_url: '' };
    }
    if (!myProfile) {
      document.getElementById('topUsername').innerText = 'User Not Found';
      return;
    }

    ME_RAW = cleanUser(myProfile.username || session.user.email.split('@')[0]);
    ME_ID = session.user.id;
    window.ME_ID = ME_ID;
    window.ME_RAW = ME_RAW;

    let _myP = String(myProfile.avatar_url || myProfile.profile_pic || myProfile.photo_url || '').trim();
    window.MY_PFP = _myP;
    window.ME_PFP = _myP;

    if (window.pixoroLoadFollowing) await window.pixoroLoadFollowing();

    let rawParam = new URLSearchParams(location.search).get('u') || new URLSearchParams(location.search).get('user') || '';
    let vp = null;
    if (rawParam && rawParam.includes('-') && rawParam.length > 20) {
      let { data } = await supa.from('profiles').select('*').eq('id', rawParam).maybeSingle();
      if (data) vp = data;
    }
    if (!vp) {
      let urlU = cleanUser(rawParam);
      VIEW_USER = urlU || ME_RAW;
      if (urlU === '' || urlU === ME_RAW) vp = myProfile;
      else {
        let { data } = await supa.from('profiles').select('*').eq('username', VIEW_USER).maybeSingle();
        if (data) vp = data;
        else {
          let { data: allP } = await supa.from('profiles').select('id,username,avatar_url,bio,link,website,full_name,display_name').limit(100);
          vp = (allP || []).find(p => cleanUser(p.username) === VIEW_USER) || null;
        }
      }
    }
    if (!vp) {
      document.getElementById('topUsername').innerText = 'User Not Found';
      return;
    }

    VIEW_PROFILE = vp;
    VIEW_USER = cleanUser(vp.username);
    let isMine = String(VIEW_PROFILE.id) === String(ME_ID);
    let t = document.getElementById('tabSaved');
    if (t) t.style.display = 'block';
    let tick = window.goldTickHTML ? window.goldTickHTML(VIEW_PROFILE) : '';
    document.getElementById('topUsername').innerHTML = cleanUser(VIEW_PROFILE.username) + tick;
    document.getElementById('bioText').innerText = VIEW_PROFILE.bio || '';
    document.getElementById('linkText').innerText = VIEW_PROFILE.link || VIEW_PROFILE.website || '';

    let pfpEl = document.getElementById('pfpImg');
    if (pfpEl) {
      pfpEl.dataset.errDone = '';
      let _pfp = getPfpFrom(VIEW_PROFILE);
      let _l = pfpEl.parentElement?.querySelector('.avaLetterHome, .pfpLetter');
      if (_l) _l.innerText = letterFor(VIEW_USER);
      if (_pfp) {
        pfpEl.src = _pfp;
        pfpEl.style.display = 'block';
        if (_l) _l.style.display = 'none';
      } else {
        pfpEl.style.display = 'none';
        if (_l) _l.style.display = 'grid';
      }
      pfpEl.onerror = () => pfpErr(pfpEl, VIEW_USER);
    }

    let _ep = document.getElementById('editPfpPreview');
    if (_ep) {
      let _epP = getPfpFrom(VIEW_PROFILE);
      if (_epP) _ep.src = _epP;
    }

    let navEl = document.getElementById('navPfp');
    if (navEl) {
      navEl.dataset.errDone = '';
      let _navP = getPfpFrom(myProfile);
      if (_navP) { navEl.src = _navP; navEl.style.display = 'block'; }
      navEl.onerror = () => pfpErr(navEl, ME_RAW);
    }

    let [myFollowsRes, viewFollowersRes, viewFollowingRes, allP2Res, blRes, blMeRes, postsRes, postsByNameRes, reelsRes, reelsByNameRes] = await Promise.all([
      supa.from('follows').select('follower_id,following_id,status').eq('follower_id', ME_ID).eq('status', 'accepted').then(r => r).catch(() => ({ data: [] })),
      supa.from('follows').select('id').eq('following_id', VIEW_PROFILE.id).eq('status', 'accepted').then(r => r).catch(() => ({ data: [] })),
      supa.from('follows').select('id').eq('follower_id', VIEW_PROFILE.id).eq('status', 'accepted').then(r => r).catch(() => ({ data: [] })),
      supa.from('profiles').select('id,username,avatar_url,profile_pic,photo_url').limit(100).then(r => r).catch(() => ({ data: [] })),
      supa.from('blocked_users').select('blocked_user_id').eq('user_id', ME_ID).then(r => r).catch(() => ({ data: [] })),
      supa.from('blocked_users').select('user_id').eq('blocked_user_id', ME_ID).then(r => r).catch(() => ({ data: [] })),
      supa.from('posts').select('*').eq('user_id', VIEW_PROFILE.id).order('created_at', { ascending: false }).limit(100).then(r => r).catch(() => ({ data: [] })),
      supa.from('posts').select('*').eq('username', VIEW_PROFILE.username).order('created_at', { ascending: false }).limit(100).then(r => r).catch(() => ({ data: [] })),
      supa.from('reels').select('*').eq('user_id', VIEW_PROFILE.id).order('created_at', { ascending: false }).limit(100).then(r => r).catch(() => ({ data: [] })),
      supa.from('reels').select('*').eq('username', VIEW_PROFILE.username).order('created_at', { ascending: false }).limit(100).then(r => r).catch(() => ({ data: [] })),
    ]);

    allFollows = myFollowsRes.data || [];
    allProfiles = allP2Res.data || [];
    buildFollowMaps();
    blockedUsers = (blRes.data || []).map(x => String(x.blocked_user_id));
    blockedMe = (blMeRes.data || []).map(x => String(x.user_id));
    let isFollow = window.PIXORO_FOLLOWING.has(String(VIEW_PROFILE.id));
    let isBlocked = blockedUsers.includes(String(VIEW_PROFILE.id));
    let isBlockedByThem = blockedMe.includes(String(VIEW_PROFILE.id));

    if (isMine) {
      document.getElementById('actionArea').innerHTML = `<button class="btn btnPrimary" onclick="openEditSheet()">Edit Profile</button><button class="btn" onclick="shareProfile()">Share Profile</button>`;
    } else if (isBlocked) {
      document.getElementById('actionArea').innerHTML = `<button class="btn" onclick="unblockUserMain()">Unblock</button>`;
      document.getElementById('blockedBanner').style.display = 'block';
    } else if (isBlockedByThem) {
      document.getElementById('actionArea').innerHTML = `<button class="btn" style="opacity:.5">User Not Available</button>`;
      document.getElementById('blockedBanner').style.display = 'block';
      document.getElementById('blockedBanner').innerHTML = 'This user is not available da';
    } else {
      document.getElementById('actionArea').innerHTML = `<button class="btn btnPrimary followBtnPerusa" id="followBtnMain" data-follow-user="${VIEW_USER}" data-follow-username="${VIEW_USER}" onclick="pixoroToggleFollow('${VIEW_USER}',this)">${isFollow ? 'Following' : 'Follow'}</button><button class="btn" onclick="openMessageFriend()">Message</button>`;
    }
    cleanFollowBtnsProfile();
    updateFollowMsg();

    let all = [];
    if (postsRes.data) all = all.concat(postsRes.data.map(p => ({ ...p, _from: 'posts' })));
    if (postsByNameRes.data) all = all.concat(postsByNameRes.data.map(p => ({ ...p, _from: 'posts' })));
    if (reelsRes.data) all = all.concat(reelsRes.data.map(p => ({ ...p, _from: 'reels' })));
    if (reelsByNameRes.data) all = all.concat(reelsByNameRes.data.map(p => ({ ...p, _from: 'reels' })));

    let seenUrl = new Set(), seenId = new Set(), deduped = [];
    for (let p of all) {
      let raw = (p.media_url || p.video_url || p.image_url || p.image || '').trim();
      if (p.is_archived === true) continue;
      if (!raw) {
        if (p.id) {
          if (seenId.has(String(p.id))) continue;
          seenId.add(String(p.id));
          deduped.push(p);
        }
        continue;
      }
      let u = raw.split('?')[0].split('#')[0].toLowerCase().trim();
      let fileKey = u.includes('/storage/') ? u.split('/storage/')[1] : u;
      if (seenUrl.has(u) || seenUrl.has(fileKey)) continue;
      if (seenId.has(String(p.id))) continue;
      seenUrl.add(u); seenUrl.add(fileKey); seenId.add(String(p.id));
      deduped.push(p);
    }
    all = deduped;
    let posts2 = all.filter(p => (String(p.user_id) === String(VIEW_PROFILE.id) || cleanUser(p.username) === cleanUser(VIEW_PROFILE.username)));
    posts2 = posts2.filter(p => {
      let m = p.media_url || p.video_url || p.image_url || p.image || '';
      return !m || isRealPhoto(m);
    });
    posts2.forEach(p => {
      if (!p.username || p.username.length > 20) p.username = VIEW_USER;
      else p.username = cleanUser(p.username);
    });
    if (isBlocked || isBlockedByThem) posts2 = [];
    myPosts = posts2;
    document.getElementById('postCount').textContent = myPosts.length;
    document.getElementById('tabPosts').innerHTML = `⊞ Posts`;
    document.getElementById('tabReels').innerHTML = `Reels`;
    document.getElementById('tabSaved').innerHTML = `Saved`;
    renderGrid(myPosts);
    loadHighlights();
    document.getElementById('followerCount').textContent = (viewFollowersRes.data || []).length || 0;
    document.getElementById('followingCount').textContent = (viewFollowingRes.data || []).length || 0;
    if (new URLSearchParams(location.search).get('tab') === 'saved') showTab('saved');
  } catch(e) {
    pixoroShowError('init() Crash: ' + e.message);
    _INIT_DONE = false;
  }
}
window.init = init;

async function pixoroOpenFollowList(type) {
  let modal = document.getElementById('followModal');
  let title = document.getElementById('followModalTitle');
  let listEl = document.getElementById('followModalList');
  let targetId = VIEW_PROFILE ? VIEW_PROFILE.id : ME_ID;
  if (type === 'posts') {
    title.innerText = 'Posts (' + myPosts.length + ')';
    listEl.innerHTML = myPosts.map(p => {
      let url = p.media_url || p.video_url || p.image_url || '';
      return `<div style="display:flex;gap:10px;padding:10px 16px;border-bottom:1px solid #222;align-items:center"><img src="${url}" style="width:44px;height:44px;object-fit:cover;border-radius:8px;background:#000"><div style="flex:1"><b style="color:#fff">${cleanUser(p.username)}</b><div style="font-size:12px;color:#888">${p.caption || 'Just Pixoro'}</div></div><button onclick="location.href='reels.html?id=${p.id}'" class="whiteBtn">Open</button></div>`;
    }).join('') || '<div style="color:#888;text-align:center;padding:20px">No posts yet</div>';
    modal.classList.add('show');
    return;
  }
  let supa = pixoroProfileGetSupa();
  if (!supa) return;
  let { data: list } = type === 'following'
    ? await supa.from('follows').select('*').eq('follower_id', targetId).eq('status', 'accepted')
    : await supa.from('follows').select('*').eq('following_id', targetId).eq('status', 'accepted');
  list = list || [];
  let ids = list.map(f => type === 'following' ? f.following_id : f.follower_id).filter(Boolean);
  let profsMap = {};
  if (ids.length) {
    let { data: profs } = await supa.from('profiles').select('id,username,avatar_url,profile_pic,photo_url').in('id', ids);
    (profs || []).forEach(p => profsMap[String(p.id)] = p);
  }
  title.innerText = type === 'following' ? 'Following (' + list.length + ')' : 'Followers (' + list.length + ')';
  let html = list.map(f => {
    let pid = type === 'following' ? f.following_id : f.follower_id;
    if (blockedUsers.includes(String(pid))) return '';
    let pr = profsMap[String(pid)] || allProfiles.find(p => String(p.id) === String(pid));
    let uname = pr ? cleanUser(pr.username) : displayNameFor(pid);
    if (!uname || uname === 'user') uname = displayNameFor(pid);
    let pfp = pr ? getPfpFrom(pr) : '';
    let pfpHtml = pfp
      ? `<img src="${pfp}" onerror="pfpErr(this,'${uname}')" onclick="location.href='profile.html?u=${pid}'" style="width:36px;height:36px;border-radius:50%;object-fit:cover;cursor:pointer">`
      : `<div style="width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#ff5ea8,#ff7a00);display:grid;place-items:center;font-weight:900;color:#fff">${letterFor(uname)}</div>`;
    let tick2 = pr && window.goldTickHTML ? window.goldTickHTML(pr) : '';
    let isF = window.PIXORO_FOLLOWING ? window.PIXORO_FOLLOWING.has(String(pid)) : false;
    return `<div style="display:flex;align-items:center;gap:10px;padding:10px 16px;border-bottom:1px solid #222">${pfpHtml}<b style="flex:1;color:#fff;cursor:pointer" onclick="location.href='profile.html?u=${pid}'">${uname}${tick2}</b>${String(pid) === String(ME_ID) ? '<span style="color:#888;font-size:12px">You</span>' : `<button data-follow-user="${uname}" data-follow-username="${uname}" onclick="pixoroToggleFollow('${uname}',this)" class="whiteBtn followBtnPerusa">${isF ? 'Following' : 'Follow'}</button>`}</div>`;
  }).join('') || `<div style="color:#888;text-align:center;padding:20px">No ${type} yet</div>`;
  listEl.innerHTML = html;
  modal.classList.add('show');
  cleanFollowBtnsProfile();
}
window.pixoroOpenFollowList = pixoroOpenFollowList;

async function loadHighlights() {
  let supa = pixoroProfileGetSupa();
  if (!supa) return;
  let h = document.getElementById('highlightList');
  if (!h) return;
  if (blockedUsers.includes(String(VIEW_PROFILE.id))) { h.style.display = 'none'; return; }
  let { data: st } = await supa.from('stories').select('*').eq('user_id', VIEW_PROFILE.id).eq('is_highlight', true).order('created_at', { ascending: false });
  let list = (st || []);
  if (!list.length) {
    let fromPosts = myPosts.filter(p => p.is_highlight === true);
    if (fromPosts.length) list = fromPosts;
  }
  allHighlights = list;
  if (!list.length) { h.style.display = 'none'; h.innerHTML = ''; return; }
  let groups = {};
  list.forEach(s => {
    let n = s.highlight_name || 'Highlight';
    if (!groups[n]) groups[n] = s;
    else if (s.highlight_cover) groups[n] = s;
  });
  let grouped = Object.entries(groups).map(([name, s]) => {
    let cover = s.highlight_cover || list.find(x => (x.highlight_name || 'Highlight') === name && x.highlight_cover)?.highlight_cover || s.image_url || s.media_url || s.image || '';
    return { name, cover };
  });
  h.style.display = 'flex';
  h.innerHTML = grouped.map(g => `<div class="h-item" data-hl="${g.name}" onclick="location.href='story-view.html?u=${VIEW_USER}'"><div class="h-circle"><img src="${g.cover}" onerror="this.style.display='none'"></div><div class="h-text">${g.name}</div></div>`).join('');
}
window.loadHighlights = loadHighlights;

function openHighlightEdit(name) {
  if (String(VIEW_PROFILE.id) !== String(ME_ID)) return;
  editingHL = name;
  editingCover = '';
  document.getElementById('hlEditName').value = name;
  let covers = allHighlights.filter(s => (s.highlight_name || 'Highlight') === name).map(s => s.image_url || s.media_url || s.image).filter(Boolean);
  let unique = [...new Set(covers)];
  document.getElementById('hlCoverPicker').innerHTML = `<div onclick="document.getElementById('hlCoverInput').click()" style="min-width:62px;height:62px;border-radius:50%;background:#222;display:grid;place-items:center;font-size:22px;border:2px dashed #fff;cursor:pointer">📸</div>` + unique.map(u => `<img src="${u}" onclick="selectHLCover('${u}')" class="hlCover">`).join('');
  document.getElementById('hlEditSheet').style.display = 'flex';
}
window.openHighlightEdit = openHighlightEdit;

function selectHLCover(url) {
  editingCover = url;
  document.querySelectorAll('#hlCoverPicker .hlCover').forEach(i => i.style.border = '2px solid #333');
  if (window.event && window.event.target) window.event.target.style.border = '2px solid #00ff66';
}
window.selectHLCover = selectHLCover;

async function saveHighlightEdit() {
  let newName = document.getElementById('hlEditName').value.trim() || editingHL;
  let supa = pixoroProfileGetSupa();
  let upd = { highlight_name: newName };
  if (editingCover) upd.highlight_cover = editingCover;
  await supa.from('stories').update(upd).eq('user_id', ME_ID).eq('highlight_name', editingHL).eq('is_highlight', true);
  document.getElementById('hlEditSheet').style.display = 'none';
  loadHighlights();
}
window.saveHighlightEdit = saveHighlightEdit;

async function deleteHighlight() {
  let supa = pixoroProfileGetSupa();
  await supa.from('stories').update({ is_highlight: false, highlight_name: null, highlight_cover: null }).eq('user_id', ME_ID).eq('highlight_name', editingHL).eq('is_highlight', true);
  document.getElementById('hlEditSheet').style.display = 'none';
  loadHighlights();
}
window.deleteHighlight = deleteHighlight;

async function unblockUserMain() {
  let supa = pixoroProfileGetSupa();
  await supa.from('blocked_users').delete().eq('user_id', ME_ID).eq('blocked_user_id', VIEW_PROFILE.id);
  blockedUsers = blockedUsers.filter(x => x !== String(VIEW_PROFILE.id));
  document.getElementById('blockedBanner').style.display = 'none';
  let isFollow = window.PIXORO_FOLLOWING ? window.PIXORO_FOLLOWING.has(String(VIEW_PROFILE.id)) : false;
  document.getElementById('actionArea').innerHTML = `<button class="btn btnPrimary followBtnPerusa" id="followBtnMain" data-follow-user="${VIEW_USER}" onclick="pixoroToggleFollow('${VIEW_USER}',this)">${isFollow ? 'Following' : 'Follow'}</button><button class="btn" onclick="openMessageFriend()">Message</button>`;
  cleanFollowBtnsProfile();
  setTimeout(() => location.reload(), 500);
}
window.unblockUserMain = unblockUserMain;

async function blockPostUser(postId) {
  let p = [...myPosts, ...savedPosts].find(x => String(x.id) === String(postId));
  if (!p) return;
  if (window.pixoroBlockUser) window.pixoroBlockUser(cleanUser(p.username || ''));
}
window.blockPostUser = blockPostUser;

function renderGrid(list, emptyMsg) {
  if (!list.length) {
    document.getElementById('myGrid').innerHTML = `<div style="grid-column:1/4;text-align:center;padding:40px;color:#666">${emptyMsg || 'No posts yet'}</div>`;
    return;
  }
  document.getElementById('myGrid').innerHTML = list.map(p => {
    let best = getBestMedia(p);
    let mUrl = best.url || '';
    let reelIcon = best.isVid ? `<div class="gridReelIcon">▶️</div>` : '';
    if (best.isVid) return `<div class="gridItem" onclick="openPixoroPost('${p.id}')"><video src="${mUrl}" muted playsinline preload="metadata" style="width:100%;aspect-ratio:1/1;object-fit:cover;background:#000"></video>${reelIcon}</div>`;
    return `<div class="gridItem" onclick="openPixoroPost('${p.id}')"><img src="${mUrl}" onerror="this.src='https://via.placeholder.com/400x400/111/fff?text=Pixoro'" style="background:#000"></div>`;
  }).join('');
}
window.renderGrid = renderGrid;

async function loadSavedList() {
  let isMineNow = String(VIEW_PROFILE.id) === String(ME_ID);
  if (!isMineNow) { savedPosts = []; return; }
  let supa = pixoroProfileGetSupa();
  if (!supa) return;
  let { data: saves } = await supa.from('saves').select('*').eq('user_id', ME_ID).order('created_at', { ascending: false });
  saves = saves || [];
  let seen = new Set(), uniq = [];
  saves.forEach(s => {
    let k = String(s.post_id);
    if (!seen.has(k)) { seen.add(k); uniq.push(s); }
  });
  if (!uniq.length) { savedPosts = []; document.getElementById('tabSaved').innerHTML = `Saved`; return; }
  let ids = uniq.map(s => String(s.post_id)).filter(id => pixoroIsUuidLocal(id));
  let [postsRes, reelsRes] = await Promise.all([
    supa.from('posts').select('*').in('id', ids).then(r => r).catch(() => ({ data: [] })),
    supa.from('reels').select('*').in('id', ids).then(r => r).catch(() => ({ data: [] })),
  ]);
  let map = {};
  (postsRes.data || []).forEach(p => map[String(p.id)] = { ...p, _from: 'posts' });
  (reelsRes.data || []).forEach(p => { if (!map[String(p.id)]) map[String(p.id)] = { ...p, _from: 'reels' }; });
  savedPosts = ids.map(id => map[id]).filter(Boolean).filter(p => !p.is_archived);
  document.getElementById('tabSaved').innerHTML = `Saved`;
}

function savedTouchStart(id) {
  if (currentTab !== 'saved') return;
  savedLongPressed = false;
  clearTimeout(savedTouchTimer);
  savedTouchTimer = setTimeout(() => { savedLongPressed = true; openSavedUnsaveMenu(id); }, 600);
}
function savedTouchEnd() { clearTimeout(savedTouchTimer); }
function savedLongPress(id) {
  if (currentTab !== 'saved') return;
  savedLongPressed = true;
  openSavedUnsaveMenu(id);
}
window.savedTouchStart = savedTouchStart;
window.savedTouchEnd = savedTouchEnd;
window.savedLongPress = savedLongPress;

function openSavedUnsaveMenu(id) {
  let menu = document.getElementById('pixoroMenu');
  menu.innerHTML = `<div class="delete" onclick="unsaveFromProfile('${id}')">Unsave - Remove</div><div onclick="hideMenu()" style="border:0;color:#888">Cancel</div>`;
  menu.style.display = 'block';
}
window.openSavedUnsaveMenu = openSavedUnsaveMenu;

function isOwnerOfPost(p) {
  if (!p) return false;
  if (p.user_id && String(p.user_id) === String(ME_ID)) return true;
  if (cleanUser(p.username) === cleanUser(ME_RAW)) return true;
  return false;
}

function openPixoroPost(id) {
  if (currentTab === 'saved') {
    if (savedLongPressed) { savedLongPressed = false; return; }
    let p = savedPosts.find(x => String(x.id) === String(id)) || [...myPosts, ...savedPosts].find(x => String(x.id) === String(id));
    if (!p) return;
    if (p._from === 'reels') location.href = 'reels.html?id=' + id;
    else location.href = 'index.html?id=' + id;
    return;
  }
  let p = [...myPosts, ...savedPosts].find(x => String(x.id) == String(id));
  if (!p) return;
  let isMine = isOwnerOfPost(p);
  let menu = document.getElementById('pixoroMenu');
  if (isMine) {
    menu.innerHTML = `<div onclick="location.href='index.html?id=${id}'">👁️ Open Post</div><div onclick="location.href='reels.html?id=${id}'">🎬 Open Reel</div><div onclick="sharePixoroPost('${id}')">🔗 Share</div><div onclick="savePixoroPost('${id}')">🔖 Save - Saved la Paaru</div><div onclick="pixoroRemoveFromGridLocal('${id}')">🙈 Remove from Grid - Image Safe</div><div class="delete" onclick="deletePixoroPost('${id}')">🗑️ Delete</div><div onclick="hideMenu()" style="border:0;color:#888">Cancel</div>`;
  } else {
    menu.innerHTML = `<div onclick="location.href='index.html?id=${id}'">👁️ Open Post</div><div onclick="location.href='reels.html?id=${id}'">🎬 Open Reel</div><div onclick="sharePixoroPost('${id}')">🔗 Share</div><div onclick="savePixoroPost('${id}')">🔖 Save - Saved la Paaru - Friend Save</div><div onclick="hidePostLocal('${id}')">🙈 Hide for Me - Local mattum</div><div class="blockBtn" onclick="blockPostUser('${id}')">🚫 Block User - White Style</div><div onclick="hideMenu()" style="border:0;color:#888">Cancel</div>`;
  }
  menu.style.display = 'block';
}
window.openPixoroPost = openPixoroPost;

function hideMenu() { document.getElementById('pixoroMenu').style.display = 'none'; }
window.hideMenu = hideMenu;

function hidePostLocal(id) {
  hideMenu();
  if (!hiddenLocalIds.includes(String(id))) hiddenLocalIds.push(String(id));
  myPosts = myPosts.filter(p => String(p.id) !== String(id));
  renderGrid(currentTab === 'reels' ? myPosts.filter(isReelPost) : myPosts);
  showToast('Hidden for you da');
}
window.hidePostLocal = hidePostLocal;

async function pixoroRemoveFromGridLocal(id) {
  hideMenu();
  let p = [...myPosts, ...savedPosts].find(x => String(x.id) === String(id));
  if (!isOwnerOfPost(p)) { showToast('Un post mattum remove panna mudiyum da'); return; }
  let supa = pixoroProfileGetSupa();
  if (!supa) return;
  let { error } = await supa.from('posts').update({ is_archived: true }).eq('id', id);
  if (error) return showToast('Remove Aagala da');
  myPosts = myPosts.filter(p => String(p.id) !== String(id));
  renderGrid(currentTab === 'reels' ? myPosts.filter(isReelPost) : myPosts);
}
window.pixoroRemoveFromGridLocal = pixoroRemoveFromGridLocal;

async function deletePixoroPost(id) {
  hideMenu();
  let p = [...myPosts, ...savedPosts].find(x => String(x.id) === String(id));
  if (!isOwnerOfPost(p)) { showToast('Un post mattum delete panna mudiyum da'); return; }
  if (!confirm('Delete pannava da?')) return;
  let supa = pixoroProfileGetSupa();
  if (!supa) return;
  let { error } = await supa.from('posts').delete().eq('id', id);
  if (error) return showToast('Delete Aagala da');
  myPosts = myPosts.filter(p => String(p.id) !== String(id));
  renderGrid(currentTab === 'reels' ? myPosts.filter(isReelPost) : myPosts);
}
window.deletePixoroPost = deletePixoroPost;

async function savePixoroPost(id) {
  hideMenu();
  if (!pixoroIsUuidLocal(ME_ID) || !pixoroIsUuidLocal(id)) return;
  let supa = pixoroProfileGetSupa();
  if (!supa) return;
  let { error } = await supa.from('saves').upsert({ post_id: id, user_id: ME_ID }, { onConflict: 'post_id,user_id' });
  if (error && !String(error.message).includes('duplicate')) return showToast('Save Aagala da');
  if (currentTab === 'saved') showTab('saved');
}
window.savePixoroPost = savePixoroPost;

async function unsaveFromProfile(id) {
  hideMenu();
  let supa = pixoroProfileGetSupa();
  if (!supa) return;
  await supa.from('saves').delete().eq('post_id', id).eq('user_id', ME_ID);
  savedPosts = savedPosts.filter(p => String(p.id) !== String(id));
  document.getElementById('tabSaved').innerHTML = `Saved`;
  renderGrid(savedPosts, 'No saved posts da');
}
window.unsaveFromProfile = unsaveFromProfile;

function sharePixoroPost(id) {
  hideMenu();
  navigator.clipboard.writeText(location.origin + '/index.html?id=' + id);
}
window.sharePixoroPost = sharePixoroPost;

async function showTab(type) {
  currentTab = type;
  document.getElementById('tabPosts').classList.toggle('active', type == 'all');
  document.getElementById('tabReels').classList.toggle('active', type == 'reels');
  let st = document.getElementById('tabSaved');
  if (st) st.classList.toggle('active', type == 'saved');
  if (type == 'saved') { await loadSavedList(); renderGrid(savedPosts, 'No saved posts da'); return; }
  let list = myPosts;
  if (type == 'reels') list = myPosts.filter(isReelPost);
  renderGrid(list);
}
window.showTab = showTab;

function openSettings() { document.getElementById('setSheet').style.display = 'flex'; }
window.openSettings = openSettings;

function openEditSheet() {
  if (!VIEW_PROFILE || String(VIEW_PROFILE.id) !== String(ME_ID)) return;
  document.getElementById('editName').value = VIEW_PROFILE.full_name || VIEW_PROFILE.display_name || '';
  document.getElementById('editUsername').value = VIEW_USER;
  document.getElementById('editBio').value = VIEW_PROFILE.bio || '';
  document.getElementById('editLink').value = VIEW_PROFILE.link || VIEW_PROFILE.website || '';
  document.getElementById('editSheet').style.display = 'flex';
}
window.openEditSheet = openEditSheet;

async function doPixoroLogout() {
  let supa = pixoroProfileGetSupa();
  if (!supa) return;
  await supa.auth.signOut();
  location.href = 'login.html';
}
window.doPixoroLogout = doPixoroLogout;

async function saveEdit() {
  let supa = pixoroProfileGetSupa();
  if (!supa) return alert('Supabase connect aagala da');
  let { data: { user } } = await supa.auth.getUser();
  if (!user) return alert('Login pannala da');
  let n = document.getElementById('editName').value.trim();
  let u = cleanUser(document.getElementById('editUsername').value.trim());
  let b = document.getElementById('editBio').value;
  let l = document.getElementById('editLink').value.trim();
  if (!u) return showToast('Username podu da');
  let photoUrl = null;
  if (pixoroSelectedPfpFile) {
    let fileName = user.id + '/' + Date.now() + '_profile.jpg';
    let { error: upErr } = await supa.storage.from('avatars').upload(fileName, pixoroSelectedPfpFile, { upsert: true, contentType: 'image/jpeg' });
    if (upErr) return alert('Upload fail da: ' + upErr.message);
    let { data } = supa.storage.from('avatars').getPublicUrl(fileName);
    photoUrl = data.publicUrl;
  }
  let updateData = { display_name: n, full_name: n, username: u, bio: b, link: l, website: l };
  if (photoUrl) {
    updateData.avatar_url = photoUrl;
    updateData.profile_pic = photoUrl;
    updateData.photo_url = photoUrl;
  }
  let { error } = await supa.from('profiles').update(updateData).eq('id', user.id);
  if (error) {
    if (error.message.includes('full_name')) {
      let fallback = { username: u, display_name: n, bio: b, link: l, website: l };
      if (photoUrl) fallback.avatar_url = photoUrl;
      let { error: e2 } = await supa.from('profiles').update(fallback).eq('id', user.id);
      if (e2) return showToast('Save Aagala da');
    } else return alert('Save fail da: ' + error.message);
  }
  if (photoUrl) { window.MY_PFP = photoUrl; window.ME_PFP = photoUrl; }
  if (u !== ME_RAW) {
    supa.from('posts').update({ username: u }).eq('username', ME_RAW).then(() => {});
    supa.from('stories').update({ username: u }).eq('username', ME_RAW).then(() => {});
  }
  showToast('Server la save aayiduchu da ✅');
  pixoroSelectedPfpFile = null;
  pixoroCropFile = null;
  document.getElementById('editSheet').style.display = 'none';
  setTimeout(() => { location.href = 'profile.html?u=' + user.id; }, 600);
}
window.saveEdit = saveEdit;

function shareProfile() {
  navigator.clipboard.writeText(location.origin + '/profile.html?u=' + VIEW_PROFILE.id);
}
window.shareProfile = shareProfile;

let cropX = 0, cropY = 0, cropScale = 1, cropDragging = false;
let cropStartX = 0, cropStartY = 0, cropOrigX = 0, cropOrigY = 0;
let cropImgEl = document.getElementById('cropImg');

function updateCropTransform() {
  if (!cropImgEl) return;
  cropImgEl.style.transform = `translate(-50%,-50%) translate(${cropX}px,${cropY}px) scale(${cropScale})`;
}

function openCrop(src) {
  cropX = 0; cropY = 0; cropScale = 1;
  let zr = document.getElementById('zoomRange');
  if (zr) zr.value = 1;
  if (cropImgEl) {
    cropImgEl.src = src;
    cropImgEl.onload = () => {
      let w = cropImgEl.naturalWidth, h = cropImgEl.naturalHeight;
      if (w > h) { cropImgEl.style.width = 'auto'; cropImgEl.style.height = '280px'; }
      else { cropImgEl.style.width = '280px'; cropImgEl.style.height = 'auto'; }
      updateCropTransform();
    };
  }
  document.getElementById('cropOverlay').style.display = 'flex';
  document.getElementById('editSheet').style.display = 'none';
}

function closeCrop() { document.getElementById('cropOverlay').style.display = 'none'; }
window.closeCrop = closeCrop;

function resetCrop() {
  cropX = 0; cropY = 0; cropScale = 1;
  let z = document.getElementById('zoomRange');
  if (z) z.value = 1;
  updateCropTransform();
}
window.resetCrop = resetCrop;

function applyCrop() {
  let cropImg = document.getElementById('cropImg');
  if (!cropImg || !pixoroCropFile) {
    let ov = document.getElementById('cropOverlay');
    if (ov) ov.style.display = 'none';
    return;
  }
  let canvas = document.createElement('canvas');
  let size = 400;
  canvas.width = size; canvas.height = size;
  let ctx = canvas.getContext('2d');
  let iw = cropImg.naturalWidth, ih = cropImg.naturalHeight;
  let s = Math.min(iw, ih);
  let sx = (iw - s) / 2, sy = (ih - s) / 2;
  ctx.drawImage(cropImg, sx, sy, s, s, 0, 0, size, size);
  canvas.toBlob((blob) => {
    if (blob) {
      pixoroSelectedPfpFile = new File([blob], 'profile.jpg', { type: 'image/jpeg' });
      let ep = document.getElementById('editPfpPreview');
      if (ep) ep.src = URL.createObjectURL(blob);
    }
    document.getElementById('cropOverlay').style.display = 'none';
    document.getElementById('editSheet').style.display = 'flex';
  }, 'image/jpeg', 0.9);
}
window.applyCrop = applyCrop;

let _zr = document.getElementById('zoomRange');
if (_zr) _zr.addEventListener('input', e => { cropScale = parseFloat(e.target.value); updateCropTransform(); });

let circle = document.getElementById('cropCircle');
if (circle) {
  circle.addEventListener('pointerdown', e => {
    cropDragging = true; cropStartX = e.clientX; cropStartY = e.clientY; cropOrigX = cropX; cropOrigY = cropY;
    circle.setPointerCapture(e.pointerId);
  });
  circle.addEventListener('pointermove', e => {
    if (!cropDragging) return;
    cropX = cropOrigX + (e.clientX - cropStartX);
    cropY = cropOrigY + (e.clientY - cropStartY);
    cropX = Math.max(-100, Math.min(100, cropX));
    cropY = Math.max(-100, Math.min(100, cropY));
    updateCropTransform();
  });
  circle.addEventListener('pointerup', () => cropDragging = false);
}

let _pfpInput = document.getElementById('pfpInput');
if (_pfpInput) _pfpInput.addEventListener('change', e => {
  let f = e.target.files[0];
  if (!f) return;
  pixoroCropFile = f;
  let r = new FileReader();
  r.onload = ev => {
    openCrop(ev.target.result);
    let ep = document.getElementById('editPfpPreview');
    if (ep) ep.src = ev.target.result;
  };
  r.readAsDataURL(f);
});

let _hlIn = document.getElementById('hlCoverInput');
if (_hlIn) _hlIn.addEventListener('change', e => {
  let f = e.target.files[0];
  if (!f) return;
  let r = new FileReader();
  r.onload = ev => { editingCover = ev.target.result; };
  r.readAsDataURL(f);
});

window.addEventListener('pixoroFollowChanged', () => { updateFollowMsg(); syncProfileFollow(); });
window.addEventListener('error', function(e) {
  let d = document.getElementById('debugBox');
  if (d) { d.style.display = 'block'; d.innerText = 'ERROR: ' + e.message; }
});

init();
