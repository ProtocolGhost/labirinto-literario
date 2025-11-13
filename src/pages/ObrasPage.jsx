import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import supabase from '../lib/supabase';

export default function ObrasPage() {
  const navigate = useNavigate();
  const [obras, setObras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isBibliotecario, setIsBibliotecario] = useState(false);
  const [isCliente, setIsCliente] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError('');
      // Verifica se usuário é bibliotecário
      const user = await supabase.auth.getUser();
      const userId = user.data?.user?.id;
      if (userId) {
        const { data: profile } = await supabase.from('profiles').select('role').eq('id', userId).single();
        setIsBibliotecario(profile?.role === 'bibliotecario');
        setIsCliente(profile?.role === 'cliente');
      }
      // Busca obras e cópias disponíveis
      const { data, error } = await supabase
        .from('books')
        .select('id, title, author, isbn, description, genre, published_year, total_copies, copies(id, status)')
        .order('title', { ascending: true });
      if (error) {
        setError(error.message);
      } else {
        // Conta cópias disponíveis
        const obrasComDisponiveis = (data || []).map(o => ({
          ...o,
          disponiveis: (o.copies || []).filter(c => c.status === 'available').length,
        }));
        setObras(obrasComDisponiveis);
      }
      setLoading(false);
    })();
  }, []);

  // Função para excluir obra
  const handleDelete = async (id, title) => {
    if (!window.confirm(`Tem certeza que deseja excluir a obra "${title}"?`)) return;
    setLoading(true);
    setError('');
    const { error } = await supabase.from('books').delete().eq('id', id);
    if (error) {
      setError(error.message);
    } else {
      setObras(obras => obras.filter(o => o.id !== id));
    }
    setLoading(false);
  };

  // Função para solicitar empréstimo
  const handleEmprestar = async (obra) => {
    setLoading(true);
    setError('');
    // Busca uma cópia disponível
    const { data: copias, error: errCopia } = await supabase
      .from('copies')
      .select('id')
      .eq('book_id', obra.id)
      .eq('status', 'available')
      .limit(1);
    if (errCopia || !copias || copias.length === 0) {
      setError('Nenhum exemplar disponível para empréstimo.');
      setLoading(false);
      return;
    }
    const copiaId = copias[0].id;
    // Solicita empréstimo
    const user = await supabase.auth.getUser();
    const userId = user.data?.user?.id;
    const { error: errEmprestimo } = await supabase.from('loans').insert({
      copy_id: copiaId,
      user_id: userId,
      status: 'requested',
      requested_at: new Date().toISOString()
    });
    if (errEmprestimo) {
      setError(errEmprestimo.message);
    } else {
      setError('Pedido de empréstimo realizado!');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen px-6 py-12">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-extrabold text-white">Obras Disponíveis</h2>
          {isBibliotecario && (
            <button onClick={() => navigate('/adicionar-obra')} className="rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-500">Adicionar obra</button>
          )}
        </div>

        {loading ? (
          <div className="text-gray-300">Carregando...</div>
        ) : error ? (
          <div className="rounded-md bg-rose-100 text-rose-800 px-4 py-3">{error}</div>
        ) : obras.length === 0 ? (
          <div className="text-gray-300">Nenhuma obra encontrada.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {obras.map(o => (
              <div key={o.id} className="rounded-lg bg-[rgba(255,255,255,0.03)] p-4 shadow-md">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-white">{o.title}</h3>
                    <p className="text-sm text-gray-300">{o.author} • {o.published_year}</p>
                  </div>
                  <div className="text-sm text-gray-400">{o.genre}</div>
                </div>
                <p className="mt-3 text-sm text-gray-200 line-clamp-3">{o.description}</p>

                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-300">Cópias: <strong className="text-white">{o.total_copies}</strong></span>
                    <span className="text-sm text-gray-300">Disponíveis: <strong className="text-white">{o.disponiveis}</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    {isBibliotecario && (
                      <>
                          <button onClick={() => navigate(`/editar-obra/${o.id}`)} className="rounded-md bg-gray-600 hover:bg-gray-500 px-3 py-1 text-sm text-white">Editar</button>
                          <button onClick={() => handleDelete(o.id, o.title)} className="rounded-md bg-rose-600 px-3 py-1 text-sm text-white hover:bg-rose-500">Excluir</button>
                      </>
                    )}
                    {isCliente && (
                      o.disponiveis > 0 ? (
                        <button onClick={() => handleEmprestar(o)} className="rounded-md bg-gray-600 px-3 py-1 text-sm text-white hover:bg-gray-500">Emprestar</button>
                      ) : (
                        <span className="text-sm text-gray-400">Indisponível</span>
                      )
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8">
          <button onClick={() => navigate('/profile')} className="rounded-md bg-gray-600 hover:bg-gray-500 px-3 py-1 text-sm text-white">Voltar ao Perfil</button>
        </div>
      </div>
    </div>
  );
}
