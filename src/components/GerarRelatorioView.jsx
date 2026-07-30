import React, { useState } from 'react';
import { 
  FileText, 
  Calendar, 
  User, 
  Download, 
  CheckCircle,
  Printer
} from 'lucide-react';

export default function GerarRelatorioView({ 
  currentUser, 
  usersList = [], 
  expenses = [], 
  onGenerateReport 
}) {
  const [selectedUser, setSelectedUser] = useState('minhas'); // 'minhas', 'todos', or email
  const [startDate, setStartDate] = useState('2026-07-01');
  const [endDate, setEndDate] = useState('2026-07-31');

  const handleGenerate = (e) => {
    e.preventDefault();
    onGenerateReport({
      userFilter: selectedUser,
      startDate,
      endDate
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header matching Image 4 */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
          <FileText className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
            Gerar Relatório
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            Selecione o período e gere o relatório de despesas em PDF.
          </p>
        </div>
      </div>

      {/* Main Card: Configurações do Relatório */}
      <div className="bg-white rounded-3xl border border-slate-200/70 shadow-sm p-6 space-y-6 max-w-2xl mx-auto">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Configurações do Relatório
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Defina o período e as opções para gerar seu relatório de prestação de contas.
          </p>
        </div>

        <form onSubmit={handleGenerate} className="space-y-5">
          {/* Selecionar Usuário */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-slate-400" />
              <span>Selecionar Usuário</span>
            </label>
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="minhas">Minhas Despesas ({currentUser?.name || 'Rafael Pessoa'})</option>
              <option value="todos">Todos os Usuários</option>
              {usersList.map(u => (
                <option key={u.email} value={u.email}>{u.name} ({u.email})</option>
              ))}
            </select>
          </div>

          {/* Date Pickers Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Data Inicial
              </label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Data Final
              </label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Action Button */}
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/20 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Gerar Relatório em PDF</span>
          </button>
        </form>
      </div>
    </div>
  );
}
