import { supabase, isSupabaseConfigured } from './supabaseClient';

const INITIAL_USER = {
  name: 'Rafael Pessoa',
  email: 'rafaelspessoa@gmail.com',
  role: 'Administrador'
};

const INITIAL_USERS_LIST = [
  { id: '1', name: 'Rafael Pessoa', email: 'rafaelspessoa@gmail.com', department: 'Diretoria' },
  { id: '2', name: 'Maria Silva', email: 'maria.silva@mtf.com.br', department: 'Comercial' },
  { id: '3', name: 'Carlos Oliveira', email: 'carlos.oliveira@mtf.com.br', department: 'Operações' }
];

const SAMPLE_RECEIPT_IMG = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='600' viewBox='0 0 400 600'><rect width='400' height='600' fill='%23fafafa'/><rect x='20' y='20' width='360' height='560' fill='%23ffffff' stroke='%23e2e8f0' stroke-width='2' rx='8'/><text x='200' y='60' text-anchor='middle' font-family='sans-serif' font-size='20' font-weight='bold' fill='%231e293b'>CUPOM FISCAL / COMPROVANTE</text><text x='200' y='90' text-anchor='middle' font-family='sans-serif' font-size='14' fill='%2364748b'>MTF SERVICOS E TRANSPORTES</text><line x1='40' y1='110' x2='360' y2='110' stroke='%23cbd5e1' stroke-dasharray='4'/><text x='40' y='140' font-family='monospace' font-size='14' fill='%23334155'>ESTABELECIMENTO: COMPROVANTE CORPORATIVO</text><text x='40' y='170' font-family='monospace' font-size='14' fill='%23334155'>CARTÃO: **** **** **** 8842</text><text x='40' y='200' font-family='monospace' font-size='14' fill='%23334155'>DATA: 2026-07-30</text><line x1='40' y1='230' x2='360' y2='230' stroke='%23cbd5e1' stroke-dasharray='4'/><text x='40' y='270' font-family='monospace' font-size='14' fill='%23334155'>ITEM 01 - CONSUMO / SERVICO</text><text x='360' y='270' text-anchor='end' font-family='monospace' font-size='14' fill='%23334155'>R$ --,--</text><text x='40' y='360' font-family='sans-serif' font-size='18' font-weight='bold' fill='%230f172a'>VALOR TOTAL: APROVADO</text><rect x='100' y='420' width='200' height='80' fill='%23f1f5f9' rx='4'/><text x='200' y='465' text-anchor='middle' font-family='sans-serif' font-size='12' fill='%2364748b'>[ AUTENTICAÇÃO DIGITAL ]</text></svg>";

const MOCK_EXPENSES = [
  {
    id: 'exp-1',
    userEmail: 'rafaelspessoa@gmail.com',
    userName: 'Rafael Pessoa',
    cidade: 'TERESINA',
    estabelecimento: 'CORAÇÃO DE MINAS',
    date: '2026-06-17',
    valor: 56.14,
    categoria: 'alimentacao',
    descricao: 'Almoço de negócios em Teresina',
    comprovante: SAMPLE_RECEIPT_IMG,
    status: 'Aprovado'
  },
  {
    id: 'exp-2',
    userEmail: 'rafaelspessoa@gmail.com',
    userName: 'Rafael Pessoa',
    cidade: 'TERESINA',
    estabelecimento: 'TERRA',
    date: '2026-06-15',
    valor: 59.00,
    categoria: 'alimentacao',
    descricao: 'Jantar com cliente',
    comprovante: SAMPLE_RECEIPT_IMG,
    status: 'Aprovado'
  },
  {
    id: 'exp-3',
    userEmail: 'rafaelspessoa@gmail.com',
    userName: 'Rafael Pessoa',
    cidade: 'TERESINA',
    estabelecimento: 'GIRAFAS TERESINA',
    date: '2026-06-11',
    valor: 51.90,
    categoria: 'alimentacao',
    descricao: 'Refeição em trânsito',
    comprovante: SAMPLE_RECEIPT_IMG,
    status: 'Aprovado'
  },
  {
    id: 'exp-4',
    userEmail: 'rafaelspessoa@gmail.com',
    userName: 'Rafael Pessoa',
    cidade: 'ESPERANTINA',
    estabelecimento: 'CHURRASCARIA SISTEMA GRILL',
    date: '2026-06-10',
    valor: 46.93,
    categoria: 'alimentacao',
    descricao: 'Almoço durante viagem de campo',
    comprovante: SAMPLE_RECEIPT_IMG,
    status: 'Aprovado'
  },
  {
    id: 'exp-5',
    userEmail: 'rafaelspessoa@gmail.com',
    userName: 'Rafael Pessoa',
    cidade: 'ESPERANTINA',
    estabelecimento: 'CHURRASCARIA SISTEMA GRILL',
    date: '2026-06-09',
    valor: 45.00,
    categoria: 'alimentacao',
    descricao: 'Jantar viagem técnica',
    comprovante: SAMPLE_RECEIPT_IMG,
    status: 'Aprovado'
  },
  {
    id: 'exp-6',
    userEmail: 'rafaelspessoa@gmail.com',
    userName: 'Rafael Pessoa',
    cidade: 'PARNAÍBA',
    estabelecimento: 'POSTO SHELL DELTA',
    date: '2026-06-05',
    valor: 280.00,
    categoria: 'combustivel',
    descricao: 'Abastecimento veículo corporativo PLACA ABC-1234',
    comprovante: SAMPLE_RECEIPT_IMG,
    status: 'Aprovado'
  },
  {
    id: 'exp-7',
    userEmail: 'rafaelspessoa@gmail.com',
    userName: 'Rafael Pessoa',
    cidade: 'TERESINA',
    estabelecimento: 'HOTEL LUXOR TERESINA',
    date: '2026-05-28',
    valor: 350.00,
    categoria: 'hospedagem',
    descricao: 'Diária hotel visita filial',
    comprovante: SAMPLE_RECEIPT_IMG,
    status: 'Aprovado'
  },
  {
    id: 'exp-8',
    userEmail: 'rafaelspessoa@gmail.com',
    userName: 'Rafael Pessoa',
    cidade: 'FORTALEZA',
    estabelecimento: 'UBER DO BRASIL',
    date: '2026-05-20',
    valor: 42.50,
    categoria: 'transporte',
    descricao: 'Deslocamento aeroporto ao cliente',
    comprovante: SAMPLE_RECEIPT_IMG,
    status: 'Aprovado'
  },
  {
    id: 'exp-9',
    userEmail: 'rafaelspessoa@gmail.com',
    userName: 'Rafael Pessoa',
    cidade: 'TERESINA',
    estabelecimento: 'KALUNGA MATERIAIS',
    date: '2026-05-15',
    valor: 125.80,
    categoria: 'outros',
    descricao: 'Material de escritório emergencial',
    comprovante: SAMPLE_RECEIPT_IMG,
    status: 'Aprovado'
  }
];

