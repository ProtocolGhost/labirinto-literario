import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import supabase from '../lib/supabase';

export default function EmprestimosPage() {
  const navigate = useNavigate();
  const [emprestimos, setEmprestimos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Função para recarregar empréstimos
  const fetchEmprestimos = async () => {
    setLoading(true);
    setError('');
    const user = await supabase.auth.getUser();
    const userId = user.data?.user?.id;
    if (!userId) {
      setError('Usuário não autenticado.');
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from('loans')
      .select('id, status, requested_at, due_date, returned_at, approved_at, copies(id, book_id, books(title))')
      .eq('user_id', userId)
      .order('requested_at', { ascending: false });
    if (error) {
      setError(error.message);
    } else {
      setEmprestimos(data || []);
    }
    setLoading(false);
  };

  useEffect(() => { fetchEmprestimos(); }, []);

  // Cancelar empréstimo
  const handleCancelar = async (id) => {
    if (!window.confirm('Deseja realmente cancelar este pedido de empréstimo?')) return;
    setLoading(true);
    setError('');
    try {
      const { error } = await supabase
        .from('loans')
        .update({ status: 'cancelled', cancelled_at: new Date().toISOString() })
        .eq('id', id);
      if (error) throw error;
      // Atualiza localmente (otimista) enquanto recarrega
      setEmprestimos(prev => prev.map(e => e.id === id ? ({ ...e, status: 'cancelled' }) : e));
      await fetchEmprestimos();
    } catch (err) {
      console.error('Erro ao cancelar empréstimo', err);
      setError(err?.message || String(err));
    } finally {
      setLoading(false);
    }
  };


  // Filtra empréstimos que não são devolvidos, cancelados nem rejeitados
  const emprestimosAtivos = emprestimos.filter(e => e.status !== 'returned' && e.status !== 'cancelled' && e.status !== 'rejected');
  return (
    <div className="min-h-screen px-6 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-extrabold text-white">Meus Empréstimos</h2>
        </div>

        {loading ? (
          <div className="text-gray-300">Carregando...</div>
        ) : error ? (
          <div className="rounded-md bg-rose-100 text-rose-800 px-4 py-3">{error}</div>
        ) : emprestimosAtivos.length === 0 ? (
          <div className="text-gray-300">Nenhum empréstimo encontrado.</div>
        ) : (
          <div className="space-y-4">
            {emprestimosAtivos.map(e => (
              <div key={e.id} className="rounded-lg bg-[rgba(255,255,255,0.03)] p-4 shadow-sm flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg text-white font-semibold">{e.copies?.books?.title || 'Livro desconhecido'}</h3>
                    <div className="text-sm text-gray-400">
                      {e.due_date || ''}
                    </div>
                  </div>
                  <p className="text-sm text-gray-300 mt-2">
                    {e.status === 'approved'
                      ? `Aprovado em ${e.approved_at ? new Date(e.approved_at).toLocaleDateString() : ''}`
                      : {
                          requested: 'Solicitado',
                          borrowed: 'Retirado',
                          returned: 'Devolvido',
                          rejected: 'Rejeitado',
                          cancelled: 'Cancelado'
                        }[e.status] || e.status
                    }
                  </p>
                  <p className="text-sm text-gray-400 mt-1">Solicitado em: {e.requested_at ? new Date(e.requested_at).toLocaleDateString() : ''}</p>
                </div>
                <div className="ml-4 flex-shrink-0 flex flex-col items-end gap-2">
                  {['requested','approved'].includes(e.status) ? (
                    <button onClick={() => handleCancelar(e.id)} disabled={loading} className="rounded-md bg-rose-600 px-3 py-1 text-sm text-white hover:bg-rose-500 disabled:opacity-60">Cancelar</button>
                  ) : (
                    <span className="text-sm text-gray-400">-</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 flex gap-3">
          <button onClick={() => navigate('/historico-emprestimos-cliente')} className="rounded-md bg-gray-600 hover:bg-gray-500 px-3 py-1 text-sm text-white">Histórico de Empréstimos</button>
          <button onClick={() => navigate('/profile')} className="rounded-md bg-gray-600 hover:bg-gray-500 px-3 py-1 text-sm text-white">Voltar ao Perfil</button>
        </div>
      </div>
    </div>
  );
}
