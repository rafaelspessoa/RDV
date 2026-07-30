import React, { useState, useEffect } from 'react';
import { 
  Home, 
  FileText, 
  MapPin, 
  Building2, 
  DollarSign, 
  Calendar as CalendarIcon, 
  Upload, 
  Save, 
  Camera, 
  X, 
  CheckCircle2,
  Paperclip
} from 'lucide-react';

export default function NovaDespesaView({ 
  currentUser, 
  usersList = [], 
  editingExpense = null,
  onSaveExpense, 
  onCancel 
}) {
  const [targetUserEmail, setTargetUserEmail] = useState(currentUser?.email || 'rafaelspessoa@gmail.com');
  const [cidade, setCidade] = useState('');
  const [estabelecimento, setEstabelecimento] = useState('');
  const [valor, setValor] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [categoria, setCategoria] = useState('OUTROS');
  const [descricao, setDescricao] = useState('');
  const [comprovante, setComprovante] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (editingExpense) {
      setCidade(editingExpense.cidade || '');
      setEstabelecimento(editingExpense.estabelecimento || '');
      setValor(editingExpense.valor ? editingExpense.valor.toString() : '');
      setDate(editingExpense.date || new Date().toISOString().split('T')[0]);
      setCategoria((editingExpense.categoria || 'OUTROS').toUpperCase());
      setDescricao(editingExpense.descricao || '');
      if (editingExpense.comprovante) {
        setPreviewUrl(editingExpense.comprovante);
      }
      if (editingExpense.userEmail) {
        setTargetUserEmail(editingExpense.userEmail);
      }
    }
  }, [editingExpense]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setComprovante(reader.result);
        setPreviewUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSimulateCamera = () => {
    // Simulated receipt image captured from phone camera
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 550;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 400, 550);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, 380, 530);
    
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('COMPROVANTE DE CARTÃO', 60, 50);
    ctx.font = '14px sans-serif';
    ctx.fillStyle = '#475569';
    ctx.fillText(`ESTABELECIMENTO: ${estabelecimento || 'ESTABELECIMENTO LTDA'}`, 30, 90);
    ctx.fillText(`CIDADE: ${cidade || 'CIDADE'}`, 30, 120);
    ctx.fillText(`DATA: ${date}`, 30, 150);
    ctx.fillText(`VALOR: R$ ${valor || '0,00'}`, 30, 180);
    ctx.fillText(`CATEGORIA: ${categoria}`, 30, 210);
    
    ctx.strokeStyle = '#94a3b8';
    ctx.beginPath();
    ctx.moveTo(30, 230);
    ctx.lineTo(370, 230);
    ctx.stroke();

    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('TRANSAÇÃO APROVADA', 60, 280);

    const capturedData = canvas.toDataURL('image/png');
    setComprovante(capturedData);
    setPreviewUrl(capturedData);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!cidade || !valor || !date) return;

    const selectedUserObj = usersList.find(u => u.email === targetUserEmail) || currentUser;

    const expensePayload = {
      id: editingExpense ? editingExpense.id : undefined,
      userEmail: selectedUserObj?.email || currentUser?.email,
      userName: selectedUserObj?.name || currentUser?.name,
      cidade: cidade.toUpperCase(),
      estabelecimento: estabelecimento ? estabelecimento.toUpperCase() : '',
      valor: parseFloat(valor.replace(',', '.')),
      date: date,
      categoria: categoria.toLowerCase(),
      descricao: descricao,
      comprovante: previewUrl || null
    };

    onSaveExpense(expensePayload);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
    }, 1500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Top Header & Breadcrumb matching Image 3 */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-600">
          <Home className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
            {editingExpense ? 'Editar Despesa' : 'Nova Despesa'}
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            Olá {currentUser?.name || 'Rafael Pessoa'}, insira os detalhes da despesa
          </p>
        </div>
      </div>

      {/* Select user box: "Inserir despesa para:" */}
      <div className="bg-blue-50/60 border border-blue-100 rounded-2xl p-4 space-y-2">
        <label className="block text-xs font-bold text-blue-900">
          Inserir despesa para:
        </label>
        <select
          value={targetUserEmail}
          onChange={(e) => setTargetUserEmail(e.target.value)}
          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {usersList.map((u) => (
            <option key={u.email} value={u.email}>
              {u.name} ({u.email})
            </option>
          ))}
        </select>
      </div>

      {/* Main Form Card: "Cadastro Manual de Despesa" */}
      <div className="bg-white rounded-3xl border border-slate-200/70 shadow-sm overflow-hidden">
        {/* Card Header */}
        <div className="bg-slate-50/80 border-b border-slate-100 p-5 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
            <FileText className="w-4.5 h-4.5" />
          </div>
          <h2 className="text-base font-bold text-slate-900">
            {editingExpense ? 'Edição Manual de Despesa' : 'Cadastro Manual de Despesa'}
          </h2>
        </div>

        {/* Form Fields Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            
            {/* Cidade */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Cidade *
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="Nome da cidade"
                  value={cidade}
                  onChange={(e) => setCidade(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Estabelecimento */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Estabelecimento (Opcional)
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Nome do estabelecimento"
                  value={estabelecimento}
                  onChange={(e) => setEstabelecimento(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Valor */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Valor (R$) *
              </label>
              <div className="relative">
                <DollarSign className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="0,00"
                  value={valor}
                  onChange={(e) => setValor(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all font-semibold"
                />
              </div>
            </div>

            {/* Data da Despesa */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Data da Despesa *
              </label>
              <div className="relative">
                <CalendarIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

          </div>

          {/* Categoria */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Categoria *
            </label>
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="OUTROS">OUTROS</option>
              <option value="ALIMENTACAO">ALIMENTAÇÃO</option>
              <option value="COMBUSTIVEL">COMBUSTÍVEL</option>
              <option value="HOSPEDAGEM">HOSPEDAGEM</option>
              <option value="TRANSPORTE">TRANSPORTE</option>
            </select>
          </div>

          {/* Descrição */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Descrição (Opcional)
            </label>
            <textarea
              rows={3}
              placeholder="Adicione detalhes sobre a despesa..."
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>

          {/* Comprovante */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">
              Comprovante (Opcional)
            </label>
            
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer transition-colors border border-slate-200">
                <Upload className="w-4 h-4 text-slate-500" />
                <span>Anexar Comprovante</span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                onClick={handleSimulateCamera}
                className="flex items-center gap-2 px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl text-xs font-semibold transition-colors border border-blue-200 cursor-pointer"
              >
                <Camera className="w-4 h-4 text-blue-600" />
                <span>Simular Foto da Câmera</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-400">
              Formatos aceitos: JPG, PNG, PDF (máx. 10MB)
            </p>

            {/* Preview of attached file */}
            {previewUrl && (
              <div className="mt-3 relative w-44 h-44 rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100 group">
                <img
                  src={previewUrl}
                  alt="Comprovante"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => { setComprovante(null); setPreviewUrl(''); }}
                    className="p-2 bg-red-600 text-white rounded-xl hover:bg-red-700 cursor-pointer shadow-md"
                    title="Remover"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Submit Action */}
          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Cancelar
              </button>
            )}
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/20 transition-all cursor-pointer"
            >
              {savedSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4 animate-bounce" />
                  <span>Salvo com Sucesso!</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Salvar Despesa</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
