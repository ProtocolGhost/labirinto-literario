import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import supabase from '../lib/supabase'

export default function ProfilePage() {
  const [profile, setProfile] = useState(null)

  const [userEmail, setUserEmail] = useState('');
  useEffect(() => {
    let mounted = true
    ;(async () => {
      if (!supabase) return
      const user = await supabase.auth.getUser()
      const userId = user.data?.user?.id
      const email = user.data?.user?.email || '';
      if (mounted) setUserEmail(email);
      if (!userId) return
      const { data } = await supabase.from('profiles').select('*').eq('id', userId).single()
      if (mounted) setProfile(data)
    })()
    return () => { mounted = false }
  }, [])

  const navigate = useNavigate();

  const handleEditProfile = () => navigate('/editar-perfil')
  const handleViewLoans = () => navigate('/emprestimos')
  const handleViewBooks = () => navigate('/obras')
  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  if (!supabase) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <div className="max-w-lg w-full bg-[rgba(8,6,12,0.6)] p-6 rounded-lg text-center text-sm text-gray-200">Supabase não está configurado. Configure as variáveis de ambiente em <code>.env.local</code>.</div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-300">Carregando perfil...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-start justify-center px-6 py-12">
      <div className="w-full max-w-4xl rounded-2xl bg-[rgba(8,6,12,0.6)] p-8 shadow-2xl ring-1 ring-white/5 backdrop-blur">
        <div className="flex items-center gap-6">
          <div className="flex-shrink-0">
            <div className="h-24 w-24 rounded-full bg-gradient-to-br from-indigo-600 to-indigo-400 flex items-center justify-center text-white text-xl font-bold">{(profile.full_name || 'U').slice(0,1)}</div>
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-white">{profile.full_name}</h2>
            <p className="text-sm text-gray-300">{userEmail}</p>
          </div>
          <div className="ml-auto flex gap-3">
            <button onClick={handleEditProfile} className="inline-flex items-center gap-2 rounded-md bg-white/6 px-4 py-2 text-sm font-medium text-white hover:bg-white/10">Editar Perfil</button>
            <button onClick={handleLogout} className="inline-flex items-center gap-2 rounded-md bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-500">Sair</button>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-300">Informações</h3>
            <div className="rounded-lg bg-[rgba(255,255,255,0.02)] p-4">
              <p className="text-sm text-gray-200"><span className="text-gray-400">Nome: </span>{profile.full_name || '-'}</p>
              <p className="text-sm text-gray-200 mt-2"><span className="text-gray-400">Telefone: </span>{profile.phone || '-'}</p>
              <p className="text-sm text-gray-200 mt-2"><span className="text-gray-400">Endereço: </span>{profile.address || '-'}</p>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-300">Ações</h3>
            <div className="rounded-lg bg-[rgba(255,255,255,0.02)] p-4 flex flex-col gap-3">
              <button onClick={handleViewLoans} className="w-full text-left rounded-md bg-gray-600 hover:bg-gray-500 px-4 py-2 text-white">Ver Empréstimos</button>
              <button onClick={handleViewBooks} className="w-full text-left rounded-md bg-gray-500 hover:bg-gray-400 px-4 py-2 text-white">Visualizar Obras</button>
              {profile.role === 'bibliotecario' && (
                <button onClick={() => navigate('/painel-emprestimos')} className="w-full text-left rounded-md bg-yellow-600 px-4 py-2 text-white">Painel de Empréstimos</button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