function generateFullMockDataset() {
  const base = [...MOCK_EXPENSES];
  const cities = ['TERESINA', 'ESPERANTINA', 'PARNAÍBA', 'PICOS', 'FLORIANO', 'FORTALEZA', 'SÃO LUÍS'];
  const establishments = [
    { name: 'RESTANTINHO GRILL', cat: 'alimentacao', min: 35, max: 75 },
    { name: 'POSTO IPIRANGA BR', cat: 'combustivel', min: 150, max: 320 },
    { name: 'HOTEL EXPRESS', cat: 'hospedagem', min: 180, max: 400 },
    { name: 'CABIFY / UBER TRIP', cat: 'transporte', min: 20, max: 65 },
    { name: 'LAGOAS RESTAURANTE', cat: 'alimentacao', min: 40, max: 90 },
    { name: 'FARMÁCIA PAGUE MENOS', cat: 'outros', min: 25, max: 110 }
  ];

  let currentId = 10;
  for (let i = 0; i < 158; i++) {
    const est = establishments[i % establishments.length];
    const city = cities[i % cities.length];
    const randomVal = parseFloat((Math.random() * (est.max - est.min) + est.min).toFixed(2));
    const month = String((i % 5) + 1).padStart(2, '0');
    const day = String((i % 28) + 1).padStart(2, '0');
    
    base.push({
      id: `exp-gen-${currentId++}`,
      userEmail: i % 4 === 0 ? 'maria.silva@mtf.com.br' : 'rafaelspessoa@gmail.com',
      userName: i % 4 === 0 ? 'Maria Silva' : 'Rafael Pessoa',
      cidade: city,
      estabelecimento: est.name,
      date: `2026-${month}-${day}`,
      valor: randomVal,
      categoria: est.cat,
      descricao: `Despesa corporativa de rotina - ${est.name}`,
      comprovante: SAMPLE_RECEIPT_IMG,
      status: 'Aprovado'
    });
  }
  return base;
}

// Get Expenses with Supabase fetch & LocalStorage fallback
export function getStoredExpenses() {
  const data = localStorage.getItem('rdv_mtf_expenses');
  if (!data) {
    const initial = generateFullMockDataset();
    localStorage.setItem('rdv_mtf_expenses', JSON.stringify(initial));
    return initial;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return generateFullMockDataset();
  }
}

export async function fetchExpensesFromSupabase() {
  if (!isSupabaseConfigured || !supabase) return getStoredExpenses();
  try {
    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .order('date', { ascending: false });

    if (error || !data) throw error;

    const mapped = data.map(item => ({
      id: item.id,
      userEmail: item.user_email,
      userName: item.user_name,
      cidade: item.cidade,
      estabelecimento: item.estabelecimento,
      valor: parseFloat(item.valor),
      date: item.date,
      categoria: item.categoria,
      descricao: item.descricao,
      comprovante: item.comprovante_url,
      status: item.status
    }));

    saveExpensesLocally(mapped);
    return mapped;
  } catch (err) {
    console.warn('Erro ao carregar do Supabase, utilizando cache local:', err);
    return getStoredExpenses();
  }
}

export function saveExpensesLocally(expenses) {
  localStorage.setItem('rdv_mtf_expenses', JSON.stringify(expenses));
}

