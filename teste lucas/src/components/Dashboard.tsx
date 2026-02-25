import { useState, useEffect } from 'react';
import { User, CredentialRequest, getRequests } from '../types';
import {
  Plus, Clock, CheckCircle, XCircle, Eye, Radio,
  FileText, Calendar, ChevronRight
} from 'lucide-react';

interface Props {
  user: User;
  onNewRequest: () => void;
}

export function Dashboard({ user, onNewRequest }: Props) {
  const [requests, setRequests] = useState<CredentialRequest[]>([]);
  const [selected, setSelected] = useState<CredentialRequest | null>(null);

  useEffect(() => {
    setRequests(getRequests().filter(r => r.userId === user.id));
  }, [user.id]);

  const statusInfo = (status: string) => {
    switch (status) {
      case 'approved': return { label: 'Aprovada', color: 'bg-green-100 text-green-700', icon: CheckCircle };
      case 'rejected': return { label: 'Rejeitada', color: 'bg-red-100 text-red-700', icon: XCircle };
      default: return { label: 'Em Análise', color: 'bg-amber-100 text-amber-700', icon: Clock };
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[#0f2744]">Olá, {user.name.split(' ')[0]}!</h1>
          <p className="text-gray-500 text-sm mt-1">Gerencie suas solicitações de credencial</p>
        </div>
        <button onClick={onNewRequest}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 text-white font-semibold rounded-xl hover:from-amber-600 hover:to-amber-700 transition shadow-lg shadow-amber-200">
          <Plus className="w-4 h-4" /> Nova Solicitação
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Total', count: requests.length, color: 'from-blue-500 to-blue-600' },
          { label: 'Aprovadas', count: requests.filter(r => r.status === 'approved').length, color: 'from-green-500 to-green-600' },
          { label: 'Em Análise', count: requests.filter(r => r.status === 'pending').length, color: 'from-amber-500 to-amber-600' },
        ].map(stat => (
          <div key={stat.label} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center mb-2`}>
              <span className="text-white text-sm font-bold">{stat.count}</span>
            </div>
            <p className="text-xs text-gray-500 font-medium">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Requests List */}
      {requests.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-7 h-7 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-700 mb-1">Nenhuma solicitação</h3>
          <p className="text-sm text-gray-400 mb-6">Você ainda não solicitou nenhuma credencial.</p>
          <button onClick={onNewRequest}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#0f2744] to-[#1a4b8c] text-white font-semibold rounded-xl hover:from-[#1a3a6c] hover:to-[#2560a8] transition">
            <Plus className="w-4 h-4" /> Solicitar Credencial
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Minhas Solicitações</h2>
          {requests.map(req => {
            const info = statusInfo(req.status);
            const Icon = info.icon;
            return (
              <button key={req.id} onClick={() => setSelected(req)}
                className="w-full text-left bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-gray-200 transition group">
                <div className="flex items-center gap-4">
                  <div className="bg-gradient-to-br from-[#0f2744] to-[#1a4b8c] w-11 h-11 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Radio className="w-5 h-5 text-amber-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-gray-800 text-sm truncate">{req.nomeCompleto}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${info.color} flex items-center gap-1`}>
                        <Icon className="w-3 h-3" /> {info.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-400">
                      <span className="flex items-center gap-1"><FileText className="w-3 h-3" /> {req.tipoCredencial}</span>
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(req.createdAt).toLocaleDateString('pt-BR')}</span>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-gray-500 transition" />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <RequestDetail request={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}

function RequestDetail({ request, onClose }: { request: CredentialRequest; onClose: () => void }) {
  const info = (() => {
    switch (request.status) {
      case 'approved': return { label: 'Aprovada', color: 'bg-green-100 text-green-700 border-green-200' };
      case 'rejected': return { label: 'Rejeitada', color: 'bg-red-100 text-red-700 border-red-200' };
      default: return { label: 'Em Análise', color: 'bg-amber-100 text-amber-700 border-amber-200' };
    }
  })();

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
        <div class="header">
          <div>
            <div class="header-text">SINDIRÁDIO-TV</div>
            <div class="header-sub">CREDENCIAL PROFISSIONAL</div>
          </div>
        </div>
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
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
          <h3 className="text-lg font-bold text-[#0f2744]">Detalhes da Solicitação</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
        </div>
        <div className="p-6 space-y-4">
          <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold border ${info.color}`}>
            {info.label}
          </div>

          {request.reviewNote && (
            <div className={`p-3 rounded-lg text-sm ${request.status === 'rejected' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'}`}>
              <strong>Observação:</strong> {request.reviewNote}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 text-sm">
            <Field label="Nome Completo" value={request.nomeCompleto} full />
            {request.nomeSocial && <Field label="Nome Social" value={request.nomeSocial} full />}
            <Field label="DRT" value={request.registroProfissional} />
            <Field label="CPF" value={request.cpf} />
            <Field label="RG" value={request.rg} />
            <Field label="Nascimento" value={request.dataNascimento} />
            <Field label="Mãe" value={request.nomeMae} />
            <Field label="Pai" value={request.nomePai || '—'} />
            <Field label="Naturalidade" value={`${request.naturalidadeCidade} – ${request.naturalidadeEstado}`} />
            <Field label="Nacionalidade" value={request.nacionalidade} />
            <Field label="Função" value={request.funcao} />
            <Field label="Categoria" value={request.categoria} />
            <Field label="Credencial" value={request.tipoCredencial} />
            <Field label="Data" value={new Date(request.createdAt).toLocaleDateString('pt-BR')} />
          </div>

          {(request.foto3x4 || request.fotoAssinatura) && (
            <div className="flex gap-4 items-end pt-2">
              {request.foto3x4 && (
                <div>
                  <p className="text-xs text-gray-400 mb-1">Foto 3x4</p>
                  <img src={request.foto3x4} alt="3x4" className="w-16 h-22 object-cover rounded-lg border" />
                </div>
              )}
              {request.fotoAssinatura && (
                <div>
                  <p className="text-xs text-gray-400 mb-1">Assinatura</p>
                  <img src={request.fotoAssinatura} alt="Assinatura" className="h-12 object-contain rounded border bg-white px-2" />
                </div>
              )}
            </div>
          )}

          {request.status === 'approved' && (
            <div className="pt-3 border-t">
              <h4 className="text-sm font-bold text-gray-700 mb-3">Credencial Gerada</h4>
              {/* Credential Preview Card */}
              <div className="relative w-full aspect-[86/54] bg-gradient-to-br from-[#0f2744] to-[#1a4b8c] rounded-xl overflow-hidden text-white p-4 shadow-xl">
                <div className="absolute top-3 right-3 bg-amber-500 text-[#0f2744] text-[10px] font-bold px-2 py-0.5 rounded">{request.tipoCredencial}</div>
                <div className="mb-2 border-b border-white/20 pb-1.5">
                  <div className="text-xs font-bold tracking-wider">SINDIRÁDIO-TV</div>
                  <div className="text-[8px] text-amber-400 tracking-wide">CREDENCIAL PROFISSIONAL</div>
                </div>
                <div className="flex gap-3">
                  {request.foto3x4 ? (
                    <img src={request.foto3x4} className="w-12 h-16 object-cover rounded border border-white/20 flex-shrink-0" alt="" />
                  ) : (
                    <div className="w-12 h-16 bg-white/10 rounded flex-shrink-0" />
                  )}
                  <div className="text-[9px] leading-relaxed min-w-0">
                    <div className="font-bold text-[11px] truncate">{request.nomeCompleto}</div>
                    {request.nomeSocial && <div className="text-amber-400 text-[9px] truncate">{request.nomeSocial}</div>}
                    <div className="text-white/70"><strong className="text-white">DRT:</strong> {request.registroProfissional}</div>
                    <div className="text-white/70"><strong className="text-white">Função:</strong> {request.funcao}</div>
                    <div className="text-white/70"><strong className="text-white">CPF:</strong> {request.cpf}</div>
                  </div>
                </div>
                <div className="absolute bottom-2.5 left-4 right-4 flex justify-between items-end">
                  {request.fotoAssinatura ? (
                    <img src={request.fotoAssinatura} className="h-5 object-contain invert opacity-80" alt="" />
                  ) : <div />}
                  <div className="text-[7px] text-white/40">Nº {request.id.slice(0, 8).toUpperCase()}</div>
                </div>
              </div>
              <button onClick={printCredential}
                className="w-full mt-3 py-2.5 bg-gradient-to-r from-green-600 to-green-700 text-white font-semibold rounded-lg hover:from-green-700 hover:to-green-800 transition flex items-center justify-center gap-2 text-sm">
                <Eye className="w-4 h-4" /> Exportar / Imprimir Credencial
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, full }: { label: string; value: string; full?: boolean }) {
  return (
    <div className={full ? 'col-span-2' : ''}>
      <p className="text-gray-400 text-xs">{label}</p>
      <p className="font-medium text-gray-800">{value}</p>
    </div>
  );
}
