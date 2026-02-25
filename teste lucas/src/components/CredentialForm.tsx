import { useState, useRef, useEffect, useCallback } from 'react';
import {
  User, CredentialRequest, generateId, saveRequests, getRequests,
  formatCPF, formatDate, ESTADOS_BR, FUNCOES_RADIALISTA
} from '../types';
import {
  ArrowLeft, ArrowRight, Check, Upload, Camera, Pen,
  FileText, Image, AlertCircle, X, Trash2
} from 'lucide-react';

interface Props {
  user: User;
  onBack: () => void;
  onSubmitted: () => void;
}

interface FormData {
  nomeCompleto: string;
  nomeSocial: string;
  registroProfissional: string;
  nomeMae: string;
  nomePai: string;
  dataNascimento: string;
  naturalidadeCidade: string;
  naturalidadeEstado: string;
  nacionalidade: string;
  funcao: string;
  cpf: string;
  rg: string;
  tipoCredencial: 'RADIALISTA' | 'IMPRENSA';
  docPessoalName: string;
  comprovanteResidenciaName: string;
  registroDRTName: string;
  foto3x4: string;
  fotoAssinatura: string;
}

const INITIAL: FormData = {
  nomeCompleto: '', nomeSocial: '', registroProfissional: '',
  nomeMae: '', nomePai: '', dataNascimento: '',
  naturalidadeCidade: '', naturalidadeEstado: '', nacionalidade: 'Brasileira',
  funcao: '', cpf: '', rg: '',
  tipoCredencial: 'RADIALISTA',
  docPessoalName: '', comprovanteResidenciaName: '', registroDRTName: '',
  foto3x4: '', fotoAssinatura: ''
};

const STEPS = [
  { title: 'Dados Pessoais', icon: FileText },
  { title: 'Tipo de Credencial', icon: Image },
  { title: 'Documentos', icon: Upload },
  { title: 'Revisão', icon: Check },
];

