import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import CadastroPage from './pages/CadastroPage'
import ProfilePage from './pages/ProfilePage'
import EditarPerfilPage from './pages/EditarPerfilPage'
import EmprestimosPage from './pages/EmprestimosPage'
import ObrasPage from './pages/ObrasPage'
import AdicionarObraPage from './pages/AdicionarObraPage'
import EditarObraPage from './pages/EditarObraPage'
import PainelEmprestimosPage from './pages/PainelEmprestimosPage'
import HistoricoEmprestimosPage from './pages/HistoricoEmprestimosPage'
import HistoricoEmprestimosClientePage from './pages/HistoricoEmprestimosClientePage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/cadastro" element={<CadastroPage />} />
  <Route path="/profile" element={<ProfilePage />} />
  <Route path="/editar-perfil" element={<EditarPerfilPage />} />
        <Route path="/emprestimos" element={<EmprestimosPage />} />
  <Route path="/obras" element={<ObrasPage />} />
  <Route path="/adicionar-obra" element={<AdicionarObraPage />} />
  <Route path="/editar-obra/:id" element={<EditarObraPage />} />
  <Route path="/painel-emprestimos" element={<PainelEmprestimosPage />} />
  <Route path="/historico-emprestimos" element={<HistoricoEmprestimosPage />} />
  <Route path="/historico-emprestimos-cliente" element={<HistoricoEmprestimosClientePage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
