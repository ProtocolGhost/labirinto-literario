
import { Link } from 'react-router-dom'

export default function HomePage() {
  return (
  <main className="relative min-h-screen text-gray-100">

      <div className="relative z-10 mx-auto flex min-h-screen max-w-5xl items-center justify-center px-6">
  <div className="w-full rounded-2xl bg-[rgba(8,6,12,0.6)] p-10 text-center shadow-2xl ring-1 ring-white/5 backdrop-blur animate-fade-up motion-reduce:animate-none">
          {/* Logo/Icon */}
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-400 text-white shadow-lg">
            {/* Simple book icon */}
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-7 w-7">
              <path d="M6 4.5A2.25 2.25 0 0 1 8.25 2.25h9a.75.75 0 0 1 .75.75V18a.75.75 0 0 1-.75.75h-9A2.25 2.25 0 0 0 6 21v-16.5Z" />
              <path d="M4.5 6.75A2.25 2.25 0 0 1 6.75 4.5H17.25a.75.75 0 0 1 .75.75V20.25a.75.75 0 0 1-.75.75H6.75A2.25 2.25 0 0 1 4.5 18.75V6.75Z" />
            </svg>
          </div>

          <h1 className="bg-gradient-to-r from-indigo-200 via-indigo-100 to-white bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl animate-fade-in motion-reduce:animate-none">
            Labirinto Literário
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-gray-300 sm:text-lg animate-fade-in motion-reduce:animate-none">
            Seu portal para descobrir, emprestar e acompanhar obras da biblioteca.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row animate-fade-in motion-reduce:animate-none">
            <Link
              to="/login"
              className="group inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-indigo-500 px-6 py-3 font-semibold text-white shadow-lg transition hover:from-indigo-700 hover:to-indigo-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/30"
            >
              Fazer Login
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5 transition-transform group-hover:translate-x-0.5">
                <path fillRule="evenodd" d="M3 10a.75.75 0 0 1 .75-.75h8.69L9.22 6.03a.75.75 0 1 1 1.06-1.06l4.5 4.5a.75.75 0 0 1 0 1.06l-4.5 4.5a.75.75 0 1 1-1.06-1.06l3.22-3.22H3.75A.75.75 0 0 1 3 10Z" clipRule="evenodd" />
              </svg>
            </Link>
            <Link
              to="/cadastro"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-indigo-600/30 bg-transparent px-6 py-3 font-semibold text-gray-100 shadow-sm transition hover:border-indigo-500 hover:bg-[rgba(99,102,241,0.06)] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/20"
            >
              Fazer Cadastro
            </Link>
          </div>

          <p className="mt-6 text-sm text-gray-500">
            Acesso de bibliotecário disponível após autenticação.
          </p>
        </div>
      </div>
    </main>
  )
}
