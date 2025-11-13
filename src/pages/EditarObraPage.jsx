import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import supabase from '../lib/supabase';

export default function EditarObraPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [isBibliotecario, setIsBibliotecario] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    author: '',
    isbn: '',
    description: '',
    genre: '',
    published_year: '',
    total_copies: 1
  });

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
      // Busca dados da obra
      const { data, error } = await supabase.from('books').select('*').eq('id', id).single();
      if (error) {
        setError('Obra não encontrada.');
      } else if (data) {
        setForm({
          title: data.title || '',
          author: data.author || '',
          isbn: data.isbn || '',
          description: data.description || '',
          genre: data.genre || '',
          published_year: data.published_year || '',
          total_copies: data.total_copies || 1
        });
      }
      setLoading(false);
    })();
  }, [id]);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    // Validação simples
    if (!form.title || !form.author) {
      setError('Título e autor são obrigatórios.');
      setLoading(false);
      return;
    }
    // Busca quantidade atual de cópias
    const { data: copiasAtuais, error: errCopias } = await supabase.from('copies').select('id').eq('book_id', id);
    const qtdAtual = copiasAtuais ? copiasAtuais.length : 0;
    const qtdNova = form.total_copies ? parseInt(form.total_copies) : 1;
    // Atualiza obra
    const { error: updateError } = await supabase.from('books').update({
      title: form.title,
      author: form.author,
      isbn: form.isbn,
      description: form.description,
      genre: form.genre,
      published_year: form.published_year ? parseInt(form.published_year) : null,
      total_copies: qtdNova
    }).eq('id', id);
    if (updateError) {
      setLoading(false);
      setError(updateError.message);
      return;
    }
    // Se aumentou, cria cópias novas
    if (qtdNova > qtdAtual) {
      const novas = Array.from({length: qtdNova - qtdAtual}, () => ({ book_id: id, status: 'available' }));
      await supabase.from('copies').insert(novas);
    }
    // Se diminuiu, remove cópias disponíveis (não emprestadas)
    if (qtdNova < qtdAtual) {
      // Busca IDs das cópias disponíveis
      const { data: disponiveis } = await supabase.from('copies').select('id').eq('book_id', id).eq('status', 'available');
      const paraRemover = (disponiveis || []).slice(0, qtdAtual - qtdNova).map(c => c.id);
      if (paraRemover.length > 0) {
        await supabase.from('copies').delete().in('id', paraRemover);
      }
    }
    setLoading(false);
    navigate('/obras');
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
        <p className="text-sm text-gray-300 mt-2">Apenas bibliotecários podem editar obras.</p>
        <div className="mt-4">
          <button onClick={() => navigate('/obras')} className="rounded-md bg-gray-600 hover:bg-gray-500 px-3 py-1 text-sm text-white">Voltar</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-lg rounded-2xl bg-[rgba(8,6,12,0.6)] p-8 text-white shadow-2xl ring-1 ring-white/5 backdrop-blur">
        <h2 className="text-2xl font-extrabold mb-4">Editar Obra</h2>
        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          <label className="block text-sm text-gray-200">
            Título
            <input name="title" value={form.title} onChange={handleChange} required className="mt-2 w-full rounded-lg bg-white/3 border border-white/10 px-3 py-2 text-gray-100" />
          </label>

          <label className="block text-sm text-gray-200">
            Autor
            <input name="author" value={form.author} onChange={handleChange} required className="mt-2 w-full rounded-lg bg-white/3 border border-white/10 px-3 py-2 text-gray-100" />
          </label>

          <label className="block text-sm text-gray-200">
            ISBN
            <input name="isbn" value={form.isbn} onChange={handleChange} className="mt-2 w-full rounded-lg bg-white/3 border border-white/10 px-3 py-2 text-gray-100" />
          </label>

          <label className="block text-sm text-gray-200">
            Descrição
            <textarea name="description" value={form.description} onChange={handleChange} className="mt-2 w-full rounded-lg bg-white/3 border border-white/10 px-3 py-2 text-gray-100" />
          </label>

          <label className="block text-sm text-gray-200">
            Gênero
            <input name="genre" value={form.genre} onChange={handleChange} className="mt-2 w-full rounded-lg bg-white/3 border border-white/10 px-3 py-2 text-gray-100" />
          </label>

          <div className="grid grid-cols-2 gap-4">
            <label className="block text-sm text-gray-200">
              Ano de publicação
              <input name="published_year" type="number" value={form.published_year} onChange={handleChange} className="mt-2 w-full rounded-lg bg-white/3 border border-white/10 px-3 py-2 text-gray-100" />
            </label>
            <label className="block text-sm text-gray-200">
              Quantidade de cópias
              <input name="total_copies" type="number" min="1" value={form.total_copies} onChange={handleChange} className="mt-2 w-full rounded-lg bg-white/3 border border-white/10 px-3 py-2 text-gray-100" />
            </label>
          </div>

          {error && <div className="rounded-md bg-rose-100 text-rose-800 px-3 py-2">{error}</div>}

          <div className="flex items-center justify-end gap-3">
            <button type="button" onClick={() => navigate('/obras')} className="rounded-md bg-white/6 px-3 py-2 text-sm text-white hover:bg-white/10">Cancelar</button>
            <button type="submit" className="rounded-md bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-500">Confirmar</button>
          </div>
        </form>
      </div>
    </div>
  );
}
