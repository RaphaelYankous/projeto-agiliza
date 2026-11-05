import { BrowserRouter, Route, Routes } from 'react-router'
import { AppLayout } from './components/AppLayout'
import { AuthProvider } from './contexts/AuthProvider'
import { Buscar } from './pages/Busca'
import { Cadastro } from './pages/Cadastro'
import { Estabelecimento } from './pages/Estabelecimento'
import { NovoProfissional } from './pages/NovoProfissional'
import { Profissionais } from './pages/Profissionais'
import { RotaPorPerfil } from './routes/RotaPorPerfil'
import { Home } from './pages/Home'
import { Login } from './pages/Login'
import { RotaProtegida } from './routes/RotaProtegida'
import { RotaPublica } from './routes/RotaPublica'
import './styles/global.css'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<RotaProtegida />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/buscar" element={<Buscar />} />
              <Route element={<RotaPorPerfil perfis={['gestor']} />}>
                <Route path="/gestor/profissionais" element={<Profissionais />} />
                <Route path="/gestor/profissionais/novo" element={<NovoProfissional />} />
              </Route>
              <Route path="/estabelecimentos/:id" element={<Estabelecimento />} />
            </Route>
          </Route>

          <Route element={<RotaPublica />}>
            <Route path="/login" element={<Login />} />
            <Route path="/cadastro" element={<Cadastro />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
