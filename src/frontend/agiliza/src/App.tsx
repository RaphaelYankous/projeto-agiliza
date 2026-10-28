import { BrowserRouter, Route, Routes } from 'react-router'
import { Cadastro } from './pages/Cadastro'
import { Home } from './pages/Home'
import { LoginProvisorio } from './pages/LoginProvisorio'
import './styles/global.css'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/cadastro" element={<Cadastro />} />
        <Route path="/login" element={<LoginProvisorio />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