export function CredentialForm({ user, onBack, onSubmitted }: Props) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormData>(INITIAL);
  const [errors, setErrors] = useState<string[]>([]);
  const [showCamera, setShowCamera] = useState(false);
  const [showSignature, setShowSignature] = useState(false);

  const set = (field: keyof FormData, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setErrors([]);
  };

  const validateStep = (): string[] => {
    const errs: string[] = [];
    if (step === 0) {
      if (!form.nomeCompleto.trim()) errs.push('Nome completo é obrigatório');
      if (!form.registroProfissional.trim()) errs.push('Nº Registro Profissional (DRT) é obrigatório');
      if (!form.nomeMae.trim()) errs.push('Nome da mãe é obrigatório');
      if (!form.dataNascimento.trim() || form.dataNascimento.replace(/\D/g, '').length < 8) errs.push('Data de nascimento inválida');
      if (!form.naturalidadeCidade.trim()) errs.push('Cidade de naturalidade é obrigatória');
      if (!form.naturalidadeEstado) errs.push('Estado de naturalidade é obrigatório');
      if (!form.funcao) errs.push('Função é obrigatória');
      if (form.cpf.replace(/\D/g, '').length < 11) errs.push('CPF inválido');
      if (!form.rg.trim()) errs.push('RG é obrigatório');
    }
    if (step === 2) {
      if (!form.docPessoalName) errs.push('Documento pessoal (RG/CPF/CNH) é obrigatório');
      if (!form.comprovanteResidenciaName) errs.push('Comprovante de residência é obrigatório');
      if (!form.foto3x4) errs.push('Foto 3x4 é obrigatória');
      if (!form.fotoAssinatura) errs.push('Foto da assinatura é obrigatória');
    }
    return errs;
  };

  const nextStep = () => {
    const errs = validateStep();
    if (errs.length > 0) {
      setErrors(errs);
      return;
    }
    setErrors([]);
    setStep(s => Math.min(s + 1, 3));
  };

  const prevStep = () => {
    setErrors([]);
    setStep(s => Math.max(s - 1, 0));
  };

  const handleSubmit = () => {
    const req: CredentialRequest = {
      id: generateId(),
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      status: 'pending',
      createdAt: new Date().toISOString(),
      nomeCompleto: form.nomeCompleto,
      nomeSocial: form.nomeSocial,
      registroProfissional: form.registroProfissional,
      nomeMae: form.nomeMae,
      nomePai: form.nomePai,
      dataNascimento: form.dataNascimento,
      naturalidadeCidade: form.naturalidadeCidade,
      naturalidadeEstado: form.naturalidadeEstado,
      nacionalidade: form.nacionalidade,
      funcao: form.funcao,
      cpf: form.cpf,
      rg: form.rg,
      categoria: 'RADIALISTA',
      tipoCredencial: form.tipoCredencial,
      docPessoalName: form.docPessoalName,
      comprovanteResidenciaName: form.comprovanteResidenciaName,
      registroDRTName: form.registroDRTName,
      foto3x4: form.foto3x4,
      fotoAssinatura: form.fotoAssinatura,
    };
    const reqs = getRequests();
    reqs.push(req);
    saveRequests(reqs);
    onSubmitted();
  };

  const handleFileSelect = (field: 'docPessoalName' | 'comprovanteResidenciaName' | 'registroDRTName', accept: string) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) set(field, file.name);
    };
    input.click();
  };

  const handleImageSelect = (field: 'foto3x4' | 'fotoAssinatura') => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/jpeg,image/png';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = () => set(field, reader.result as string);
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0f2744] to-[#1a4b8c] text-white px-4 py-4">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <button onClick={onBack} className="p-2 hover:bg-white/10 rounded-lg transition">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg font-bold">Nova Solicitação de Credencial</h1>
            <p className="text-blue-200 text-xs">Preencha todos os campos obrigatórios</p>
          </div>
        </div>
      </div>

      {/* Steps indicator */}
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-8">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            const isActive = i === step;
            const isDone = i < step;
            return (
              <div key={i} className="flex items-center flex-1 last:flex-0">
                <div className="flex flex-col items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                    isDone ? 'bg-green-500 text-white' : isActive ? 'bg-amber-500 text-white shadow-lg shadow-amber-200' : 'bg-gray-200 text-gray-400'
                  }`}>
                    {isDone ? <Check className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                  </div>
                  <span className={`text-xs mt-1.5 font-medium hidden sm:block ${isActive ? 'text-[#0f2744]' : 'text-gray-400'}`}>
                    {s.title}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-2 mt-[-1rem] sm:mt-0 ${i < step ? 'bg-green-400' : 'bg-gray-200'}`} />
                )}
              </div>
            );
          })}
        </div>

        {errors.length > 0 && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-red-700 mb-1">Corrija os seguintes erros:</p>
                <ul className="text-sm text-red-600 space-y-0.5">
                  {errors.map((err, i) => <li key={i}>• {err}</li>)}
                </ul>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
          {/* Step 0 - Personal Data */}
          {step === 0 && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-[#0f2744] border-b pb-3 mb-5">Dados Pessoais e Profissionais</h2>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nome Completo *</label>
                  <input value={form.nomeCompleto} onChange={e => set('nomeCompleto', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nome Social ou Artístico</label>
                  <input value={form.nomeSocial} onChange={e => set('nomeSocial', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm"
                    placeholder="Opcional" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nº Registro Profissional (DRT) *</label>
                  <input value={form.registroProfissional} onChange={e => set('registroProfissional', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">CPF *</label>
                  <input value={form.cpf} onChange={e => set('cpf', formatCPF(e.target.value))}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm"
                    placeholder="000.000.000-00" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">RG *</label>
                  <input value={form.rg} onChange={e => set('rg', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Data de Nascimento * <span className="text-gray-400 font-normal">(dd/mm/aaaa)</span></label>
                  <input value={form.dataNascimento} onChange={e => set('dataNascimento', formatDate(e.target.value))}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm"
                    placeholder="01/01/1990" maxLength={10} />
                </div>

                <h3 className="md:col-span-2 text-sm font-bold text-[#0f2744] border-b pb-2 mt-2">Filiação</h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nome Completo da Mãe *</label>
                  <input value={form.nomeMae} onChange={e => set('nomeMae', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nome Completo do Pai</label>
                  <input value={form.nomePai} onChange={e => set('nomePai', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm"
                    placeholder="Opcional" />
                </div>

                <h3 className="md:col-span-2 text-sm font-bold text-[#0f2744] border-b pb-2 mt-2">Origem</h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Naturalidade – Cidade *</label>
                  <input value={form.naturalidadeCidade} onChange={e => set('naturalidadeCidade', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Naturalidade – Estado *</label>
                  <select value={form.naturalidadeEstado} onChange={e => set('naturalidadeEstado', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm bg-white">
                    <option value="">Selecione</option>
                    {ESTADOS_BR.map(uf => <option key={uf} value={uf}>{uf}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nacionalidade *</label>
                  <input value={form.nacionalidade} onChange={e => set('nacionalidade', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Função *</label>
                  <select value={form.funcao} onChange={e => set('funcao', e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm bg-white">
                    <option value="">Selecione</option>
                    {FUNCOES_RADIALISTA.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-2">Categoria: <strong>RADIALISTA</strong> (campo fixo)</p>
            </div>
          )}

          {/* Step 1 - Credential Type */}
          {step === 1 && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-[#0f2744] border-b pb-3 mb-5">Tipo de Credencial</h2>
              <p className="text-sm text-gray-600 mb-4">Selecione o tipo de credencial que deseja solicitar:</p>
              <div className="grid md:grid-cols-2 gap-4">
                {(['RADIALISTA', 'IMPRENSA'] as const).map(tipo => (
                  <button
                    key={tipo}
                    onClick={() => set('tipoCredencial', tipo)}
                    className={`p-6 rounded-xl border-2 text-left transition-all ${
                      form.tipoCredencial === tipo
                        ? 'border-amber-500 bg-amber-50 shadow-lg shadow-amber-100'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 ${
                      form.tipoCredencial === tipo ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-400'
                    }`}>
                      {tipo === 'RADIALISTA' ? (
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                        </svg>
                      ) : (
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                        </svg>
                      )}
                    </div>
                    <h3 className={`text-lg font-bold mb-1 ${form.tipoCredencial === tipo ? 'text-[#0f2744]' : 'text-gray-600'}`}>
                      {tipo}
                    </h3>
                    <p className="text-xs text-gray-500">
                      {tipo === 'RADIALISTA' ? 'Credencial para profissionais de rádio e televisão' : 'Credencial para profissionais de imprensa em geral'}
                    </p>
                    {form.tipoCredencial === tipo && (
                      <div className="mt-3 flex items-center gap-1 text-amber-600 text-xs font-semibold">
                        <Check className="w-4 h-4" /> Selecionado
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 2 - Documents */}
          {step === 2 && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold text-[#0f2744] border-b pb-3 mb-5">Upload de Documentos</h2>

              {/* Personal Document */}
              <div className="border border-gray-200 rounded-xl p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="text-sm font-bold text-gray-800">Documento Pessoal (RG, CPF ou CNH) *</h3>
                    <p className="text-xs text-gray-500">Formato: PDF</p>
                  </div>
                  <FileText className="w-5 h-5 text-gray-400" />
                </div>
                {form.docPessoalName ? (
                  <div className="flex items-center gap-2 bg-green-50 px-3 py-2 rounded-lg">
                    <Check className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-green-700 flex-1 truncate">{form.docPessoalName}</span>
                    <button onClick={() => set('docPessoalName', '')} className="text-red-400 hover:text-red-600"><X className="w-4 h-4" /></button>
                  </div>
                ) : (
                  <button onClick={() => handleFileSelect('docPessoalName', '.pdf')}
                    className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-sm text-gray-500 hover:border-amber-400 hover:text-amber-600 transition flex items-center justify-center gap-2">
                    <Upload className="w-4 h-4" /> Selecionar arquivo PDF
                  </button>
                )}
              </div>

              {/* Address Proof */}
              <div className="border border-gray-200 rounded-xl p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="text-sm font-bold text-gray-800">Comprovante de Residência *</h3>
                    <p className="text-xs text-gray-500">Formato: PDF</p>
                  </div>
                  <FileText className="w-5 h-5 text-gray-400" />
                </div>
                {form.comprovanteResidenciaName ? (
                  <div className="flex items-center gap-2 bg-green-50 px-3 py-2 rounded-lg">
                    <Check className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-green-700 flex-1 truncate">{form.comprovanteResidenciaName}</span>
                    <button onClick={() => set('comprovanteResidenciaName', '')} className="text-red-400 hover:text-red-600"><X className="w-4 h-4" /></button>
                  </div>
                ) : (
                  <button onClick={() => handleFileSelect('comprovanteResidenciaName', '.pdf')}
                    className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-sm text-gray-500 hover:border-amber-400 hover:text-amber-600 transition flex items-center justify-center gap-2">
                    <Upload className="w-4 h-4" /> Selecionar arquivo PDF
                  </button>
                )}
              </div>

              {/* DRT */}
              <div className="border border-gray-200 rounded-xl p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="text-sm font-bold text-gray-800">Comprovante de Registro Profissional (DRT)</h3>
                    <p className="text-xs text-gray-500">Formato: JPG ou PDF</p>
                  </div>
                  <FileText className="w-5 h-5 text-gray-400" />
                </div>
                {form.registroDRTName ? (
                  <div className="flex items-center gap-2 bg-green-50 px-3 py-2 rounded-lg">
                    <Check className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-green-700 flex-1 truncate">{form.registroDRTName}</span>
                    <button onClick={() => set('registroDRTName', '')} className="text-red-400 hover:text-red-600"><X className="w-4 h-4" /></button>
                  </div>
                ) : (
                  <button onClick={() => handleFileSelect('registroDRTName', '.pdf,.jpg,.jpeg')}
                    className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-sm text-gray-500 hover:border-amber-400 hover:text-amber-600 transition flex items-center justify-center gap-2">
                    <Upload className="w-4 h-4" /> Selecionar arquivo
                  </button>
                )}
              </div>

              {/* Photo 3x4 */}
              <div className="border border-gray-200 rounded-xl p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="text-sm font-bold text-gray-800">Foto Digital 3x4 *</h3>
                    <p className="text-xs text-gray-500">Formato: JPG | Fundo limpo, padrão 3x4, rosto totalmente visível, sem objetos (boné, chapéu, óculos escuro, microfone etc.)</p>
                  </div>
                  <Image className="w-5 h-5 text-gray-400" />
                </div>
                {form.foto3x4 ? (
                  <div className="flex items-start gap-3">
                    <img src={form.foto3x4} alt="Foto 3x4" className="w-20 h-26 object-cover rounded-lg border" />
                    <button onClick={() => set('foto3x4', '')} className="text-red-400 hover:text-red-600 mt-1"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <button onClick={() => handleImageSelect('foto3x4')}
                      className="flex-1 py-3 border-2 border-dashed border-gray-300 rounded-lg text-sm text-gray-500 hover:border-amber-400 hover:text-amber-600 transition flex items-center justify-center gap-2">
                      <Upload className="w-4 h-4" /> Enviar Arquivo
                    </button>
                    <button onClick={() => setShowCamera(true)}
                      className="flex-1 py-3 border-2 border-dashed border-blue-300 rounded-lg text-sm text-blue-500 hover:border-blue-500 hover:bg-blue-50 transition flex items-center justify-center gap-2">
                      <Camera className="w-4 h-4" /> Tirar Foto
                    </button>
                  </div>
                )}
              </div>

              {/* Signature */}
              <div className="border border-gray-200 rounded-xl p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="text-sm font-bold text-gray-800">Foto da Assinatura *</h3>
                    <p className="text-xs text-gray-500">Assine em papel sulfite com assinatura legível, fotografe e anexe. Formato: JPG. Ou assine digitalmente abaixo.</p>
                  </div>
                  <Pen className="w-5 h-5 text-gray-400" />
                </div>
                {form.fotoAssinatura ? (
                  <div className="flex items-start gap-3">
                    <img src={form.fotoAssinatura} alt="Assinatura" className="h-16 object-contain rounded-lg border bg-white px-3" />
                    <button onClick={() => set('fotoAssinatura', '')} className="text-red-400 hover:text-red-600 mt-1"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <button onClick={() => handleImageSelect('fotoAssinatura')}
                      className="flex-1 py-3 border-2 border-dashed border-gray-300 rounded-lg text-sm text-gray-500 hover:border-amber-400 hover:text-amber-600 transition flex items-center justify-center gap-2">
                      <Upload className="w-4 h-4" /> Enviar Arquivo
                    </button>
                    <button onClick={() => setShowSignature(true)}
                      className="flex-1 py-3 border-2 border-dashed border-blue-300 rounded-lg text-sm text-blue-500 hover:border-blue-500 hover:bg-blue-50 transition flex items-center justify-center gap-2">
                      <Pen className="w-4 h-4" /> Assinar Digital
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 3 - Review */}
          {step === 3 && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-[#0f2744] border-b pb-3 mb-5">Revisão dos Dados</h2>
              <p className="text-sm text-gray-600 mb-4">Confira os dados antes de enviar a solicitação:</p>

              <div className="grid md:grid-cols-2 gap-x-6 gap-y-3 text-sm">
                <ReviewField label="Nome Completo" value={form.nomeCompleto} />
                <ReviewField label="Nome Social/Artístico" value={form.nomeSocial || '—'} />
                <ReviewField label="DRT" value={form.registroProfissional} />
                <ReviewField label="CPF" value={form.cpf} />
                <ReviewField label="RG" value={form.rg} />
                <ReviewField label="Data de Nascimento" value={form.dataNascimento} />
                <ReviewField label="Mãe" value={form.nomeMae} />
                <ReviewField label="Pai" value={form.nomePai || '—'} />
                <ReviewField label="Naturalidade" value={`${form.naturalidadeCidade} – ${form.naturalidadeEstado}`} />
                <ReviewField label="Nacionalidade" value={form.nacionalidade} />
                <ReviewField label="Função" value={form.funcao} />
                <ReviewField label="Categoria" value="RADIALISTA" />
                <ReviewField label="Tipo de Credencial" value={form.tipoCredencial} highlight />
              </div>

              <div className="border-t pt-4 mt-4">
                <h3 className="text-sm font-bold text-gray-800 mb-3">Documentos Anexados</h3>
                <div className="space-y-2 text-sm">
                  <DocLine label="Documento Pessoal" value={form.docPessoalName} />
                  <DocLine label="Comprovante de Residência" value={form.comprovanteResidenciaName} />
                  <DocLine label="Registro DRT" value={form.registroDRTName || 'Não anexado'} />
                  <DocLine label="Foto 3x4" value={form.foto3x4 ? '✓ Anexada' : 'Não anexada'} />
                  <DocLine label="Assinatura" value={form.fotoAssinatura ? '✓ Anexada' : 'Não anexada'} />
                </div>
              </div>

              {(form.foto3x4 || form.fotoAssinatura) && (
                <div className="flex gap-4 items-end border-t pt-4">
                  {form.foto3x4 && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Foto 3x4</p>
                      <img src={form.foto3x4} alt="3x4" className="w-20 h-26 object-cover rounded-lg border" />
                    </div>
                  )}
                  {form.fotoAssinatura && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Assinatura</p>
                      <img src={form.fotoAssinatura} alt="Assinatura" className="h-14 object-contain rounded-lg border bg-white px-2" />
                    </div>
                  )}
                </div>
              )}

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mt-4">
                <p className="text-sm text-amber-800">
                  <strong>Atenção:</strong> Ao enviar, sua solicitação será encaminhada para análise. Você receberá uma confirmação e poderá acompanhar o status pelo painel.
                </p>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between items-center mt-8 pt-6 border-t">
            {step > 0 ? (
              <button onClick={prevStep} className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition">
                <ArrowLeft className="w-4 h-4" /> Anterior
              </button>
            ) : <div />}
            {step < 3 ? (
              <button onClick={nextStep} className="flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-[#0f2744] to-[#1a4b8c] rounded-lg hover:from-[#1a3a6c] hover:to-[#2560a8] transition shadow-lg">
                Próximo <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button onClick={handleSubmit} className="flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-green-600 to-green-700 rounded-lg hover:from-green-700 hover:to-green-800 transition shadow-lg">
                <Check className="w-4 h-4" /> Enviar Solicitação
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Camera Modal */}
      {showCamera && (
        <CameraModal
          onCapture={(data) => { set('foto3x4', data); setShowCamera(false); }}
          onClose={() => setShowCamera(false)}
        />
      )}

      {/* Signature Modal */}
      {showSignature && (
        <SignatureModal
          onSave={(data) => { set('fotoAssinatura', data); setShowSignature(false); }}
          onClose={() => setShowSignature(false)}
        />
      )}
    </div>
  );
}

function ReviewField({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div>
      <span className="text-gray-500">{label}:</span>{' '}
      <span className={`font-medium ${highlight ? 'text-amber-600' : 'text-gray-900'}`}>{value}</span>
    </div>
  );
}

function DocLine({ label, value }: { label: string; value: string }) {
  const ok = value && value !== 'Não anexado' && value !== 'Não anexada';
  return (
    <div className="flex items-center gap-2">
      {ok ? <Check className="w-4 h-4 text-green-500" /> : <AlertCircle className="w-4 h-4 text-gray-300" />}
      <span className="text-gray-600">{label}:</span>
      <span className={`font-medium ${ok ? 'text-green-700' : 'text-gray-400'}`}>{value}</span>
    </div>
  );
}

function CameraModal({ onCapture, onClose }: { onCapture: (data: string) => void; onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 300, height: 400 } })
      .then(stream => {
        if (cancelled) { stream.getTracks().forEach(t => t.stop()); return; }
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
      })
      .catch(() => setError('Não foi possível acessar a câmera. Verifique as permissões do navegador.'));
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach(t => t.stop());
    };
  }, []);

  const capture = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = 300;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(videoRef.current, 0, 0, 300, 400);
    const data = canvas.toDataURL('image/jpeg', 0.9);
    streamRef.current?.getTracks().forEach(t => t.stop());
    onCapture(data);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-800">Capturar Foto 3x4</h3>
          <button onClick={() => { streamRef.current?.getTracks().forEach(t => t.stop()); onClose(); }} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>
        {error ? (
          <p className="text-red-600 text-sm">{error}</p>
        ) : (
          <>
            <video ref={videoRef} autoPlay playsInline muted className="w-full aspect-[3/4] object-cover rounded-lg bg-gray-900 mb-4" />
            <button onClick={capture} className="w-full py-2.5 bg-gradient-to-r from-[#0f2744] to-[#1a4b8c] text-white font-semibold rounded-lg flex items-center justify-center gap-2">
              <Camera className="w-4 h-4" /> Capturar
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function SignatureModal({ onSave, onClose }: { onSave: (data: string) => void; onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });

  const getPos = useCallback((e: React.MouseEvent | React.TouchEvent): { x: number; y: number } => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    if ('touches' in e) {
      const touch = e.touches[0];
      return { x: (touch.clientX - rect.left) * scaleX, y: (touch.clientY - rect.top) * scaleY };
    }
    return { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
  }, []);

  const startDraw = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    isDrawing.current = true;
    lastPos.current = getPos(e);
  }, [getPos]);

  const draw = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (!isDrawing.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const pos = getPos(e);
    ctx.strokeStyle = '#1a1a2e';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    lastPos.current = pos;
  }, [getPos]);

  const stopDraw = useCallback(() => {
    isDrawing.current = false;
  }, []);

  const clear = () => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || !canvasRef.current) return;
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
  };

  const save = () => {
    if (!canvasRef.current) return;
    onSave(canvasRef.current.toDataURL('image/png'));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-800">Assinatura Digital</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>
        <p className="text-xs text-gray-500 mb-3">Desenhe sua assinatura no campo abaixo com o mouse ou toque:</p>
        <canvas
          ref={canvasRef}
          width={500}
          height={150}
          className="w-full border-2 border-gray-300 rounded-lg cursor-crosshair bg-white touch-none"
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={stopDraw}
          onMouseLeave={stopDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={stopDraw}
        />
        <div className="flex gap-2 mt-4">
          <button onClick={clear} className="flex-1 py-2.5 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition flex items-center justify-center gap-2">
            <Trash2 className="w-4 h-4" /> Limpar
          </button>
          <button onClick={save} className="flex-1 py-2.5 bg-gradient-to-r from-[#0f2744] to-[#1a4b8c] text-white font-semibold rounded-lg flex items-center justify-center gap-2">
            <Check className="w-4 h-4" /> Salvar
          </button>
        </div>
      </div>
    </div>
  );
}
