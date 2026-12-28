import { supabase } from './supabase.js'

// ✅ v1170 FINAL da - Ovvoru ID kum thani room key da - Vera user oda video varadhu da
export async function signup(email, password, username){
  const { data, error } = await supabase.auth.signUp({ email, password })
  if(error) { alert(error.message); return }
  
  const cleanName = username.toLowerCase().trim()
  const userId = data.user.id

  const { error: pError } = await supabase.from('profiles').insert({ 
    username: cleanName, 
    owner_id: userId,
    verified: cleanName === 'giri'
  })
  if(pError){ alert(pError.message); return }

  const { data: newProfile } = await supabase.from('profiles').select('*').eq('owner_id', userId).eq('username', cleanName).single()
  if(newProfile){
    localStorage.setItem('pixoro_auth_id', userId)
    localStorage.setItem('pixoro_active_id', newProfile.id)
    localStorage.setItem('pixoro_username', newProfile.username)
  }

  alert('Signup Success da Giri! 🔵')
  location.href = 'feed.html'
}

export async function login(email, password){
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if(error) { alert(error.message); return }
  const userId = data.user.id
  localStorage.setItem('pixoro_auth_id', userId)

  // ✅ FIX da - Pazhaya active_id vera user oda irundha delete pannu da
  let activeId = localStorage.getItem('pixoro_active_id')
  if(activeId){
    const { data: check } = await supabase.from('profiles').select('id').eq('id', activeId).eq('owner_id', userId).single()
    if(!check){
      localStorage.removeItem('pixoro_active_id')
      localStorage.removeItem('pixoro_username')
      activeId = null
    }
  }
  if(!activeId){
    const { data: prof } = await supabase.from('profiles').select('*').eq('owner_id', userId).order('created_at',{ascending:true}).limit(1).single()
    if(prof){
      localStorage.setItem('pixoro_active_id', prof.id)
      localStorage.setItem('pixoro_username', prof.username)
    }
  }
  location.href = 'feed.html'
}

export async function getRealProfile(){
  const { data:{user} } = await supabase.auth.getUser()
  if(!user){ location.href='login.html'; return null }
  localStorage.setItem('pixoro_auth_id', user.id)

  const activeId = localStorage.getItem('pixoro_active_id')
  let profile = null

  if(activeId){
    const { data } = await supabase.from('profiles').select('*').eq('id', activeId).eq('owner_id', user.id).single()
    if(data) profile = data
    else {
      localStorage.removeItem('pixoro_active_id')
      localStorage.removeItem('pixoro_username')
    }
  }
  if(!profile){
    const { data } = await supabase.from('profiles').select('*').eq('owner_id', user.id).order('created_at',{ascending:true}).limit(1).single()
    profile = data
    if(profile){
      localStorage.setItem('pixoro_active_id', profile.id)
      localStorage.setItem('pixoro_username', profile.username)
    }
  }
  return { user, profile }
}

// ✅ SECRET KEY da - Idha dhaan editor la use pannanum da
export function getMyRoomKey(){
  return localStorage.getItem('pixoro_active_id') 
      || localStorage.getItem('pixoro_auth_id') 
      || 'guest';
}
export function myProjectKey(pid){
  return 'pixoro_' + getMyRoomKey() + '_' + pid;
}
export function myStoragePath(fileName){
  return getMyRoomKey() + '/' + Date.now() + '_' + fileName;
}

export function pixoroSwitchAccount(profileId){
  localStorage.setItem('pixoro_active_id', profileId)
  location.href = 'profile.html'
}

export async function pixoroIsMyOwn(profileId){
  const { data:{user} } = await supabase.auth.getUser()
  if(!user) return false
  const { data } = await supabase.from('profiles').select('id').eq('id', profileId).eq('owner_id', user.id).single()
  return !!data
}

export async function initAuth(){
  const { data:{user} } = await supabase.auth.getUser()
  if(!user){ location.href='login.html'; return null }
  localStorage.setItem('pixoro_auth_id', user.id)
  return user
}

export async function getUser(){
  const { data } = await supabase.auth.getUser()
  return data.user
}

export async function logout(){
  await supabase.auth.signOut()
  localStorage.removeItem('pixoro_active_id')
  localStorage.removeItem('pixoro_auth_id')
  localStorage.removeItem('pixoro_username')
  location.href = 'index.html'
}

export { supabase }
