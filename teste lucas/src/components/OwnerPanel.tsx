import { useState, useEffect } from 'react';
import {
  CredentialRequest, getRequests, saveRequests,
  SiteConfig, getConfig, saveConfig, getOwnerEmail
} from '../types';
import {
  Clock, CheckCircle, XCircle, Eye, Search,
  Calendar, User, FileText, Save, Mail,
  Shield, Settings, Users, Mic, Newspaper, ExternalLink,
  ChevronDown, ChevronUp
} from 'lucide-react';

export function OwnerPanel() {
  const [requests, setRequests] = useState<CredentialRequest[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'RADIALISTA' | 'IMPRENSA'>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<CredentialRequest | null>(null);
  const [config, setConfig] = useState<SiteConfig>(getConfig());
  const [showSettings, setShowSettings] = useState(false);
  const [configSaved, setConfigSaved] = useState(false);
  const [expandedEmail, setExpandedEmail] = useState(false);

  useEffect(() => {
    const loadData = () => setRequests(getRequests());
    loadData();
    const interval = setInterval(loadData, 3000);
    return () => clearInterval(interval);
  }, []);

  const filtered = requests.filter(r => {
    if (filter !== 'all' && r.status !== filter) return false;
    if (typeFilter !== 'all' && r.tipoCredencial !== typeFilter) return false;
    if (search) {
      const s = search.toLowerCase();
      return r.nomeCompleto.toLowerCase().includes(s) ||
        r.cpf.includes(s) ||
        r.registroProfissional.toLowerCase().includes(s) ||
        r.userName.toLowerCase().includes(s);
    }
    return true;
  });

  const handleAction = (id: string, status: 'approved' | 'rejected', note: string) => {
    const updated = requests.map(r =>
      r.id === id ? { ...r, status, reviewNote: note } : r
    );
    setRequests(updated);
    saveRequests(updated);
    setSelected(null);
  };

  const handleSaveConfig = () => {
    saveConfig(config);
    setConfigSaved(true);
    setTimeout(() => setConfigSaved(false), 3000);
  };

  const statusInfo = (status: string) => {
    switch (status) {
      case 'approved': return { label: 'Aprovada', color: 'bg-green-100 text-green-700', icon: CheckCircle };
      case 'rejected': return { label: 'Rejeitada', color: 'bg-red-100 text-red-700', icon: XCircle };
      default: return { label: 'Pendente', color: 'bg-amber-100 text-amber-700', icon: Clock };
    }
  };

  const counts = {
    all: requests.length,
    pending: requests.filter(r => r.status === 'pending').length,
    approved: requests.filter(r => r.status === 'approved').length,
    rejected: requests.filter(r => r.status === 'rejected').length,
    radialista: requests.filter(r => r.tipoCredencial === 'RADIALISTA').length,
    imprensa: requests.filter(r => r.tipoCredencial === 'IMPRENSA').length,
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Shield className="w-6 h-6 text-amber-500" />
            <h1 className="text-2xl font-bold text-[#0f2744]">Painel do Proprietário</h1>
          </div>
          <p className="text-gray-500 text-sm">Acesso exclusivo – Gerenciamento completo do sistema</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowSettings(!showSettings)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
              showSettings
                ? 'bg-amber-500 text-white shadow-lg shadow-amber-200'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}>
            <Settings className="w-4 h-4" />
            Configurações
          </button>
          <button onClick={() => setExpandedEmail(!expandedEmail)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-50 text-blue-700 rounded-xl text-sm font-semibold hover:bg-blue-100 transition">
            <Mail className="w-4 h-4" />
            <span className="hidden sm:inline">E-mail</span>
            {expandedEmail ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {/* Email Info */}
      {expandedEmail && (
        <div className="mb-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-blue-800 mb-1">E-mail de Notificações</h4>
              <p className="text-sm text-blue-600">
                Todas as solicitações serão notificadas para: <strong>{getOwnerEmail()}</strong>
              </p>
              <p className="text-xs text-blue-400 mt-1">
                Este é o e-mail registrado como proprietário do sistema.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Settings Panel */}
      {showSettings && (
        <div className="mb-8 bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-[#0f2744] to-[#1a4b8c] px-6 py-4">
            <h3 className="text-white font-bold flex items-center gap-2">
              <Settings className="w-5 h-5 text-amber-400" />
              Configurações do Vídeo & Mensagem
            </h3>
            <p className="text-blue-200 text-xs mt-1">Configure o conteúdo exibido na página de espera dos solicitantes</p>
          </div>
          <div className="p-6 space-y-5">
            {/* Video Type */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Tipo de Vídeo</label>
              <div className="flex gap-3">
                <button
                  onClick={() => setConfig(c => ({ ...c, videoType: 'youtube', videoUrl: '' }))}
                  className={`flex-1 p-3 rounded-xl border-2 text-center transition ${
                    config.videoType === 'youtube'
                      ? 'border-red-500 bg-red-50 text-red-700'
                      : 'border-gray-200 text-gray-500 hover:border-gray-300'
                  }`}>
                  <div className="text-2xl mb-1">▶️</div>
                  <div className="text-sm font-semibold">YouTube</div>
                  <div className="text-xs text-gray-400">Cole o link do YouTube</div>
                </button>
                <button
                  onClick={() => setConfig(c => ({ ...c, videoType: 'upload', videoUrl: '' }))}
                  className={`flex-1 p-3 rounded-xl border-2 text-center transition ${
                    config.videoType === 'upload'
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 text-gray-500 hover:border-gray-300'
                  }`}>
                  <div className="text-2xl mb-1">📁</div>
                  <div className="text-sm font-semibold">URL Direta</div>
                  <div className="text-xs text-gray-400">Link direto do vídeo</div>
                </button>
              </div>
            </div>

            {/* Video URL */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                {config.videoType === 'youtube' ? 'Link do YouTube' : 'URL do Vídeo'}
              </label>
              <input
                value={config.videoUrl}
                onChange={e => setConfig(c => ({ ...c, videoUrl: e.target.value }))}
                placeholder={config.videoType === 'youtube' ? 'https://www.youtube.com/watch?v=...' : 'https://exemplo.com/video.mp4'}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm"
              />
              {config.videoType === 'youtube' && (
                <p className="text-xs text-gray-400 mt-1">Cole o link completo do YouTube (ex: https://www.youtube.com/watch?v=xxxxx)</p>
              )}
            </div>

            {/* Welcome Message */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Mensagem de Boas-vindas</label>
              <textarea
                value={config.welcomeMessage}
                onChange={e => setConfig(c => ({ ...c, welcomeMessage: e.target.value }))}
                placeholder="Mensagem exibida para os solicitantes na página de espera..."
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm resize-none"
                rows={3}
              />
            </div>

            {/* Preview */}
            {config.videoUrl && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Pré-visualização</label>
                <div className="bg-gray-900 rounded-xl overflow-hidden border border-gray-200">
                  {config.videoType === 'youtube' ? (
                    <div className="aspect-video">
                      <iframe
                        src={(() => {
                          const match = config.videoUrl.match(/^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/);
                          return match && match[2].length === 11 ? `https://www.youtube.com/embed/${match[2]}?rel=0` : config.videoUrl;
                        })()}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        title="Preview"
                      />
                    </div>
                  ) : (
                    <div className="aspect-video">
                      <video src={config.videoUrl} controls className="w-full h-full object-contain" />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Save Button */}
            <div className="flex items-center gap-3">
              <button onClick={handleSaveConfig}
                className="px-6 py-2.5 bg-gradient-to-r from-green-600 to-green-700 text-white font-semibold rounded-lg hover:from-green-700 hover:to-green-800 transition shadow-lg flex items-center gap-2">
                <Save className="w-4 h-4" /> Salvar Configurações
              </button>
              {configSaved && (
                <span className="text-green-600 text-sm font-medium flex items-center gap-1">
                  <CheckCircle className="w-4 h-4" /> Salvo com sucesso!
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        {([
          { key: 'all' as const, label: 'Total', color: 'from-blue-500 to-blue-600', icon: FileText },
          { key: 'pending' as const, label: 'Pendentes', color: 'from-amber-500 to-amber-600', icon: Clock },
          { key: 'approved' as const, label: 'Aprovadas', color: 'from-green-500 to-green-600', icon: CheckCircle },
          { key: 'rejected' as const, label: 'Rejeitadas', color: 'from-red-500 to-red-600', icon: XCircle },
        ]).map(stat => {
          const Icon = stat.icon;
          return (
            <button key={stat.key} onClick={() => setFilter(stat.key)}
              className={`p-4 rounded-xl border text-left transition-all ${
                filter === stat.key
                  ? 'border-[#0f2744] bg-[#0f2744]/5 shadow-md ring-2 ring-[#0f2744]/20'
                  : 'border-gray-100 bg-white shadow-sm hover:shadow-md'
              }`}>
              <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center mb-2`}>
                <Icon className="w-4 h-4 text-white" />
              </div>
              <div className="text-2xl font-bold text-gray-800">{counts[stat.key]}</div>
              <div className="text-xs text-gray-500 font-medium">{stat.label}</div>
            </button>
          );
        })}
      </div>

      {/* Type Filter */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {([
          { key: 'all' as const, label: 'Todos os Tipos', count: counts.all, icon: Users },
          { key: 'RADIALISTA' as const, label: 'Radialistas', count: counts.radialista, icon: Mic },
          { key: 'IMPRENSA' as const, label: 'Imprensa', count: counts.imprensa, icon: Newspaper },
        ]).map(item => {
          const Icon = item.icon;
          return (
            <button key={item.key} onClick={() => setTypeFilter(item.key)}
              className={`p-3 rounded-xl border text-center transition ${
                typeFilter === item.key
                  ? 'border-amber-500 bg-amber-50 text-amber-700 shadow-sm'
                  : 'border-gray-100 bg-white text-gray-500 hover:bg-gray-50'
              }`}>
              <Icon className="w-4 h-4 mx-auto mb-1" />
              <div className="text-xs font-semibold">{item.label}</div>
              <div className="text-lg font-bold">{item.count}</div>
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="flex gap-3 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por nome, CPF ou DRT..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm bg-white"
          />
        </div>
      </div>

      {/* Requests List */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="bg-gray-100 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3">
            <FileText className="w-6 h-6 text-gray-400" />
          </div>
          <p className="text-gray-500">Nenhuma solicitação encontrada.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                  <th className="text-left px-5 py-3 font-semibold">Solicitante</th>
                  <th className="text-left px-5 py-3 font-semibold">CPF</th>
                  <th className="text-left px-5 py-3 font-semibold">Tipo</th>
                  <th className="text-left px-5 py-3 font-semibold">Data</th>
                  <th className="text-left px-5 py-3 font-semibold">Status</th>
                  <th className="text-right px-5 py-3 font-semibold">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map(req => {
                  const info = statusInfo(req.status);
                  const Icon = info.icon;
                  return (
                    <tr key={req.id} className="hover:bg-gray-50 transition">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#0f2744] to-[#1a4b8c] flex items-center justify-center flex-shrink-0 overflow-hidden">
                            {req.foto3x4 ? (
                              <img src={req.foto3x4} className="w-9 h-9 rounded-full object-cover" alt="" />
                            ) : (
                              <User className="w-4 h-4 text-amber-400" />
                            )}
                          </div>
                          <div>
                            <div className="font-semibold text-gray-800 truncate max-w-[200px]">{req.nomeCompleto}</div>
                            <div className="text-xs text-gray-400">DRT: {req.registroProfissional}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-gray-600">{req.cpf}</td>
                      <td className="px-5 py-3">
                        <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
                          req.tipoCredencial === 'RADIALISTA' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                        }`}>
                          {req.tipoCredencial === 'RADIALISTA' ? <Mic className="w-3 h-3" /> : <Newspaper className="w-3 h-3" />}
                          {req.tipoCredencial}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-gray-500 text-xs">
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(req.createdAt).toLocaleDateString('pt-BR')}</span>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${info.color}`}>
                          <Icon className="w-3 h-3" /> {info.label}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button onClick={() => setSelected(req)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#0f2744] text-white text-xs font-semibold rounded-lg hover:bg-[#1a3a6c] transition">
                          <Eye className="w-3 h-3" /> Analisar
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden divide-y divide-gray-100">
            {filtered.map(req => {
              const info = statusInfo(req.status);
              const Icon = info.icon;
              return (
                <button key={req.id} onClick={() => setSelected(req)} className="w-full text-left p-4 hover:bg-gray-50 transition">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0f2744] to-[#1a4b8c] flex items-center justify-center flex-shrink-0 overflow-hidden">
                      {req.foto3x4 ? (
                        <img src={req.foto3x4} className="w-10 h-10 rounded-full object-cover" alt="" />
                      ) : (
                        <User className="w-5 h-5 text-amber-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-gray-800 text-sm truncate">{req.nomeCompleto}</div>
                      <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                        <span className={req.tipoCredencial === 'RADIALISTA' ? 'text-purple-500' : 'text-blue-500'}>
                          {req.tipoCredencial}
                        </span>
                        <span>•</span>
                        <span>{new Date(req.createdAt).toLocaleDateString('pt-BR')}</span>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${info.color} flex items-center gap-1`}>
                      <Icon className="w-3 h-3" /> {info.label}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Review Modal */}
      {selected && (
        <ReviewModal request={selected} onClose={() => setSelected(null)} onAction={handleAction} />
      )}
    </div>
  );
}

function ReviewModal({ request, onClose, onAction }: {
  request: CredentialRequest;
  onClose: () => void;
  onAction: (id: string, status: 'approved' | 'rejected', note: string) => void;
}) {
  const [note, setNote] = useState(request.reviewNote || '');

  const printCredential = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`<!DOCTYPE html><html><head><title>Credencial - ${request.nomeCompleto}</title>
      <style>
        @page { size: 86mm 54mm; margin: 0; }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; display: flex; justify-content: center; align-items: center; min-height: 100vh; background: #f0f0f0; }
        .card { width: 86mm; height: 54mm; background: linear-gradient(135deg, #0f2744 0%, #1a4b8c 100%); color: white; padding: 4mm; position: relative; overflow: hidden; }
        .card::after { content: ''; position: absolute; top: -20mm; right: -20mm; width: 50mm; height: 50mm; background: rgba(255,255,255,0.05); border-radius: 50%; }
        .header { display: flex; align-items: center; gap: 2mm; margin-bottom: 3mm; border-bottom: 0.3mm solid rgba(255,255,255,0.3); padding-bottom: 2mm; }
        .header-text { font-size: 3mm; font-weight: bold; letter-spacing: 0.5mm; }
        .header-sub { font-size: 1.8mm; color: #d4a843; letter-spacing: 0.3mm; }
        .body { display: flex; gap: 3mm; }
        .photo { width: 18mm; height: 24mm; border-radius: 1.5mm; object-fit: cover; border: 0.5mm solid rgba(255,255,255,0.3); flex-shrink: 0; background: #2a5a9a; }
        .info { flex: 1; font-size: 2mm; line-height: 1.6; }
        .info .name { font-size: 2.8mm; font-weight: bold; margin-bottom: 1mm; }
        .info .social { font-size: 2.2mm; color: #d4a843; margin-bottom: 1mm; }
        .info .field { color: rgba(255,255,255,0.7); }
        .info .field strong { color: white; }
        .badge { position: absolute; top: 4mm; right: 4mm; background: #d4a843; color: #0f2744; font-size: 1.8mm; font-weight: bold; padding: 0.8mm 2mm; border-radius: 1mm; }
        .footer { position: absolute; bottom: 3mm; left: 4mm; right: 4mm; display: flex; justify-content: space-between; align-items: flex-end; }
        .sig { height: 6mm; max-width: 20mm; object-fit: contain; }
        .id-num { font-size: 1.8mm; color: rgba(255,255,255,0.5); }
        @media print { body { background: white; } }
      </style></head><body>
      <div class="card">
        <div class="badge">${request.tipoCredencial}</div>
        <div class="header"><div><div class="header-text">SINDIRÁDIO-TV</div><div class="header-sub">CREDENCIAL PROFISSIONAL</div></div></div>
        <div class="body">
          ${request.foto3x4 ? `<img src="${request.foto3x4}" class="photo" />` : '<div class="photo"></div>'}
          <div class="info">
            <div class="name">${request.nomeCompleto}</div>
            ${request.nomeSocial ? `<div class="social">${request.nomeSocial}</div>` : ''}
            <div class="field"><strong>DRT:</strong> ${request.registroProfissional}</div>
            <div class="field"><strong>CPF:</strong> ${request.cpf}</div>
            <div class="field"><strong>Função:</strong> ${request.funcao}</div>
            <div class="field"><strong>Categoria:</strong> ${request.categoria}</div>
          </div>
        </div>
        <div class="footer">
          ${request.fotoAssinatura ? `<img src="${request.fotoAssinatura}" class="sig" />` : '<div></div>'}
          <div class="id-num">Nº ${request.id.toUpperCase()}</div>
        </div>
      </div>
      <script>setTimeout(()=>window.print(),500)</script></body></html>`);
    printWindow.document.close();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-gradient-to-r from-[#0f2744] to-[#1a4b8c] px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
          <div>
            <h3 className="text-lg font-bold text-white">Análise de Solicitação</h3>
            <p className="text-blue-200 text-xs">Acesso do proprietário</p>
          </div>
          <button onClick={onClose} className="text-white/60 hover:text-white text-2xl leading-none">&times;</button>
        </div>

        <div className="p-6 space-y-5">
          {/* Email notification info */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 flex items-center gap-2">
            <Mail className="w-4 h-4 text-blue-500 flex-shrink-0" />
            <p className="text-xs text-blue-600">
              Notificação de status será registrada para <strong>{request.userEmail || 'o solicitante'}</strong>
            </p>
          </div>

          {/* Credential Preview Card */}
          <div className="relative w-full aspect-[86/54] bg-gradient-to-br from-[#0f2744] to-[#1a4b8c] rounded-xl overflow-hidden text-white p-4 md:p-6 shadow-xl">
            <div className="absolute top-3 right-3 md:top-4 md:right-4 bg-amber-500 text-[#0f2744] text-[10px] md:text-xs font-bold px-2 py-0.5 rounded">{request.tipoCredencial}</div>
            <div className="mb-2 md:mb-3 border-b border-white/20 pb-1.5 md:pb-2">
              <div className="text-xs md:text-sm font-bold tracking-wider">SINDIRÁDIO-TV</div>
              <div className="text-[8px] md:text-[10px] text-amber-400 tracking-wide">CREDENCIAL PROFISSIONAL</div>
            </div>
            <div className="flex gap-3 md:gap-4">
              {request.foto3x4 ? (
                <img src={request.foto3x4} className="w-12 h-16 md:w-16 md:h-22 object-cover rounded border border-white/20 flex-shrink-0" alt="" />
              ) : (
                <div className="w-12 h-16 md:w-16 md:h-22 bg-white/10 rounded flex-shrink-0 flex items-center justify-center">
                  <User className="w-6 h-6 text-white/30" />
                </div>
              )}
              <div className="text-[9px] md:text-xs leading-relaxed min-w-0">
                <div className="font-bold text-[11px] md:text-sm truncate">{request.nomeCompleto}</div>
                {request.nomeSocial && <div className="text-amber-400 text-[9px] md:text-[11px] truncate">{request.nomeSocial}</div>}
                <div className="text-white/70"><strong className="text-white">DRT:</strong> {request.registroProfissional}</div>
                <div className="text-white/70"><strong className="text-white">CPF:</strong> {request.cpf}</div>
                <div className="text-white/70"><strong className="text-white">Função:</strong> {request.funcao}</div>
                <div className="text-white/70"><strong className="text-white">Categoria:</strong> {request.categoria}</div>
              </div>
            </div>
            <div className="absolute bottom-2.5 md:bottom-4 left-4 md:left-6 right-4 md:right-6 flex justify-between items-end">
              {request.fotoAssinatura ? (
                <img src={request.fotoAssinatura} className="h-5 md:h-7 object-contain invert opacity-80" alt="" />
              ) : <div />}
              <div className="text-[7px] md:text-[9px] text-white/40">Nº {request.id.slice(0, 8).toUpperCase()}</div>
            </div>
          </div>

          {/* Full Details */}
          <div>
            <h4 className="text-sm font-bold text-gray-700 mb-3 border-b pb-2">Dados Completos</h4>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <DetailField label="Nome Completo" value={request.nomeCompleto} full />
              {request.nomeSocial && <DetailField label="Nome Social" value={request.nomeSocial} full />}
              <DetailField label="DRT" value={request.registroProfissional} />
              <DetailField label="CPF" value={request.cpf} />
              <DetailField label="RG" value={request.rg} />
              <DetailField label="Nascimento" value={request.dataNascimento} />
              <DetailField label="Mãe" value={request.nomeMae} />
              <DetailField label="Pai" value={request.nomePai || '—'} />
              <DetailField label="Naturalidade" value={`${request.naturalidadeCidade} – ${request.naturalidadeEstado}`} />
              <DetailField label="Nacionalidade" value={request.nacionalidade} />
              <DetailField label="Função" value={request.funcao} />
              <DetailField label="Categoria" value={request.categoria} />
              <DetailField label="E-mail" value={request.userEmail || '—'} />
            </div>
          </div>

          {/* Documents */}
          <div>
            <h4 className="text-sm font-bold text-gray-700 mb-3 border-b pb-2">Documentos Anexados</h4>
            <div className="space-y-2 text-sm">
              <DocItem label="Documento Pessoal" value={request.docPessoalName || 'Não anexado'} />
              <DocItem label="Comprovante de Residência" value={request.comprovanteResidenciaName || 'Não anexado'} />
              <DocItem label="Registro DRT" value={request.registroDRTName || 'Não anexado'} />
              <DocItem label="Foto 3x4" value={request.foto3x4 ? '✓ Anexada' : 'Não anexada'} />
              <DocItem label="Assinatura" value={request.fotoAssinatura ? '✓ Anexada' : 'Não anexada'} />
            </div>
          </div>

          {/* Action Area */}
          <div className="border-t pt-4">
            <h4 className="text-sm font-bold text-gray-700 mb-3">Parecer do Proprietário</h4>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Observações sobre a solicitação (opcional)..."
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm resize-none"
              rows={3}
            />
            <div className="flex gap-3 mt-4">
              <button onClick={() => onAction(request.id, 'rejected', note)}
                className="flex-1 py-2.5 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition flex items-center justify-center gap-2 text-sm">
                <XCircle className="w-4 h-4" /> Rejeitar
              </button>
              <button onClick={() => onAction(request.id, 'approved', note)}
                className="flex-1 py-2.5 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition flex items-center justify-center gap-2 text-sm">
                <CheckCircle className="w-4 h-4" /> Aprovar
              </button>
            </div>

            {request.status === 'approved' && (
              <button onClick={printCredential}
                className="w-full mt-3 py-2.5 bg-gradient-to-r from-[#0f2744] to-[#1a4b8c] text-white font-semibold rounded-lg hover:from-[#1a3a6c] hover:to-[#2560a8] transition flex items-center justify-center gap-2 text-sm">
                <ExternalLink className="w-4 h-4" /> Exportar / Imprimir Credencial (PDF)
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailField({ label, value, full }: { label: string; value: string; full?: boolean }) {
  return (
    <div className={full ? 'col-span-2' : ''}>
      <p className="text-gray-400 text-xs">{label}</p>
      <p className="font-medium text-gray-800">{value}</p>
    </div>
  );
}

function DocItem({ label, value }: { label: string; value: string }) {
  const ok = value.startsWith('✓') || (value !== 'Não anexado' && value !== 'Não anexada');
  return (
    <div className="flex items-center gap-2">
      {ok ? <CheckCircle className="w-4 h-4 text-green-500" /> : <XCircle className="w-4 h-4 text-gray-300" />}
      <span className="text-gray-600">{label}:</span>
      <span className={`font-medium ${ok ? 'text-green-700' : 'text-gray-400'}`}>{value}</span>
    </div>
  );
}
