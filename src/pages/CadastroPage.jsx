import { useState } from 'react'
import { Link } from 'react-router-dom'
import supabase from '../lib/supabase'

export default function CadastroPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)
    if (!supabase) {
      setMessage({ type: 'error', text: 'Supabase não está configurado. Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY em .env.local.' })
      setLoading(false)
      return
    }

    // Sanitize / validações básicas antes de enviar
    const trimmedEmail = email.trim()
    const trimmedFullName = fullName.trim()
    const trimmedPhone = phone.trim()
    const trimmedAddress = address.trim()
    const pwd = String(password || '')

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(trimmedEmail)) {
      setMessage({ type: 'error', text: 'Email inválido. Use um email no formato nome@dominio.com.' })
      setLoading(false)
      return
    }

    if (pwd.length < 6) {
      setMessage({ type: 'error', text: 'A senha deve ter pelo menos 6 caracteres.' })
      setLoading(false)
      return
    }

    try {
      const { data, error } = await supabase.auth.signUp({ email: trimmedEmail, password: pwd })
      if (error) throw error

      // O signUp pode não autenticar o usuário automaticamente (confirmação por e-mail ativada)
      const userId = data?.user?.id

      if (!userId) {
        // Sem userId: pedir ao usuário para confirmar o e-mail
        setMessage({ type: 'info', text: 'Registro enviado. Verifique seu e-mail para confirmar a conta.' })
        return
      }

      // Se chegamos aqui, temos um userId — tentamos criar/atualizar o profile
      // Agora o perfil deve ser criado automaticamente pelo trigger no servidor.
      // A criação pode levar alguns milissegundos após o signup; aplicamos um pequeno backoff.
      await new Promise(r => setTimeout(r, 600))
      let tries = 0
      let profileRow = null
      while (tries < 3) {
        try {
          const res = await supabase
            .from('profiles')
            .select('id, full_name, phone, address')
            .eq('id', userId)
            .single()
          if (!res.error && res.data) {
            profileRow = res.data
            break
          }
          // Ignora 404/406 (sem linhas) e repete mais tarde
          if (res.error && (res.status === 404 || res.status === 406)) {
            // no-op
          } else if (res.error) {
            // Loga outros erros mas continua tentando mais uma vez
            console.warn('profiles select transient error:', res.error)
          }
        } catch (selectErr) {
          console.warn('profiles select threw error:', selectErr)
        }
        await new Promise(r => setTimeout(r, 500))
        tries++
      }
      if (profileRow) {
        // Atualiza dados complementares do perfil (nome/telefone/endereço)
        try {
          const upd = await supabase
            .from('profiles')
            .update({ full_name: trimmedFullName, phone: trimmedPhone, address: trimmedAddress })
            .eq('id', userId)
          if (upd.error) {
            console.warn('Profile exists but update failed:', upd.error)
          }
        } catch (updErr) {
          console.warn('profiles update threw error:', updErr)
        }
      }
      setMessage({ type: 'success', text: profileRow ? 'Conta criada com sucesso.' : 'Conta criada. Perfil pendente de criação no servidor (tente atualizar a página).' })
    } catch (err) {
      console.error('Signup error', err)
      setMessage({ type: 'error', text: err.message || String(err) })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-lg rounded-2xl bg-[rgba(8,6,12,0.6)] p-8 text-center shadow-2xl ring-1 ring-white/5 backdrop-blur">
        <h2 className="text-3xl font-extrabold text-white mb-2">Cadastro</h2>
        <p className="text-sm text-gray-300 mb-6">Crie sua conta para acessar o sistema</p>

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          <label className="block text-sm text-gray-200">
            Nome completo
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="mt-2 w-full rounded-lg bg-white/3 border border-white/10 px-3 py-2 text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </label>

          <label className="block text-sm text-gray-200">
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-2 w-full rounded-lg bg-white/3 border border-white/10 px-3 py-2 text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </label>

          <label className="block text-sm text-gray-200">
            Senha
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="mt-2 w-full rounded-lg bg-white/3 border border-white/10 px-3 py-2 text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </label>

          <label className="block text-sm text-gray-200">
            Telefone
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-2 w-full rounded-lg bg-white/3 border border-white/10 px-3 py-2 text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </label>

          <label className="block text-sm text-gray-200">
            Endereço
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="mt-2 w-full rounded-lg bg-white/3 border border-white/10 px-3 py-2 text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </label>

          <button type="submit" disabled={loading} className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-white font-semibold hover:bg-indigo-500 disabled:opacity-60">
            {loading ? 'Enviando...' : 'Criar conta'}
          </button>
        </form>

        <div className="mt-4 text-sm">
          <Link to="/login" className="text-indigo-300 hover:underline">Fazer Login</Link>
        </div>

        {message && (
          <div className={`mt-4 rounded-md px-4 py-2 text-sm ${message.type === 'success' ? 'bg-emerald-100 text-emerald-800' : message.type === 'error' ? 'bg-rose-100 text-rose-800' : 'bg-sky-100 text-sky-800'}`}>
            {message.text}
          </div>
        )}
      </div>
    </div>
  )
}
