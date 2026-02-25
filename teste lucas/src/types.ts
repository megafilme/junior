export interface User {
  id: string;
  email: string;
  password: string;
  phone: string;
  name: string;
  role: 'user' | 'admin' | 'owner';
}

export interface CredentialRequest {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  reviewNote?: string;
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
  categoria: string;
  tipoCredencial: 'RADIALISTA' | 'IMPRENSA';
  docPessoalName?: string;
  comprovanteResidenciaName?: string;
  registroDRTName?: string;
  foto3x4?: string;
  fotoAssinatura?: string;
}

export interface SiteConfig {
  videoUrl: string;
  videoType: 'youtube' | 'upload';
  welcomeMessage: string;
}

const USERS_KEY = 'sindiradio_users';
const REQUESTS_KEY = 'sindiradio_requests';
const CURRENT_USER_KEY = 'sindiradio_current_user';
const CONFIG_KEY = 'sindiradio_config';
const OWNER_EMAIL = 'megafilme123s@gmail.com';

export function getConfig(): SiteConfig {
  const data = localStorage.getItem(CONFIG_KEY);
  if (!data) {
    return {
      videoUrl: '',
      videoType: 'youtube',
      welcomeMessage: 'Sua solicitação está sendo analisada pela equipe do SINDIRÁDIO-TV. Enquanto aguarda, aproveite nosso conteúdo!',
    };
  }
  return JSON.parse(data);
}

export function saveConfig(config: SiteConfig): void {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
}

export function getUsers(): User[] {
  const data = localStorage.getItem(USERS_KEY);
  if (!data) {
    const owner: User = {
      id: 'owner-1',
      email: OWNER_EMAIL,
      password: 'sindira2025',
      phone: '(11) 99999-0000',
      name: 'Proprietário SINDIRÁDIO-TV',
      role: 'owner',
    };
    localStorage.setItem(USERS_KEY, JSON.stringify([owner]));
    return [owner];
  }
  const users: User[] = JSON.parse(data);
  // Ensure owner always exists
  if (!users.find(u => u.email === OWNER_EMAIL)) {
    users.push({
      id: 'owner-1',
      email: OWNER_EMAIL,
      password: 'sindira2025',
      phone: '(11) 99999-0000',
      name: 'Proprietário SINDIRÁDIO-TV',
      role: 'owner',
    });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }
  return users;
}

export function saveUsers(users: User[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getRequests(): CredentialRequest[] {
  const data = localStorage.getItem(REQUESTS_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveRequests(requests: CredentialRequest[]): void {
  localStorage.setItem(REQUESTS_KEY, JSON.stringify(requests));
}

export function getCurrentUser(): User | null {
  const data = localStorage.getItem(CURRENT_USER_KEY);
  return data ? JSON.parse(data) : null;
}

export function setCurrentUser(user: User | null): void {
  if (user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

export function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function formatCPF(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
}

export function formatDate(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export const ESTADOS_BR = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA',
  'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN',
  'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
];

export const FUNCOES_RADIALISTA = [
  'Locutor(a)', 'Apresentador(a)', 'Repórter', 'Produtor(a)',
  'Editor(a)', 'Operador(a) de Áudio', 'Operador(a) de Câmera',
  'Técnico(a) de Som', 'Diretor(a)', 'Sonoplasta',
  'Comentarista', 'Âncora', 'Narrador(a)', 'Outro'
];

export function getOwnerEmail(): string {
  return OWNER_EMAIL;
}
