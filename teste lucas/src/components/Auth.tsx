import { useState } from 'react';
import { User, getUsers, saveUsers, setCurrentUser, generateId, formatPhone, getOwnerEmail } from '../types';
import { Radio, UserPlus, LogIn, Eye, EyeOff, Mail, Lock, Phone, User as UserIcon, Shield, Crown } from 'lucide-react';

interface AuthProps {
  onLogin: (user: User) => void;
}

export function Auth({ onLogin }: AuthProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'owner'>('login');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');

  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const users = getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password && u.role !== 'owner');
    if (user) {
      setCurrentUser(user);
      onLogin(user);
    } else {
      setError('E-mail ou senha inválidos.');
    }
  };

  const handleOwnerLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const users = getUsers();
    const user = users.find(u => u.email.toLowerCase() === ownerEmail.toLowerCase() && u.password === ownerPassword && u.role === 'owner');
    if (user) {
      setCurrentUser(user);
      onLogin(user);
    } else {
      setError('Credenciais de proprietário inválidas.');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!regName.trim() || !regEmail.trim() || !regPhone.trim() || !regPassword.trim()) {
      setError('Preencha todos os campos obrigatórios.');
      return;
    }

    if (regPassword.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }

    const phoneDigits = regPhone.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
      setError('Informe um telefone válido com DDD.');
      return;
    }

    const users = getUsers();
    if (users.find(u => u.email.toLowerCase() === regEmail.toLowerCase())) {
      setError('Este e-mail já está cadastrado.');
      return;
    }

    const newUser: User = {
      id: generateId(),
      email: regEmail,
      password: regPassword,
      phone: regPhone,
      name: regName,
      role: 'user',
    };

    users.push(newUser);
    saveUsers(users);
    setSuccess('Cadastro realizado com sucesso! Faça login para continuar.');
    setMode('login');
    setEmail(regEmail);
    setPassword('');
  };

  const switchMode = (newMode: 'login' | 'register' | 'owner') => {
    setMode(newMode);
    setError('');
    setSuccess('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#0a1628] via-[#0f2744] to-[#1a3a6c]">
      {/* Header */}
      <div className="w-full py-6 px-4 text-center">
        <div className="flex items-center justify-center gap-3 mb-2">
          <div className="bg-gradient-to-br from-amber-400 to-amber-600 p-2.5 rounded-xl shadow-lg">
            <Radio className="w-7 h-7 text-[#0f2744]" />
          </div>
          <div className="text-left">
            <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">SINDIRÁDIO-TV</h1>
            <p className="text-amber-400 text-xs font-semibold tracking-widest uppercase">Sindicato dos Radialistas</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center px-4 pb-12">
        <div className="w-full max-w-md">
          <div className="bg-white/95 backdrop-blur rounded-2xl shadow-2xl overflow-hidden">
            {/* Tabs */}
            <div className="flex">
              <button
                onClick={() => switchMode('login')}
                className={`flex-1 py-4 text-sm font-semibold transition-all ${
                  mode === 'login'
                    ? 'bg-white text-[#0f2744] border-b-3 border-amber-500'
                    : 'bg-gray-50 text-gray-400 hover:text-gray-600'
                }`}
              >
                <LogIn className="w-4 h-4 inline mr-2" />
                Entrar
              </button>
              <button
                onClick={() => switchMode('register')}
                className={`flex-1 py-4 text-sm font-semibold transition-all ${
                  mode === 'register'
                    ? 'bg-white text-[#0f2744] border-b-3 border-amber-500'
                    : 'bg-gray-50 text-gray-400 hover:text-gray-600'
                }`}
              >
                <UserPlus className="w-4 h-4 inline mr-2" />
                Cadastrar
              </button>
            </div>

            <div className="p-6 md:p-8">
              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {error}
                </div>
              )}
              {success && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
                  {success}
                </div>
              )}

              {mode === 'login' ? (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">E-mail</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm"
                        placeholder="seu@email.com"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Senha</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm"
                        placeholder="••••••••"
                        required
                      />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 bg-gradient-to-r from-[#0f2744] to-[#1a4b8c] text-white font-semibold rounded-lg hover:from-[#1a3a6c] hover:to-[#2560a8] transition-all shadow-lg"
                  >
                    Entrar
                  </button>
                </form>
              ) : mode === 'register' ? (
                <form onSubmit={handleRegister} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Nome Completo *</label>
                    <div className="relative">
                      <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        value={regName}
                        onChange={e => setRegName(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm"
                        placeholder="Seu nome completo"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">E-mail *</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="email"
                        value={regEmail}
                        onChange={e => setRegEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm"
                        placeholder="seu@email.com"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Telefone * <span className="text-gray-400 font-normal">(DDD) 9XXXX-XXXX</span></label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="tel"
                        value={regPhone}
                        onChange={e => setRegPhone(formatPhone(e.target.value))}
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm"
                        placeholder="(11) 91234-5678"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Senha * <span className="text-gray-400 font-normal">(mín. 6 caracteres)</span></label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={regPassword}
                        onChange={e => setRegPassword(e.target.value)}
                        className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm"
                        placeholder="••••••••"
                        required
                      />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirmar Senha *</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="password"
                        value={regConfirmPassword}
                        onChange={e => setRegConfirmPassword(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm"
                        placeholder="••••••••"
                        required
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 bg-gradient-to-r from-[#0f2744] to-[#1a4b8c] text-white font-semibold rounded-lg hover:from-[#1a3a6c] hover:to-[#2560a8] transition-all shadow-lg"
                  >
                    Criar Conta
                  </button>
                </form>
              ) : (
                /* Owner Login */
                <form onSubmit={handleOwnerLogin} className="space-y-4">
                  <div className="text-center mb-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center mx-auto mb-3 shadow-lg shadow-amber-200">
                      <Crown className="w-7 h-7 text-[#0f2744]" />
                    </div>
                    <h3 className="text-lg font-bold text-[#0f2744]">Acesso do Proprietário</h3>
                    <p className="text-xs text-gray-500 mt-1">Área exclusiva para o gestor do sistema</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">E-mail do Proprietário</label>
                    <div className="relative">
                      <Shield className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-500" />
                      <input
                        type="email"
                        value={ownerEmail}
                        onChange={e => setOwnerEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 border border-amber-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm bg-amber-50/50"
                        placeholder={getOwnerEmail()}
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Senha do Proprietário</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-500" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={ownerPassword}
                        onChange={e => setOwnerPassword(e.target.value)}
                        className="w-full pl-10 pr-10 py-2.5 border border-amber-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm bg-amber-50/50"
                        placeholder="••••••••"
                        required
                      />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 text-[#0f2744] font-bold rounded-lg hover:from-amber-400 hover:to-amber-500 transition-all shadow-lg"
                  >
                    <Crown className="w-4 h-4 inline mr-2" />
                    Acessar como Proprietário
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Owner Access Button */}
          {mode !== 'owner' && (
            <div className="text-center mt-4">
              <button
                onClick={() => switchMode('owner')}
                className="inline-flex items-center gap-2 px-4 py-2 text-amber-400/70 hover:text-amber-400 text-xs font-medium transition hover:bg-white/5 rounded-lg"
              >
                <Crown className="w-3.5 h-3.5" />
                Acesso do Proprietário
              </button>
            </div>
          )}

          {mode === 'owner' && (
            <div className="text-center mt-4">
              <button
                onClick={() => switchMode('login')}
                className="inline-flex items-center gap-2 px-4 py-2 text-blue-300/70 hover:text-blue-300 text-xs font-medium transition hover:bg-white/5 rounded-lg"
              >
                <LogIn className="w-3.5 h-3.5" />
                Voltar ao login normal
              </button>
            </div>
          )}

          <p className="text-center text-blue-200/60 text-xs mt-4">
            © {new Date().getFullYear()} SINDIRÁDIO-TV — Todos os direitos reservados
          </p>
        </div>
      </div>
    </div>
  );
}
