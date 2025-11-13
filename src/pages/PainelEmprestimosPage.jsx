import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import supabase from '../lib/supabase';

export default function PainelEmprestimosPage() {
  const navigate = useNavigate();
  const [isBibliotecario, setIsBibliotecario] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [emprestimos, setEmprestimos] = useState([]);
  const [showRecusa, setShowRecusa] = useState(false);
  const [recusaId, setRecusaId] = useState(null);
  const [motivoRecusa, setMotivoRecusa] = useState('');

  // Função para recarregar empréstimos
  const fetchEmprestimos = async () => {
    setLoading(true);
    setError('');
    const { data, error } = await supabase
      .from('loans')
      .select('id, status, requested_at, due_date, returned_at, approved_at, user_id, profiles(full_name), copies(id, book_id, books(title))')
      .order('requested_at', { ascending: false });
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

  // Ações: validar, recusar, retirada, devolução
  const handleValidar = async (id) => {
    setLoading(true);
    setError('');
    const user = await supabase.auth.getUser();
    const bibliotecarioId = user.data?.user?.id;
    const { error } = await supabase.from('loans').update({
      status: 'approved',
      approved_by: bibliotecarioId,
      approved_at: new Date().toISOString()
    }).eq('id', id);
    if (error) setError(error.message);
    await fetchEmprestimos();
    setLoading(false);
  };

  const handleRecusar = (id) => {
    setRecusaId(id);
    setMotivoRecusa('');
    setShowRecusa(true);
  };

  const handleConfirmarRecusa = async () => {
    if (!motivoRecusa.trim()) {
      setError('Informe o motivo da recusa.');
      return;
    }
    setLoading(true);
    setError('');
    const user = await supabase.auth.getUser();
    const bibliotecarioId = user.data?.user?.id;
    const { error } = await supabase.from('loans').update({
      status: 'rejected',
      approved_by: bibliotecarioId,
      approved_at: new Date().toISOString(),
      notes: motivoRecusa
    }).eq('id', recusaId);
    if (error) setError(error.message);
    setShowRecusa(false);
    setRecusaId(null);
    setMotivoRecusa('');
    await fetchEmprestimos();
    setLoading(false);
  };
  const handleRetirada = async (id) => {
    setLoading(true);
    setError('');
    const { error } = await supabase.from('loans').update({
      status: 'borrowed',
      borrowed_at: new Date().toISOString()
    }).eq('id', id);
    if (error) setError(error.message);
    await fetchEmprestimos();
    setLoading(false);
  };

  // Cancelar solicitação aprovada (cliente não compareceu)
  const handleCancelarAprovado = async (id) => {
    setLoading(true);
    setError('');
    const { error } = await supabase.from('loans').update({
      status: 'cancelled',
      cancelled_at: new Date().toISOString()
    }).eq('id', id);
    if (error) setError(error.message);
    await fetchEmprestimos();
    setLoading(false);
  };
  const handleDevolucao = async (id) => {
    setLoading(true);
    setError('');
    const { error } = await supabase.from('loans').update({
      status: 'returned',
      returned_at: new Date().toISOString()
    }).eq('id', id);
    if (error) setError(error.message);
    await fetchEmprestimos();
    setLoading(false);
  };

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

  // Filtra empréstimos que não são devolvidos, recusados nem cancelados
  const emprestimosAtivos = emprestimos.filter(e => e.status !== 'returned' && e.status !== 'rejected' && e.status !== 'cancelled');

  return (
    <div className="min-h-screen px-6 py-12">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-extrabold text-white">Painel de Empréstimos</h2>
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/historico-emprestimos')} className="rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-500">Histórico de Empréstimos</button>
            <button onClick={() => navigate('/profile')} className="rounded-md bg-gray-600 hover:bg-gray-500 px-3 py-1 text-sm text-white">Voltar ao Perfil</button>
          </div>
        </div>

        {error && <div className="rounded-md bg-rose-100 text-rose-800 px-4 py-3 mb-4">{error}</div>}

        {emprestimosAtivos.length === 0 ? (
          <div className="text-gray-300">Nenhum pedido de empréstimo encontrado.</div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {emprestimosAtivos.map(e => (
              <div key={e.id} className="rounded-lg bg-[rgba(255,255,255,0.03)] p-4 shadow-sm flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg text-white font-semibold">{e.copies?.books?.title || 'Livro'}</h3>
                  <p className="text-sm text-gray-300">Usuário: {e.profiles?.full_name || e.user_id}</p>
                  <p className="text-sm text-gray-400 mt-2">Solicitado em: {e.requested_at ? new Date(e.requested_at).toLocaleDateString() : ''}</p>
                  <p className="text-sm text-gray-400">Vencimento: {e.due_date || '-'}</p>
                </div>
                <div className="ml-4 flex-shrink-0 flex flex-col items-end gap-2">
                  {e.status === 'requested' && (
                    <>
                      <button onClick={() => handleValidar(e.id)} className="rounded-md bg-gray-600 hover:bg-gray-500 px-3 py-1 text-sm text-white">Validar</button>
                      <button onClick={() => handleRecusar(e.id)} className="rounded-md bg-rose-600 hover:bg-rose-500 px-3 py-1 text-sm text-white">Recusar</button>
                    </>
                  )}
                  {e.status === 'approved' && (
                    <>
                      <button onClick={() => handleRetirada(e.id)} className="rounded-md bg-gray-600 hover:bg-gray-500 px-3 py-1 text-sm text-white">Registrar Retirada</button>
                      <button onClick={() => handleCancelarAprovado(e.id)} className="rounded-md bg-rose-600 hover:bg-rose-500 px-3 py-1 text-sm text-white">Cancelar</button>
                    </>
                  )}
                  {e.status === 'borrowed' && (
                    <button onClick={() => handleDevolucao(e.id)} className="rounded-md bg-gray-600 hover:bg-gray-500 px-3 py-1 text-sm text-white">Registrar Devolução</button>
                  )}
                  {['returned','rejected'].includes(e.status) && (
                    <span className="text-sm text-gray-400">-</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal de recusa */}
      {showRecusa && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 min-w-[320px] shadow-lg">
            <h3 className="text-lg font-semibold mb-3">Motivo da Recusa</h3>
            <textarea
              value={motivoRecusa}
              onChange={e => setMotivoRecusa(e.target.value)}
              rows={3}
              className="w-full mb-4 rounded-md border border-gray-200 px-3 py-2"
              placeholder="Descreva o motivo da recusa"
            />
            <div className="flex justify-end gap-3">
              <button onClick={()=>{setShowRecusa(false);setRecusaId(null);setMotivoRecusa('')}} className="rounded-md px-3 py-1 text-sm bg-white border">Cancelar</button>
              <button className="rounded-md bg-rose-600 hover:bg-rose-500 px-3 py-1 text-sm text-white" onClick={handleConfirmarRecusa}>Confirmar Recusa</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
