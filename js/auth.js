import { supabase } from './supabase.js'

// ✅ v1169 FIX - Signup - Pudhu ID ku - Pudhu Profile ID da - Auth ID Vera da
export async function signup(email, password, username){
  const { data, error } = await supabase.auth.signUp({ email, password })
  if(error) { alert(error.message); return }
  
  const cleanName = username.toLowerCase().trim()
  const userId = data.user.id

  // ✅ SECRET da - id Vera - owner_id Vera da - Idhu Dhaan Instagram Secret da
  const { error: pError } = await supabase.from('profiles').insert({ 
    username: cleanName, 
    owner_id: userId, // ✅ Auth ID ah - owner_id la Podu da - id la Podadha da
    verified: cleanName === 'giri'
  })
  if(pError){ alert(pError.message); return }

  // ✅ Active ID ah Save Pannu da - First ID Dhaan Active da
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

  // ✅ Login Panna - Active ID Illana - First ID ah Active ah Podu da
  let activeId = localStorage.getItem('pixoro_active_id')
  if(!activeId){
    const { data: prof } = await supabase.from('profiles').select('*').eq('owner_id', userId).order('created_at',{ascending:true}).limit(1).single()
    if(prof){
      localStorage.setItem('pixoro_active_id', prof.id)
      localStorage.setItem('pixoro_username', prof.username)
    }
  }
  location.href = 'feed.html'
}

// ✅ MAIN FIX da - Active ID ah Dhaan Paakkanum da - Auth ID ah Illa da
export async function getRealProfile(){
  const { data:{user} } = await supabase.auth.getUser()
  if(!user){ location.href='login.html'; return null }
  localStorage.setItem('pixoro_auth_id', user.id)

  const activeId = localStorage.getItem('pixoro_active_id')
  let profile = null

  // ✅ 1. Active ID Irundha - Adha Eduthuko da
  if(activeId){
    const { data } = await supabase.from('profiles').select('*').eq('id', activeId).single()
    if(data) profile = data
  }

  // ✅ 2. Active ID Illana - Owner oda First ID ah Eduthuko da
  if(!profile){
    const { data } = await supabase.from('profiles').select('*').eq('owner_id', user.id).order('created_at',{ascending:true}).limit(1).single()
    profile = data
    if(profile) localStorage.setItem('pixoro_active_id', profile.id)
  }

  return { user, profile }
}

// ✅ Switch Panna - Idhu Dhaan da
export function pixoroSwitchAccount(profileId){
  localStorage.setItem('pixoro_active_id', profileId)
  location.href = 'profile.html'
}

// ✅ Sontha ID ya nu Paakkuradhu da - Follow Vara Koodadhu da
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
  location.href = 'index.html'
}

export { supabase }
