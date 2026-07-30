import React, { useMemo } from 'react';
import { ArrowLeft, Printer, FileText } from 'lucide-react';
import { categoryConfig } from '../services/expenseStore';

export default function ReportPrintView({ reportParams, expenses, currentUser, onBack }) {
  const { userFilter, startDate, endDate } = reportParams || {};

  // Filter expenses matching report criteria
  const reportExpenses = useMemo(() => {
    return expenses.filter(exp => {
      // Date filter
      if (startDate && exp.date && exp.date < startDate) return false;
      if (endDate && exp.date && exp.date > endDate) return false;

      // User filter
      if (userFilter === 'minhas') {
        return exp.userEmail === currentUser?.email;
      } else if (userFilter !== 'todos' && userFilter) {
        return exp.userEmail === userFilter;
      }
      return true;
    });
  }, [expenses, startDate, endDate, userFilter, currentUser]);

  // Total calculation
  const totalValue = useMemo(() => {
    return reportExpenses.reduce((acc, curr) => acc + (parseFloat(curr.valor) || 0), 0);
  }, [reportExpenses]);

  // Group by category for summary
  const categoryTotals = useMemo(() => {
    const totals = {};
    reportExpenses.forEach(exp => {
      const catKey = (exp.categoria || 'outros').toLowerCase();
      totals[catKey] = (totals[catKey] || 0) + (parseFloat(exp.valor) || 0);
    });
    return totals;
  }, [reportExpenses]);

  const handlePrint = () => {
    window.print();
  };

  const currentDateStr = new Date().toLocaleDateString('pt-BR');
  const currentTimeStr = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const formattedStartDate = startDate ? startDate.split('-').reverse().join('/') : '-';
  const formattedEndDate = endDate ? endDate.split('-').reverse().join('/') : '-';

  const reportUserName = useMemo(() => {
    if (userFilter === 'todos') return 'Todos os Usuários';
    if (userFilter === 'minhas' || userFilter === currentUser?.email) return currentUser?.name || 'Rafael Pessoa';
    return userFilter;
  }, [userFilter, currentUser]);

  const totalPages = reportExpenses.length > 0 ? reportExpenses.length : 1;

  return (
    <div className="min-h-screen bg-slate-100 p-2 sm:p-6 print:p-0 print:bg-white text-slate-900 font-['Plus_Jakarta_Sans',sans-serif]">
      
      {/* Top Action Bar (Screen only, hidden on print) */}
      <div className="max-w-4xl mx-auto mb-6 flex items-center justify-between no-print bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-900 font-semibold text-xs px-3 py-2 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar ao Sistema</span>
        </button>

        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-slate-500 hidden sm:inline">
            Clique para gerar PDF ou Imprimir
          </span>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/20 cursor-pointer transition-all"
          >
            <Printer className="w-4 h-4" />
            <span>Gerar PDF / Imprimir</span>
          </button>
        </div>
      </div>

      {/* Main Report Pages Container */}
      <div className="max-w-4xl mx-auto space-y-8 print:space-y-0">
        
        {reportExpenses.length === 0 ? (
          /* Empty Report State */
          <div className="bg-white p-12 rounded-3xl border border-slate-200 shadow-lg text-center space-y-4">
            <FileText className="w-12 h-12 text-slate-300 mx-auto" />
            <h2 className="text-lg font-bold text-slate-700">Nenhuma despesa encontrada para o período.</h2>
            <p className="text-xs text-slate-500">Período: {formattedStartDate} a {formattedEndDate}</p>
          </div>
        ) : (
          /* Loop each expense into a page strictly following the PDF screenshot model */
          reportExpenses.map((exp, index) => {
            const cat = categoryConfig(exp.categoria);
            const formattedExpenseDate = exp.date ? exp.date.split('-').reverse().join('/') : '-';
            const pageNum = index + 1;

            return (
              <div 
                key={exp.id || index}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-md p-6 sm:p-8 space-y-5 print:shadow-none print:border-slate-300 print:rounded-none print:p-4 print:page-break-after-always page-break"
                style={{ pageBreakAfter: 'always', breakAfter: 'page' }}
              >
                {/* PDF Card Header Bar matching PDF Screenshots */}
                <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/50 space-y-1">
                  <div className="flex items-center justify-center gap-2 text-blue-700 font-extrabold text-base sm:text-lg">
                    <span className="text-xl">📋</span>
                    <span>RDV-MTF - Relatório de Prestação de Contas</span>
                  </div>
                  <div className="text-center text-[11px] sm:text-xs text-slate-600 font-medium">
                    Gerado em {currentDateStr} &nbsp;|&nbsp; Período: {formattedStartDate} a {formattedEndDate} &nbsp;|&nbsp; Usuário: {exp.userName || reportUserName} &nbsp;|&nbsp; {pageNum}/{totalPages}
                  </div>
                </div>

                {/* Divider Line */}
                <div className="h-0.5 bg-blue-700 w-full" />

                {/* Expense Details Line */}
                <div className="border-b border-slate-200 pb-3 space-y-1">
                  <h2 className="font-extrabold text-blue-900 text-sm sm:text-base tracking-tight uppercase">
                    {exp.cidade} - {exp.estabelecimento || 'DESPESA CORPORATIVA'} - {formattedExpenseDate}
                  </h2>

                  <div className="flex items-center justify-between text-xs font-bold pt-1">
                    <span className="text-blue-600 lowercase font-semibold">
                      {cat.label.toLowerCase()}
                    </span>
                    <span className="text-emerald-600 text-sm font-extrabold">
                      R$ {parseFloat(exp.valor || 0).toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Description if present */}
                {exp.descricao && (
                  <div className="text-xs text-slate-700 space-y-0.5">
                    <span className="font-bold text-slate-900">Descrição:</span> {exp.descricao}
                  </div>
                )}

                {/* Receipt Section */}
                <div className="space-y-3 pt-1">
                  <p className="text-xs font-bold text-slate-800">Comprovante:</p>
                  
                  {exp.comprovante ? (
                    <div className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 flex items-center justify-center p-2 min-h-[420px]">
                      <img
                        src={exp.comprovante}
                        alt={`Comprovante ${exp.estabelecimento || exp.cidade}`}
                        className="max-h-[600px] max-w-full object-contain rounded-lg shadow-2xs"
                      />
                    </div>
                  ) : (
                    <div className="border border-slate-200 border-dashed rounded-xl p-8 text-center text-xs text-slate-400 font-medium italic">
                      Nenhum comprovante anexado
                    </div>
                  )}
                </div>

              </div>
            );
          })
        )}

        {/* Final Category Summary Page matching screenshot 37 */}
        {reportExpenses.length > 0 && (
          <div 
            className="bg-white rounded-2xl border border-blue-500/80 shadow-md p-6 sm:p-8 space-y-6 print:shadow-none print:border-blue-600 print:rounded-none print:p-4"
          >
            {/* Header */}
            <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/50 space-y-1">
              <div className="flex items-center justify-center gap-2 text-blue-700 font-extrabold text-base sm:text-lg">
                <span className="text-xl">📋</span>
                <span>RDV-MTF - Relatório de Prestação de Contas</span>
              </div>
              <div className="text-center text-[11px] sm:text-xs text-slate-600 font-medium">
                Gerado em {currentDateStr} &nbsp;|&nbsp; Período: {formattedStartDate} a {formattedEndDate} &nbsp;|&nbsp; Usuário: {reportUserName}
              </div>
            </div>

            <div className="h-0.5 bg-blue-700 w-full" />

            {/* Resumo por Categoria Box */}
            <div className="border-2 border-blue-600 rounded-2xl p-5 space-y-4 bg-white shadow-xs">
              <div className="flex items-center gap-2 text-blue-800 font-extrabold text-sm border-b border-slate-100 pb-3">
                <span className="text-base">📊</span>
                <span>Resumo por Categoria</span>
              </div>

              <div className="space-y-2.5 text-xs">
                {Object.keys(categoryTotals).map(catKey => {
                  const config = categoryConfig(catKey);
                  return (
                    <div key={catKey} className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="font-semibold text-slate-700">{config.label}</span>
                      <span className="font-bold text-emerald-600 text-sm">
                        R$ {categoryTotals[catKey].toFixed(2)}
                      </span>
                    </div>
                  );
                })}

                {/* Total Geral Line */}
                <div className="pt-3 flex items-center justify-between font-extrabold text-sm sm:text-base border-t-2 border-slate-200">
                  <span className="text-blue-900 uppercase tracking-wider">TOTAL GERAL</span>
                  <span className="text-blue-700 text-base sm:text-lg">
                    R$ {totalValue.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Footer Notice */}
            <div className="text-center text-[11px] text-slate-500 pt-6">
              Relatório gerado automaticamente pelo sistema RDV-MTF em {currentDateStr} às {currentTimeStr}
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
