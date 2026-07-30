import React, { useState, useMemo } from 'react';
import { 
  FileText, 
  Trash2, 
  Plus, 
  Search, 
  Clock, 
  PieChart as PieIcon, 
  ExternalLink, 
  Edit3, 
  DollarSign, 
  Calendar, 
  TrendingUp,
  MapPin,
  Building2
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { categoryConfig } from '../services/expenseStore';

export default function DashboardView({ 
  expenses, 
  currentUser, 
  onNavigate, 
  onViewReceipt, 
  onEditExpense, 
  onDeleteExpense,
  onOpenDeletePeriodModal
}) {
  const [searchTerm, setSearchTerm] = useState('');

  // Calculate Metrics
  const metrics = useMemo(() => {
    const totalCount = expenses.length;
    const totalValue = expenses.reduce((acc, curr) => acc + (parseFloat(curr.valor) || 0), 0);
    const average = totalCount > 0 ? totalValue / totalCount : 0;

    // Filter current month (July 2026 or system current month)
    const now = new Date();
    const currentYearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    
    const currentMonthExpenses = expenses.filter(e => e.date && e.date.startsWith(currentYearMonth));
    const currentMonthTotal = currentMonthExpenses.reduce((acc, curr) => acc + (parseFloat(curr.valor) || 0), 0);

    return {
      totalCount,
      totalValue,
      average,
      currentMonthTotal,
      currentMonthCount: currentMonthExpenses.length
    };
  }, [expenses]);

  // Filtered Expenses
  const filteredExpenses = useMemo(() => {
    if (!searchTerm.trim()) return expenses.slice(0, 15);
    const term = searchTerm.toLowerCase();
    return expenses.filter(e => 
      (e.cidade && e.cidade.toLowerCase().includes(term)) ||
      (e.estabelecimento && e.estabelecimento.toLowerCase().includes(term)) ||
      (e.categoria && e.categoria.toLowerCase().includes(term)) ||
      (e.valor && e.valor.toString().includes(term))
    ).slice(0, 20);
  }, [expenses, searchTerm]);

  // Category distribution data for the Donut Chart
  const categoryData = useMemo(() => {
    const counts = {};
    expenses.forEach(e => {
      const catKey = (e.categoria || 'outros').toLowerCase();
      counts[catKey] = (counts[catKey] || 0) + (parseFloat(e.valor) || 0);
    });

    const result = Object.keys(counts).map(catKey => {
      const config = categoryConfig(catKey);
      return {
        name: config.label,
        value: parseFloat(counts[catKey].toFixed(2)),
        color: config.hex,
        key: catKey
      };
    });

    return result.length > 0 ? result : [
      { name: 'Alimentação', value: 300, color: '#10b981' },
      { name: 'Combustível', value: 150, color: '#f59e0b' },
      { name: 'Hospedagem', value: 100, color: '#8b5cf6' }
    ];
  }, [expenses]);

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Olá, {currentUser?.name || 'Rafael Pessoa'}!
          </h1>
          <p className="text-sm text-slate-500 font-medium mt-0.5">
            Acompanhe suas despesas corporativas
          </p>
        </div>

        {/* Action Buttons Top Right */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => onNavigate('relatorio')}
            className="flex items-center gap-2 px-3.5 py-2.5 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 font-semibold text-xs rounded-xl shadow-2xs hover:bg-slate-50 transition-all cursor-pointer"
          >
            <FileText className="w-4 h-4 text-slate-500" />
            <span>Gerar Relatório</span>
          </button>

          <button
            onClick={onOpenDeletePeriodModal}
            className="flex items-center gap-2 px-3.5 py-2.5 bg-white border border-red-200 hover:border-red-300 text-red-600 font-semibold text-xs rounded-xl shadow-2xs hover:bg-red-50/50 transition-all cursor-pointer"
          >
            <Trash2 className="w-4 h-4 text-red-500" />
            <span>Deletar por Período</span>
          </button>

          <button
            onClick={() => onNavigate('nova_despesa')}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-md shadow-blue-500/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nova Despesa</span>
          </button>
        </div>
      </div>

      {/* 4 Metric Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total de Despesas */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Total de Despesas</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">
              {metrics.totalCount}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        {/* Card 2: Valor Total */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Valor Total</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">
              R$ {metrics.totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-[11px] text-emerald-600 font-medium flex items-center gap-1 mt-1">
              <span>↗</span> Todas as despesas
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        {/* Card 3: Este Mês */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Este Mês</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">
              R$ {metrics.currentMonthTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-[11px] text-slate-400 font-medium flex items-center gap-1 mt-1">
              <span>↗</span> {metrics.currentMonthCount} despesas
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600">
            <Calendar className="w-6 h-6" />
          </div>
        </div>

        {/* Card 4: Média por Despesa */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Média por Despesa</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">
              R$ {metrics.average.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-500">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Grid: Despesas Recentes & Gastos por Categoria */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column (2 Cols): Despesas Recentes Table */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-slate-200/70 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-600" />
              <h2 className="text-base font-bold text-slate-900">Despesas Recentes</h2>
            </div>
            {/* Search Box */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar despesas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white w-full sm:w-60 transition-all"
              />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] uppercase font-bold text-slate-400">
                  <th className="pb-3 pr-2">Cidade</th>
                  <th className="pb-3 px-2">Estabelecimento</th>
                  <th className="pb-3 px-2">Data</th>
                  <th className="pb-3 px-2">Valor</th>
                  <th className="pb-3 px-2">Categoria</th>
                  <th className="pb-3 pl-2 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredExpenses.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      Nenhuma despesa encontrada.
                    </td>
                  </tr>
                ) : (
                  filteredExpenses.map((exp) => {
                    const cat = categoryConfig(exp.categoria);
                    const formattedDate = exp.date ? exp.date.split('-').reverse().join('/') : '-';
                    return (
                      <tr key={exp.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 pr-2 font-bold text-slate-800 uppercase flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{exp.cidade}</span>
                        </td>
                        <td className="py-3 px-2 text-slate-600 font-medium">
                          {exp.estabelecimento || '-'}
                        </td>
                        <td className="py-3 px-2 text-slate-500 whitespace-nowrap">
                          {formattedDate}
                        </td>
                        <td className="py-3 px-2 font-bold text-slate-900 whitespace-nowrap">
                          R$ {parseFloat(exp.valor || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="py-3 px-2">
                          <span className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold border ${cat.color}`}>
                            {cat.label.toLowerCase()}
                          </span>
                        </td>
                        <td className="py-3 pl-2 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => onViewReceipt(exp)}
                              title="Ver Comprovante Anexado"
                              className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => onEditExpense(exp)}
                              title="Editar"
                              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => onDeleteExpense(exp.id)}
                              title="Excluir"
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column (1 Col): Gastos por Categoria Chart */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-sm flex flex-col justify-between space-y-4">
          <div className="flex items-center gap-2">
            <PieIcon className="w-5 h-5 text-blue-600" />
            <h2 className="text-base font-bold text-slate-900">Gastos por Categoria</h2>
          </div>

          {/* Donut Chart */}
          <div className="h-56 w-full relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(val) => [`R$ ${parseFloat(val).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 'Valor']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="space-y-2 border-t border-slate-100 pt-4 text-xs">
            {categoryData.map((cat) => (
              <div key={cat.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                  <span className="text-slate-600 font-medium">{cat.name}</span>
                </div>
                <span className="font-bold text-slate-900">
                  R$ {cat.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
