import { BrowserRouter, Route, Routes } from 'react-router'
import { AppLayout } from './components/AppLayout'
import { AuthProvider } from './contexts/AuthProvider'
import { Cadastro } from './pages/Cadastro'
import { PainelGestor } from './pages/Gestor/Painel'
import { Home } from './pages/Home'
import { Login } from './pages/Login'
import { RotaPorPerfil } from './routes/RotaPorPerfil'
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
              <Route element={<RotaPorPerfil perfis={['gestor']} />}>
                <Route path="/gestor" element={<PainelGestor />} />
              </Route>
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
