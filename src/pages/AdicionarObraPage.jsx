import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import supabase from '../lib/supabase';

export default function AdicionarObraPage() {
  const navigate = useNavigate();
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
      const user = await supabase.auth.getUser();
      const userId = user.data?.user?.id;
      if (userId) {
        const { data: profile } = await supabase.from('profiles').select('role').eq('id', userId).single();
        setIsBibliotecario(profile?.role === 'bibliotecario');
      }
      setLoading(false);
    })();
  }, []);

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
    // Insere obra
    const { data: inserted, error: insertError } = await supabase.from('books').insert({
      title: form.title,
      author: form.author,
      isbn: form.isbn,
      description: form.description,
      genre: form.genre,
      published_year: form.published_year ? parseInt(form.published_year) : null,
      total_copies: form.total_copies ? parseInt(form.total_copies) : 1
    }).select('id');
    if (insertError || !inserted || !inserted[0]?.id) {
      setLoading(false);
      setError(insertError ? insertError.message : 'Erro ao cadastrar obra.');
      return;
    }
    // Cria cópias
    const bookId = inserted[0].id;
    const numCopias = form.total_copies ? parseInt(form.total_copies) : 1;
    const copias = Array.from({length: numCopias}, () => ({ book_id: bookId, status: 'available' }));
    const { error: copiaError } = await supabase.from('copies').insert(copias);
    setLoading(false);
    if (copiaError) {
      setError('Obra cadastrada, mas erro ao criar cópias: ' + copiaError.message);
    } else {
      navigate('/obras');
    }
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
        <p className="text-sm text-gray-300 mt-2">Apenas bibliotecários podem cadastrar obras.</p>
        <div className="mt-4">
          <button onClick={() => navigate('/obras')} className="rounded-md bg-gray-600 hover:bg-gray-500 px-3 py-1 text-sm text-white">Voltar</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-lg rounded-2xl bg-[rgba(8,6,12,0.6)] p-8 text-white shadow-2xl ring-1 ring-white/5 backdrop-blur">
        <h2 className="text-2xl font-extrabold mb-4">Adicionar Obra</h2>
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
