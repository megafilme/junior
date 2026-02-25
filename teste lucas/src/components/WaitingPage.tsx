import { useState, useEffect } from 'react';
import { User, CredentialRequest, getRequests, getConfig, SiteConfig } from '../types';
import { Radio, Clock, CheckCircle, XCircle, LogOut, Plus, X } from 'lucide-react';

interface Props {
  user: User;
  onLogout: () => void;
  onNewRequest: () => void;
}

export function WaitingPage({ user, onLogout, onNewRequest }: Props) {
  const [requests, setRequests] = useState<CredentialRequest[]>([]);
  const [config, setConfig] = useState<SiteConfig>(getConfig());
  const [showPopup, setShowPopup] = useState(true);
  const [selectedReq, setSelectedReq] = useState<CredentialRequest | null>(null);

  useEffect(() => {
    const loadData = () => {
      setRequests(getRequests().filter(r => r.userId === user.id));
      setConfig(getConfig());
    };
    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, [user.id]);

  const pendingCount = requests.filter(r => r.status === 'pending').length;
  const approvedCount = requests.filter(r => r.status === 'approved').length;
  const rejectedCount = requests.filter(r => r.status === 'rejected').length;

  const getYoutubeEmbedUrl = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    if (match && match[2].length === 11) {
      return `https://www.youtube.com/embed/${match[2]}?autoplay=0&rel=0`;
    }
    return url;
  };

  const statusInfo = (status: string) => {
    switch (status) {
      case 'approved': return { label: 'Aprovada', color: 'text-green-400', bg: 'bg-green-500/20', icon: CheckCircle };
      case 'rejected': return { label: 'Rejeitada', color: 'text-red-400', bg: 'bg-red-500/20', icon: XCircle };
      default: return { label: 'Em Análise', color: 'text-amber-400', bg: 'bg-amber-500/20', icon: Clock };
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#060e1a] via-[#0a1a30] to-[#0f2744] text-white relative overflow-hidden">
      {/* Animated Background Radio Waves */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="w-[600px] h-[600px] rounded-full border border-amber-500/5 animate-[ping_4s_ease-in-out_infinite]" />
        </div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="w-[800px] h-[800px] rounded-full border border-amber-500/5 animate-[ping_5s_ease-in-out_infinite_1s]" />
        </div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="w-[1000px] h-[1000px] rounded-full border border-blue-500/5 animate-[ping_6s_ease-in-out_infinite_2s]" />
        </div>
        {/* Floating particles */}
        <div className="absolute top-20 left-[10%] w-2 h-2 bg-amber-400/20 rounded-full animate-[bounce_3s_ease-in-out_infinite]" />
        <div className="absolute top-40 right-[15%] w-1.5 h-1.5 bg-blue-400/20 rounded-full animate-[bounce_4s_ease-in-out_infinite_0.5s]" />
        <div className="absolute bottom-32 left-[20%] w-1 h-1 bg-amber-400/30 rounded-full animate-[bounce_3.5s_ease-in-out_infinite_1s]" />
        <div className="absolute bottom-48 right-[25%] w-2 h-2 bg-blue-400/15 rounded-full animate-[bounce_5s_ease-in-out_infinite_1.5s]" />
      </div>

      {/* Top Bar */}
      <div className="relative z-10 flex items-center justify-between px-4 md:px-8 py-4">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-amber-400 to-amber-600 p-2 rounded-xl shadow-lg shadow-amber-500/20">
            <Radio className="w-5 h-5 text-[#0f2744]" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-wider">SINDIRÁDIO-TV</div>
            <div className="text-[10px] text-amber-400/80 tracking-wide">SISTEMA DE CREDENCIAIS</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <div className="text-xs font-medium text-white/80">{user.name}</div>
            <div className="text-[10px] text-white/40">{user.email}</div>
          </div>
          <button onClick={onLogout}
            className="p-2 hover:bg-white/10 rounded-lg transition text-white/60 hover:text-white" title="Sair">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 pt-8 pb-16">
        {/* Radio Animation Center */}
        <div className="text-center mb-10">
          <div className="relative inline-block mb-6">
            {/* Pulsing rings */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-28 h-28 rounded-full border-2 border-amber-500/20 animate-[ping_2s_ease-in-out_infinite]" />
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-20 h-20 rounded-full border-2 border-amber-500/30 animate-[ping_2s_ease-in-out_infinite_0.5s]" />
            </div>
            <div className="relative bg-gradient-to-br from-amber-400 to-amber-600 p-5 rounded-2xl shadow-2xl shadow-amber-500/30">
              <Radio className="w-10 h-10 text-[#0f2744]" />
            </div>
          </div>

          <h1 className="text-2xl md:text-3xl font-bold mb-2">
            Olá, <span className="text-amber-400">{user.name.split(' ')[0]}</span>!
          </h1>

          {pendingCount > 0 && (
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-full mb-4">
              <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" />
              <span className="text-amber-300 text-sm font-medium">
                {pendingCount} {pendingCount === 1 ? 'solicitação em análise' : 'solicitações em análise'}
              </span>
            </div>
          )}

          <p className="text-white/50 text-sm max-w-md mx-auto leading-relaxed">
            {config.welcomeMessage || 'Sua solicitação está sendo analisada pela equipe do SINDIRÁDIO-TV.'}
          </p>
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          {[
            { label: 'Em Análise', count: pendingCount, color: 'from-amber-500/20 to-amber-600/10', border: 'border-amber-500/20', text: 'text-amber-400', icon: Clock },
            { label: 'Aprovadas', count: approvedCount, color: 'from-green-500/20 to-green-600/10', border: 'border-green-500/20', text: 'text-green-400', icon: CheckCircle },
            { label: 'Rejeitadas', count: rejectedCount, color: 'from-red-500/20 to-red-600/10', border: 'border-red-500/20', text: 'text-red-400', icon: XCircle },
          ].map(stat => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className={`bg-gradient-to-br ${stat.color} border ${stat.border} rounded-xl p-4 backdrop-blur-sm`}>
                <Icon className={`w-5 h-5 ${stat.text} mb-2`} />
                <div className="text-2xl font-bold text-white">{stat.count}</div>
                <div className="text-xs text-white/40 font-medium">{stat.label}</div>
              </div>
            );
          })}
        </div>

        {/* Requests List */}
        {requests.length > 0 && (
          <div className="mb-8">
            <h3 className="text-xs font-bold text-white/30 uppercase tracking-wider mb-3">Minhas Solicitações</h3>
            <div className="space-y-2">
              {requests.map(req => {
                const info = statusInfo(req.status);
                const Icon = info.icon;
                return (
                  <button key={req.id} onClick={() => setSelectedReq(req)}
                    className="w-full text-left bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-4 transition backdrop-blur-sm group">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg ${info.bg} flex items-center justify-center flex-shrink-0`}>
                        <Icon className={`w-5 h-5 ${info.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-sm text-white/90 truncate">{req.nomeCompleto}</div>
                        <div className="flex items-center gap-2 text-xs text-white/30 mt-0.5">
                          <span>{req.tipoCredencial}</span>
                          <span>•</span>
                          <span>{new Date(req.createdAt).toLocaleDateString('pt-BR')}</span>
                        </div>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${info.bg} ${info.color}`}>
                        {info.label}
                      </span>
                    </div>
                    {req.reviewNote && (
                      <div className={`mt-2 pl-13 text-xs ${req.status === 'rejected' ? 'text-red-300/70' : 'text-green-300/70'}`}>
                        💬 {req.reviewNote}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* New Request Button */}
        <div className="text-center mb-10">
          <button onClick={onNewRequest}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 text-[#0f2744] font-bold rounded-xl hover:from-amber-400 hover:to-amber-500 transition shadow-lg shadow-amber-500/20">
            <Plus className="w-4 h-4" /> Nova Solicitação
          </button>
        </div>

        {/* Video Section */}
        {config.videoUrl && (
          <div className="mb-10">
            <div className="text-center mb-4">
              <h3 className="text-lg font-bold text-white/80 mb-1">📺 Conteúdo SINDIRÁDIO-TV</h3>
              <p className="text-xs text-white/30">Enquanto aguarda, confira nosso conteúdo</p>
            </div>
            <div className="bg-black/30 rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
              {config.videoType === 'youtube' ? (
                <div className="aspect-video">
                  <iframe
                    src={getYoutubeEmbedUrl(config.videoUrl)}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    title="SINDIRÁDIO-TV Video"
                  />
                </div>
              ) : (
                <div className="aspect-video">
                  <video
                    src={config.videoUrl}
                    controls
                    className="w-full h-full object-contain bg-black"
                  >
                    Seu navegador não suporta vídeo.
                  </video>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Equalizer Animation */}
        <div className="flex items-end justify-center gap-1 h-8 mb-4">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="w-1 bg-gradient-to-t from-amber-500/40 to-amber-300/20 rounded-full"
              style={{
                animation: `equalizer ${0.5 + Math.random() * 1}s ease-in-out infinite alternate`,
                animationDelay: `${i * 0.05}s`,
                height: `${8 + Math.random() * 24}px`,
              }}
            />
          ))}
        </div>
        <p className="text-center text-white/20 text-xs">
          SINDIRÁDIO-TV • Sindicato dos Radialistas
        </p>
      </div>

      {/* Welcome Popup */}
      {showPopup && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative bg-gradient-to-br from-[#0f2744] to-[#1a3a6c] rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-white/10">
            {/* Decorative top */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-400" />

            <button onClick={() => setShowPopup(false)}
              className="absolute top-4 right-4 text-white/40 hover:text-white transition z-10">
              <X className="w-5 h-5" />
            </button>

            <div className="p-8 text-center">
              {/* Animated logo */}
              <div className="relative inline-block mb-6">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-24 h-24 rounded-full border border-amber-500/20 animate-[ping_3s_ease-in-out_infinite]" />
                </div>
                <div className="relative bg-gradient-to-br from-amber-400 to-amber-600 p-4 rounded-2xl shadow-xl shadow-amber-500/30">
                  <Radio className="w-8 h-8 text-[#0f2744]" />
                </div>
              </div>

              <h2 className="text-2xl font-bold text-white mb-1">SINDIRÁDIO-TV</h2>
              <p className="text-amber-400 text-xs font-semibold tracking-widest uppercase mb-6">
                Sindicato dos Radialistas
              </p>

              <div className="bg-white/5 border border-white/10 rounded-xl p-4 mb-6">
                <p className="text-white/70 text-sm leading-relaxed">
                  Bem-vindo(a), <strong className="text-amber-400">{user.name}</strong>!
                  {pendingCount > 0
                    ? ' Sua solicitação de credencial está sendo analisada pela nossa equipe. Você será notificado assim que houver uma atualização.'
                    : ' Utilize o painel para solicitar sua credencial profissional.'}
                </p>
              </div>

              {pendingCount > 0 && (
                <div className="flex items-center justify-center gap-2 text-amber-300 text-sm mb-6">
                  <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" />
                  Aguardando análise...
                </div>
              )}

              {/* Mini equalizer */}
              <div className="flex items-end justify-center gap-0.5 h-6 mb-6">
                {[...Array(12)].map((_, i) => (
                  <div
                    key={i}
                    className="w-1 bg-gradient-to-t from-amber-500/60 to-amber-300/30 rounded-full"
                    style={{
                      animation: `equalizer ${0.4 + Math.random() * 0.8}s ease-in-out infinite alternate`,
                      animationDelay: `${i * 0.08}s`,
                      height: `${4 + Math.random() * 20}px`,
                    }}
                  />
                ))}
              </div>

              <button onClick={() => setShowPopup(false)}
                className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 text-[#0f2744] font-bold rounded-xl hover:from-amber-400 hover:to-amber-500 transition shadow-lg">
                Continuar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Request Detail Modal */}
      {selectedReq && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#0f2744] border border-white/10 rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-[#0f2744] border-b border-white/10 px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
              <h3 className="text-lg font-bold text-white">Detalhes da Solicitação</h3>
              <button onClick={() => setSelectedReq(null)} className="text-white/40 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {(() => {
                const info = statusInfo(selectedReq.status);
                const Icon = info.icon;
                return (
                  <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold ${info.bg} ${info.color}`}>
                    <Icon className="w-4 h-4" /> {info.label}
                  </div>
                );
              })()}

              {selectedReq.reviewNote && (
                <div className={`p-3 rounded-lg text-sm ${selectedReq.status === 'rejected' ? 'bg-red-500/10 text-red-300 border border-red-500/20' : 'bg-green-500/10 text-green-300 border border-green-500/20'}`}>
                  <strong>Observação:</strong> {selectedReq.reviewNote}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 text-sm">
                <DarkField label="Nome Completo" value={selectedReq.nomeCompleto} full />
                {selectedReq.nomeSocial && <DarkField label="Nome Social" value={selectedReq.nomeSocial} full />}
                <DarkField label="DRT" value={selectedReq.registroProfissional} />
                <DarkField label="CPF" value={selectedReq.cpf} />
                <DarkField label="RG" value={selectedReq.rg} />
                <DarkField label="Nascimento" value={selectedReq.dataNascimento} />
                <DarkField label="Função" value={selectedReq.funcao} />
                <DarkField label="Credencial" value={selectedReq.tipoCredencial} />
                <DarkField label="Data" value={new Date(selectedReq.createdAt).toLocaleDateString('pt-BR')} />
                <DarkField label="Categoria" value={selectedReq.categoria} />
              </div>

              {selectedReq.status === 'approved' && (
                <div className="pt-3 border-t border-white/10">
                  <h4 className="text-sm font-bold text-white/80 mb-3">Credencial Gerada</h4>
                  <div className="relative w-full aspect-[86/54] bg-gradient-to-br from-[#0a1a30] to-[#1a4b8c] rounded-xl overflow-hidden text-white p-4 shadow-xl border border-white/10">
                    <div className="absolute top-3 right-3 bg-amber-500 text-[#0f2744] text-[10px] font-bold px-2 py-0.5 rounded">{selectedReq.tipoCredencial}</div>
                    <div className="mb-2 border-b border-white/20 pb-1.5">
                      <div className="text-xs font-bold tracking-wider">SINDIRÁDIO-TV</div>
                      <div className="text-[8px] text-amber-400 tracking-wide">CREDENCIAL PROFISSIONAL</div>
                    </div>
                    <div className="flex gap-3">
                      {selectedReq.foto3x4 ? (
                        <img src={selectedReq.foto3x4} className="w-12 h-16 object-cover rounded border border-white/20 flex-shrink-0" alt="" />
                      ) : (
                        <div className="w-12 h-16 bg-white/10 rounded flex-shrink-0" />
                      )}
                      <div className="text-[9px] leading-relaxed min-w-0">
                        <div className="font-bold text-[11px] truncate">{selectedReq.nomeCompleto}</div>
                        <div className="text-white/70"><strong className="text-white">DRT:</strong> {selectedReq.registroProfissional}</div>
                        <div className="text-white/70"><strong className="text-white">Função:</strong> {selectedReq.funcao}</div>
                        <div className="text-white/70"><strong className="text-white">CPF:</strong> {selectedReq.cpf}</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CSS Animation */}
      <style>{`
        @keyframes equalizer {
          0% { height: 4px; }
          100% { height: 28px; }
        }
      `}</style>
    </div>
  );
}

function DarkField({ label, value, full }: { label: string; value: string; full?: boolean }) {
  return (
    <div className={full ? 'col-span-2' : ''}>
      <p className="text-white/30 text-xs">{label}</p>
      <p className="font-medium text-white/80">{value}</p>
    </div>
  );
}