// Upload base64 image file to Supabase Storage bucket 'comprovantes'
export async function uploadReceiptToSupabase(base64Data, filename) {
  if (!isSupabaseConfigured || !supabase || !base64Data || !base64Data.startsWith('data:')) {
    return base64Data;
  }

  try {
    const res = await fetch(base64Data);
    const blob = await res.blob();
    const filePath = `receipt_${Date.now()}_${filename || 'comprovante.png'}`;

    const { data, error } = await supabase.storage
      .from('comprovantes')
      .upload(filePath, blob, { contentType: blob.type, upsert: true });

    if (error) throw error;

    const { data: publicUrlData } = supabase.storage
      .from('comprovantes')
      .getPublicUrl(filePath);

    return publicUrlData?.publicUrl || base64Data;
  } catch (err) {
    console.warn('Falha no upload para o Supabase Storage, mantendo base64:', err);
    return base64Data;
  }
}

export async function addExpense(expense) {
  let comprovanteUrl = expense.comprovante;

  if (isSupabaseConfigured && expense.comprovante && expense.comprovante.startsWith('data:')) {
    comprovanteUrl = await uploadReceiptToSupabase(expense.comprovante, `${expense.cidade}.png`);
  }

  const newExp = {
    id: expense.id || `exp-${Date.now()}`,
    date: expense.date || new Date().toISOString().split('T')[0],
    comprovante: comprovanteUrl,
    status: 'Aprovado',
    ...expense
  };

  // 1. Update LocalStorage immediately
  const current = getStoredExpenses();
  const filtered = expense.id ? current.filter(e => e.id !== expense.id) : current;
  const updated = [newExp, ...filtered];
  saveExpensesLocally(updated);

  // 2. Sync with Supabase if configured
  if (isSupabaseConfigured && supabase) {
    try {
      const payload = {
        user_email: expense.userEmail,
        user_name: expense.userName,
        cidade: expense.cidade,
        estabelecimento: expense.estabelecimento,
        valor: expense.valor,
        date: expense.date,
        categoria: expense.categoria,
        descricao: expense.descricao,
        comprovante_url: comprovanteUrl,
        status: 'Aprovado'
      };

      if (expense.id && expense.id.length > 20) {
        await supabase.from('expenses').update(payload).eq('id', expense.id);
      } else {
        await supabase.from('expenses').insert([payload]);
      }
    } catch (err) {
      console.warn('Erro ao sincronizar com Supabase:', err);
    }
  }

  return updated;
}

export async function deleteExpense(id) {
  const current = getStoredExpenses();
  const updated = current.filter(e => e.id !== id);
  saveExpensesLocally(updated);

  if (isSupabaseConfigured && supabase && id.length > 20) {
    try {
      await supabase.from('expenses').delete().eq('id', id);
    } catch (err) {
      console.warn('Erro ao deletar do Supabase:', err);
    }
  }

  return updated;
}

export async function deleteExpensesByPeriod(startDate, endDate) {
  const current = getStoredExpenses();
  const updated = current.filter(e => {
    if (!e.date) return true;
    return e.date < startDate || e.date > endDate;
  });
  saveExpensesLocally(updated);

  if (isSupabaseConfigured && supabase) {
    try {
      await supabase
        .from('expenses')
        .delete()
        .gte('date', startDate)
        .lte('date', endDate);
    } catch (err) {
      console.warn('Erro ao deletar período no Supabase:', err);
    }
  }

  return updated;
}

export function getStoredUsers() {
  const data = localStorage.getItem('rdv_mtf_users');
  if (!data) {
    localStorage.setItem('rdv_mtf_users', JSON.stringify(INITIAL_USERS_LIST));
    return INITIAL_USERS_LIST;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return INITIAL_USERS_LIST;
  }
}

export function getCurrentUser() {
  const data = localStorage.getItem('rdv_mtf_current_user');
  if (!data) {
    localStorage.setItem('rdv_mtf_current_user', JSON.stringify(INITIAL_USER));
    return INITIAL_USER;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return INITIAL_USER;
  }
}

export function setCurrentUser(user) {
  localStorage.setItem('rdv_mtf_current_user', JSON.stringify(user));
}

export function categoryConfig(catKey) {
  const categories = {
    alimentacao: { label: 'Alimentação', color: 'bg-emerald-100 text-emerald-700 border-emerald-200', hex: '#10b981' },
    combustivel: { label: 'Combustível', color: 'bg-amber-100 text-amber-700 border-amber-200', hex: '#f59e0b' },
    hospedagem: { label: 'Hospedagem', color: 'bg-purple-100 text-purple-700 border-purple-200', hex: '#8b5cf6' },
    transporte: { label: 'Transporte', color: 'bg-blue-100 text-blue-700 border-blue-200', hex: '#3b82f6' },
    outros: { label: 'Outros', color: 'bg-slate-100 text-slate-700 border-slate-200', hex: '#64748b' }
  };
  const normalized = (catKey || '').toLowerCase();
  return categories[normalized] || { label: catKey || 'Outros', color: 'bg-emerald-100 text-emerald-700 border-emerald-200', hex: '#10b981' };
}
