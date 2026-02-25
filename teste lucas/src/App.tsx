import { useState, useEffect } from 'react';
import { User, getCurrentUser, setCurrentUser, getRequests } from './types';
import { Auth } from './components/Auth';
import { Dashboard } from './components/Dashboard';
import { CredentialForm } from './components/CredentialForm';
import { OwnerPanel } from './components/OwnerPanel';
import { WaitingPage } from './components/WaitingPage';
import {
  Radio, LogOut, LayoutDashboard, Menu, X,
  CheckCircle, Home, Crown, Shield
} from 'lucide-react';

type Page = 'dashboard' | 'new-request' | 'owner' | 'success' | 'waiting';

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [page, setPage] = useState<Page>('dashboard');
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = getCurrentUser();
    if (saved) setUser(saved);
    setLoading(false);
  }, []);

  const handleLogin = (u: User) => {
    setUser(u);
    if (u.role === 'owner') {
      setPage('owner');
    } else {
      // Check if user has pending requests -> show waiting page
      const userReqs = getRequests().filter(r => r.userId === u.id);
      if (userReqs.length > 0) {
        setPage('waiting');
      } else {
        setPage('dashboard');
      }
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setUser(null);
    setPage('dashboard');
    setMenuOpen(false);
  };

  const navigate = (p: Page) => {
    setPage(p);
    setMenuOpen(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0a1628] via-[#0f2744] to-[#1a3a6c]">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-amber-400 to-amber-600 p-3 rounded-xl animate-pulse">
            <Radio className="w-8 h-8 text-[#0f2744]" />
          </div>
          <span className="text-white font-bold text-xl">Carregando...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  // Credential Form Page
  if (page === 'new-request') {
    return (
      <CredentialForm
        user={user}
        onBack={() => navigate('waiting')}
        onSubmitted={() => navigate('success')}
      />
    );
  }

  // Success Page
  if (page === 'success') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#060e1a] via-[#0a1a30] to-[#0f2744] flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          <div className="bg-white/10 backdrop-blur-lg border border-white/10 rounded-2xl shadow-2xl p-8">
            <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">Solicitação Enviada!</h2>
            <p className="text-white/60 mb-2 text-sm">
              Sua solicitação de credencial foi enviada com sucesso e está aguardando análise.
            </p>
            <p className="text-white/40 text-xs mb-8">
              O proprietário do sistema será notificado e analisará sua solicitação.
            </p>
            <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4 mb-6">
              <p className="text-sm text-green-300">
                📧 Solicitação enviada para análise. Acompanhe o status pelo seu painel.
              </p>
            </div>
            <button onClick={() => navigate('waiting')}
              className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 text-[#0f2744] font-bold rounded-xl hover:from-amber-400 hover:to-amber-500 transition shadow-lg flex items-center justify-center gap-2">
              <Home className="w-4 h-4" /> Voltar ao Painel
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Waiting Page for regular users
  if (page === 'waiting' && user.role === 'user') {
    return (
      <WaitingPage
        user={user}
        onLogout={handleLogout}
        onNewRequest={() => navigate('new-request')}
      />
    );
  }

  // Owner Panel - exclusive access
  if (user.role === 'owner') {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Owner Navbar */}
        <nav className="bg-gradient-to-r from-[#0f2744] to-[#1a4b8c] text-white shadow-lg sticky top-0 z-40">
          <div className="max-w-6xl mx-auto px-4">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-amber-400 to-amber-600 p-1.5 rounded-lg">
                  <Radio className="w-5 h-5 text-[#0f2744]" />
                </div>
                <div className="hidden sm:block">
                  <div className="text-sm font-bold tracking-wider">SINDIRÁDIO-TV</div>
                  <div className="text-[10px] text-amber-400 -mt-0.5 tracking-wide flex items-center gap-1">
                    <Crown className="w-3 h-3" /> PAINEL DO PROPRIETÁRIO
                  </div>
                </div>
              </div>

              {/* Desktop Nav */}
              <div className="hidden md:flex items-center gap-1">
                <NavButton active={page === 'owner'} onClick={() => navigate('owner')} icon={Shield} label="Gerenciamento" />
                <div className="w-px h-8 bg-white/20 mx-2" />
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-xs font-semibold flex items-center gap-1">
                      <Crown className="w-3 h-3 text-amber-400" /> {user.name}
                    </div>
                    <div className="text-[10px] text-amber-400">Proprietário</div>
                  </div>
                  <button onClick={handleLogout}
                    className="p-2 hover:bg-white/10 rounded-lg transition" title="Sair">
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Mobile menu button */}
              <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 hover:bg-white/10 rounded-lg">
                {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          {menuOpen && (
            <div className="md:hidden border-t border-white/10 px-4 py-3 space-y-1 bg-[#0f2744]/95 backdrop-blur">
              <div className="px-3 py-2 text-sm border-b border-white/10 mb-2">
                <div className="font-semibold flex items-center gap-1">
                  <Crown className="w-3 h-3 text-amber-400" /> {user.name}
                </div>
                <div className="text-xs text-amber-400">Proprietário</div>
              </div>
              <MobileNavButton active={page === 'owner'} onClick={() => navigate('owner')} icon={Shield} label="Gerenciamento" />
              <button onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-red-300 hover:bg-white/10 rounded-lg transition">
                <LogOut className="w-4 h-4" /> Sair
              </button>
            </div>
          )}
        </nav>

        {/* Owner badge */}
        <div className="bg-gradient-to-r from-amber-500/10 to-amber-600/5 border-b border-amber-200/30">
          <div className="max-w-6xl mx-auto px-4 py-2 flex items-center justify-center gap-2">
            <Crown className="w-3.5 h-3.5 text-amber-600" />
            <span className="text-xs font-semibold text-amber-700">Acesso exclusivo do proprietário – Todas as solicitações são gerenciadas aqui</span>
          </div>
        </div>

        <OwnerPanel />

        {/* Footer */}
        <footer className="border-t border-gray-200 bg-white mt-12">
          <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-[#0f2744]" />
              <span className="text-xs font-semibold text-gray-500">SINDIRÁDIO-TV</span>
              <span className="text-xs text-amber-500 font-medium">• Proprietário</span>
            </div>
            <p className="text-xs text-gray-400">
              © {new Date().getFullYear()} SINDIRÁDIO-TV — Sistema de Solicitação de Credenciais. Todos os direitos reservados.
            </p>
          </div>
        </footer>
      </div>
    );
  }

  // Regular user dashboard (fallback)
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-gradient-to-r from-[#0f2744] to-[#1a4b8c] text-white shadow-lg sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-amber-400 to-amber-600 p-1.5 rounded-lg">
                <Radio className="w-5 h-5 text-[#0f2744]" />
              </div>
              <div className="hidden sm:block">
                <div className="text-sm font-bold tracking-wider">SINDIRÁDIO-TV</div>
                <div className="text-[10px] text-amber-400 -mt-0.5 tracking-wide">SISTEMA DE CREDENCIAIS</div>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-1">
              <NavButton active={page === 'dashboard'} onClick={() => navigate('dashboard')} icon={LayoutDashboard} label="Meu Painel" />
              <div className="w-px h-8 bg-white/20 mx-2" />
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-xs font-semibold">{user.name}</div>
                  <div className="text-[10px] text-blue-200">{user.email}</div>
                </div>
                <button onClick={handleLogout}
                  className="p-2 hover:bg-white/10 rounded-lg transition" title="Sair">
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>

            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 hover:bg-white/10 rounded-lg">
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-white/10 px-4 py-3 space-y-1 bg-[#0f2744]/95 backdrop-blur">
            <div className="px-3 py-2 text-sm border-b border-white/10 mb-2">
              <div className="font-semibold">{user.name}</div>
              <div className="text-xs text-blue-200">{user.email}</div>
            </div>
            <MobileNavButton active={page === 'dashboard'} onClick={() => navigate('dashboard')} icon={LayoutDashboard} label="Meu Painel" />
            <button onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-red-300 hover:bg-white/10 rounded-lg transition">
              <LogOut className="w-4 h-4" /> Sair
            </button>
          </div>
        )}
      </nav>

      <Dashboard user={user} onNewRequest={() => navigate('new-request')} />

      <footer className="border-t border-gray-200 bg-white mt-12">
        <div className="max-w-5xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-[#0f2744]" />
            <span className="text-xs font-semibold text-gray-500">SINDIRÁDIO-TV</span>
          </div>
          <p className="text-xs text-gray-400">
            © {new Date().getFullYear()} SINDIRÁDIO-TV — Sistema de Solicitação de Credenciais. Todos os direitos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}

function NavButton({ active, onClick, icon: Icon, label }: {
  active: boolean; onClick: () => void; icon: typeof LayoutDashboard; label: string;
}) {
  return (
    <button onClick={onClick}
      className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg transition ${
        active ? 'bg-white/15 text-white' : 'text-blue-200 hover:bg-white/10 hover:text-white'
      }`}>
      <Icon className="w-4 h-4" /> {label}
    </button>
  );
}

function MobileNavButton({ active, onClick, icon: Icon, label }: {
  active: boolean; onClick: () => void; icon: typeof LayoutDashboard; label: string;
}) {
  return (
    <button onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg transition ${
        active ? 'bg-white/15 text-white font-semibold' : 'text-blue-200 hover:bg-white/10'
      }`}>
      <Icon className="w-4 h-4" /> {label}
    </button>
  );
}
