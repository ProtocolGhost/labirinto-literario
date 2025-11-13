import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import supabase from '../lib/supabase'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)

    if (!supabase) {
      setMessage({ type: 'error', text: 'Supabase não está configurado. Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY em .env.local.' })
      setLoading(false)
      return
    }

    try {
      const res = await supabase.auth.signInWithPassword({ email, password })
      if (res.error) throw res.error

      // sucesso: redireciona para profile
      navigate('/profile')
    } catch (err) {
      setMessage({ type: 'error', text: err.message || String(err) })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-md rounded-2xl bg-[rgba(8,6,12,0.6)] p-8 text-center shadow-2xl ring-1 ring-white/5 backdrop-blur">
        <h2 className="text-3xl font-extrabold text-white mb-2">Entrar</h2>
        <p className="text-sm text-gray-300 mb-6">Acesse sua conta para continuar</p>

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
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
              className="mt-2 w-full rounded-lg bg-white/3 border border-white/10 px-3 py-2 text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-white font-semibold hover:bg-indigo-500 disabled:opacity-60"
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        {message && (
          <div className={`mt-4 rounded-md px-4 py-2 text-sm ${message.type === 'success' ? 'bg-emerald-100 text-emerald-800' : message.type === 'error' ? 'bg-rose-100 text-rose-800' : 'bg-sky-100 text-sky-800'}`}>
            {message.text}
          </div>
        )}

        <div className="mt-6 text-sm text-gray-400">
          Não tem conta? <Link to="/cadastro" className="text-indigo-300 hover:underline">Cadastre-se</Link>
        </div>
      </div>
    </div>
  )
}
