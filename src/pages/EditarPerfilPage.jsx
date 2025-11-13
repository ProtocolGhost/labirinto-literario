import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import supabase from '../lib/supabase';

export default function EditarPerfilPage() {
  const [profile, setProfile] = useState({ full_name: '', phone: '', address: '' });
  const [email, setEmail] = useState(''); // Somente leitura
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      const user = await supabase.auth.getUser();
      const userId = user.data?.user?.id;
      const userEmail = user.data?.user?.email || '';
      setEmail(userEmail);
      if (!userId) return;
      const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
      if (data) setProfile({
        full_name: data.full_name || '',
        phone: data.phone || '',
        address: data.address || ''
      });
      setLoading(false);
    })();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const user = await supabase.auth.getUser();
    const userId = user.data?.user?.id;
    const newEmail = (email || '').trim();

    // Validação simples de e-mail no cliente (RFC básica)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
    if (newEmail && !emailRegex.test(newEmail)) {
      setLoading(false);
      setError('Formato de e-mail inválido. Tente algo como nome@dominio.com');
      return;
    }
    // Atualiza perfil
    const { error: profileError } = await supabase
      .from('profiles')
      .update({
        full_name: profile.full_name,
        phone: profile.phone,
        address: profile.address
      })
      .eq('id', userId);
    // Remove lógica de alteração de e-mail
    // Atualiza senha
    let senhaError = null;
    if (senha) {
      const { error: sError } = await supabase.auth.updateUser({ password: senha });
      senhaError = sError;
    }
    setLoading(false);
    if (profileError || senhaError) {
      let errorMsg = profileError?.message || senhaError?.message || 'Erro ao atualizar perfil';
      if (senhaError && typeof senhaError === 'object') {
        errorMsg += `<br/>Detalhes: ${JSON.stringify(senhaError)}`;
      }
      if (profileError && typeof profileError === 'object') {
        errorMsg += `<br/>Detalhes: ${JSON.stringify(profileError)}`;
      }
      setError(errorMsg);
    } else {
      navigate('/profile');
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-gray-300">Carregando...</div>
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md rounded-2xl bg-[rgba(8,6,12,0.6)] p-8 text-white shadow-2xl ring-1 ring-white/5 backdrop-blur">
        <h2 className="text-2xl font-extrabold mb-4">Editar Perfil</h2>
        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          <label className="block text-sm text-gray-200">
            Nome
            <input type="text" value={profile.full_name} onChange={e => setProfile(p => ({...p, full_name: e.target.value}))} required className="mt-2 w-full rounded-lg bg-white/3 border border-white/10 px-3 py-2 text-gray-100" />
          </label>

          <label className="block text-sm text-gray-200">
            Email
            <input type="email" value={email} readOnly className="mt-2 w-full rounded-lg bg-white/6 border border-white/10 px-3 py-2 text-gray-300" />
          </label>

          <label className="block text-sm text-gray-200">
            Telefone
            <input type="text" value={profile.phone} onChange={e => setProfile(p => ({...p, phone: e.target.value}))} className="mt-2 w-full rounded-lg bg-white/3 border border-white/10 px-3 py-2 text-gray-100" />
          </label>

          <label className="block text-sm text-gray-200">
            Endereço
            <input type="text" value={profile.address} onChange={e => setProfile(p => ({...p, address: e.target.value}))} className="mt-2 w-full rounded-lg bg-white/3 border border-white/10 px-3 py-2 text-gray-100" />
          </label>

          <label className="block text-sm text-gray-200">
            Senha
            <input type="password" value={senha} onChange={e => setSenha(e.target.value)} placeholder="Nova senha" className="mt-2 w-full rounded-lg bg-white/3 border border-white/10 px-3 py-2 text-gray-100" />
          </label>

          {error && <div className="rounded-md bg-rose-100 text-rose-800 px-3 py-2" dangerouslySetInnerHTML={{__html: error}}></div>}

          <div className="flex items-center justify-end gap-3">
            <button type="button" onClick={() => navigate('/profile')} className="rounded-md bg-white/6 px-3 py-2 text-sm text-white hover:bg-white/10">Voltar ao Perfil</button>
            <button type="submit" className="rounded-md bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-500">Confirmar</button>
          </div>
        </form>
      </div>
    </div>
  );
}
