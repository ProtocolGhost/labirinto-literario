import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import supabase from '../lib/supabase';

export default function HistoricoEmprestimosPage() {
  const [showMotivo, setShowMotivo] = useState(false);
  const [motivoTexto, setMotivoTexto] = useState('');
  const navigate = useNavigate();
  const [isBibliotecario, setIsBibliotecario] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [emprestimos, setEmprestimos] = useState([]);

  const fetchEmprestimos = async () => {
    setLoading(true);
    setError('');
    const { data, error } = await supabase
      .from('loans')
      .select('*, user_id, profiles(full_name), copies(id, book_id, books(title))')
      .in('status', ['returned','rejected','cancelled'])
      .order('returned_at', { ascending: false });
    if (error) {
      setError(error.message);
    } else {
      setEmprestimos(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError('');
      // Verifica bibliotecário
      const user = await supabase.auth.getUser();
      const userId = user.data?.user?.id;
      if (userId) {
        const { data: profile } = await supabase.from('profiles').select('role').eq('id', userId).single();
        setIsBibliotecario(profile?.role === 'bibliotecario');
      }
      await fetchEmprestimos();
    })();
  }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-gray-300">Carregando...</div>
    </div>
  );

  if (!isBibliotecario) return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="max-w-md w-full bg-[rgba(8,6,12,0.6)] p-6 rounded-lg text-center">
        <h2 className="text-xl font-semibold text-white">Acesso negado</h2>
        <p className="text-sm text-gray-300 mt-2">Apenas bibliotecários podem acessar este painel.</p>
        <div className="mt-4">
          <button onClick={() => navigate('/profile')} className="rounded-md bg-gray-600 hover:bg-gray-500 px-3 py-1 text-sm text-white">Voltar</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen px-6 py-12">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-extrabold text-white">Histórico de Empréstimos</h2>
        </div>

        {error && <div className="rounded-md bg-rose-100 text-rose-800 px-4 py-3 mb-4">{error}</div>}

        {emprestimos.length === 0 ? (
          <div className="text-gray-300">Nenhum empréstimo devolvido encontrado.</div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {emprestimos.map(e => (
              <div key={e.id} className="rounded-lg bg-[rgba(255,255,255,0.03)] p-4 shadow-sm flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg text-white font-semibold">{e.copies?.books?.title || 'Livro'}</h3>
                  <p className="text-sm text-gray-300">Usuário: {e.profiles?.full_name || e.user_id}</p>
                  <p className="text-sm text-gray-400 mt-2">Solicitado em: {e.requested_at ? new Date(e.requested_at).toLocaleDateString() : ''}</p>
                  <p className="text-sm text-gray-400">Devolvido em: {e.returned_at ? new Date(e.returned_at).toLocaleDateString() : ''}</p>
                </div>
                <div className="ml-4 flex-shrink-0 flex flex-col items-end gap-2">
                  {e.status === 'returned' && (
                    <span className="inline-flex items-center rounded-full bg-green-600 px-3 py-1 text-sm text-white">Devolvido</span>
                  )}
                  {e.status === 'rejected' && (
                    <button
                      className="inline-flex items-center rounded-md bg-rose-600 px-3 py-1 text-sm text-white hover:bg-rose-500"
                      onClick={()=>{setMotivoTexto(e.notes || 'Motivo não informado.');setShowMotivo(true);}}
                    >Rejeitado</button>
                  )}
                  {e.status === 'cancelled' && (
                    <span className="inline-flex items-center rounded-full bg-gray-600 px-3 py-1 text-sm text-white">{`Cancelado${e.cancelled_at ? ` em ${new Date(e.cancelled_at).toLocaleDateString()}` : ''}`}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8">
          <button onClick={() => navigate(-1)} className="rounded-md bg-gray-600 hover:bg-gray-500 px-3 py-1 text-sm text-white">Voltar</button>
        </div>
      </div>

      {/* Modal motivo */}
      {showMotivo && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 min-w-[320px] shadow-lg">
            <h3 className="text-lg font-semibold mb-3">Motivo da Recusa</h3>
            <div className="mb-4 whitespace-pre-wrap text-sm text-gray-700">{motivoTexto || 'Motivo não informado.'}</div>
            <div className="text-right">
              <button onClick={()=>setShowMotivo(false)} className="rounded-md bg-gray-600 hover:bg-gray-500 px-3 py-1 text-sm text-white">Fechar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
