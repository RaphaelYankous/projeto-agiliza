import logoAgiliza from '../../assets/logo-agiliza.png'
import { Link } from 'react-router'
import { Button } from '../../components/Button'
import { SessaoUsuario } from '../../components/SessaoUsuario'

export function Home() {
  const handleAcaoEquipe = () => {
    alert('Vamos começar o desenvolvimento!')
  }

  return (
    <div className="app-container">
      {/* Menu Lateral Minimalista */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <img src={logoAgiliza} alt="Logo Agiliza" className="logo" />
        </div>
        
        <nav className="nav-menu">
          <a href="#inicio" className="nav-link active">
            <span className="nav-icon">🏠</span> Início
          </a>
          <a href="#buscar" className="nav-link">
            <span className="nav-icon">🔍</span> Buscar
          </a>
          <a href="#agenda" className="nav-link">
            <span className="nav-icon">📅</span> Agenda
          </a>
          <a href="#bloqueios" className="nav-link">
            <span className="nav-icon">🔒</span> Bloqueios
          </a>
          <a href="#profissionais" className="nav-link">
            <span className="nav-icon">👤</span> Profissionais
          </a>
          <a href="#servicos" className="nav-link">
            <span className="nav-icon">✂️</span> Serviços
          </a>
        </nav>
      </aside>

      {/* Conteúdo Principal Estilo "Dashboard Card" */}
      <main className="main-content">
        {/* Barra superior: quem está logado e o botão Sair */}
        <header className="home-topbar">
          <SessaoUsuario />
        </header>

        <div className="welcome-card">
          <span className="badge">🚀 Projeto Inicial Ativo</span>
          <h1>Bem-vindo ao Agiliza</h1>
          <p>Estrutura base pronta para a equipe iniciar o desenvolvimento das telas e funcionalidades.</p>
          
          <div className="steps-grid">
            <div className="step-item">
              <span className="step-num">01</span>
              <h3>Organização</h3>
              <p>Pastas e componentes estruturados por features.</p>
            </div>
            <div className="step-item">
              <span className="step-num">02</span>
              <h3>Navegação</h3>
              <p>Menu lateral configurado e responsivo.</p>
            </div>
            <div className="step-item">
              <span className="step-num">03</span>
              <h3>Próximo passo</h3>
              <p>Conectar rotas e implementar as regras de negócio.</p>
            </div>
          </div>

          {/* Botão Reutilizável Adicionado Abaixo do Grid */}
          <div className="home-actions">
            <Button text="Iniciar Desenvolvimento" onClick={handleAcaoEquipe} />
            <Link to="/cadastro" className="home-link-cta">
              Criar conta
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}