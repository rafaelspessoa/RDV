import React, { useState } from 'react';
import { X, Download, ZoomIn, ZoomOut, FileText, Building2, MapPin, Calendar, DollarSign } from 'lucide-react';
import { categoryConfig } from '../services/expenseStore';

export default function ReceiptModal({ expense, onClose }) {
  const [zoom, setZoom] = useState(1);

  if (!expense) return null;

  const cat = categoryConfig(expense.categoria);
  const formattedDate = expense.date ? expense.date.split('-').reverse().join('/') : '-';

  const handleDownload = () => {
    if (!expense.comprovante) return;
    const a = document.createElement('a');
    a.href = expense.comprovante;
    a.download = `comprovante_${expense.cidade}_${expense.date || 'despesa'}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-3xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-modal-in">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-slate-900 text-base leading-tight">
                Comprovante Anexado
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                {expense.estabelecimento || 'Despesa Corporativa'} - {expense.cidade}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              className="p-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors cursor-pointer"
              title="Baixar Comprovante"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              title="Fechar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body: Details + Image */}
        <div className="p-5 overflow-y-auto space-y-4">
          
          {/* Metadata Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
            <div>
              <span className="text-slate-400 font-semibold block text-[10px] uppercase">Cidade</span>
              <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {expense.cidade}
              </span>
            </div>

            <div>
              <span className="text-slate-400 font-semibold block text-[10px] uppercase">Data</span>
              <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                {formattedDate}
              </span>
            </div>

            <div>
              <span className="text-slate-400 font-semibold block text-[10px] uppercase">Valor</span>
              <span className="font-bold text-slate-900 text-sm flex items-center gap-0.5 mt-0.5">
                R$ {parseFloat(expense.valor || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </span>
            </div>

            <div>
              <span className="text-slate-400 font-semibold block text-[10px] uppercase">Categoria</span>
              <span className={`inline-block px-2 py-0.5 mt-1 rounded-full font-bold text-[10px] border ${cat.color}`}>
                {cat.label}
              </span>
            </div>
          </div>

          {/* Description if present */}
          {expense.descricao && (
            <div className="text-xs bg-blue-50/50 p-3 rounded-xl border border-blue-100/60 text-slate-700">
              <span className="font-bold text-blue-900">Observação:</span> {expense.descricao}
            </div>
          )}

          {/* Image Display */}
          <div className="relative border border-slate-200 rounded-2xl overflow-hidden bg-slate-900/5 min-h-[300px] flex items-center justify-center p-4">
            
            {/* Zoom Controls Overlay */}
            <div className="absolute top-3 right-3 flex items-center gap-1 bg-white/90 backdrop-blur-xs p-1 rounded-xl shadow-md border border-slate-200 z-10">
              <button
                onClick={() => setZoom(z => Math.max(0.5, z - 0.25))}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 cursor-pointer"
                title="Reduzir Zoom"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold text-slate-700 px-2">
                {Math.round(zoom * 100)}%
              </span>
              <button
                onClick={() => setZoom(z => Math.min(2.5, z + 0.25))}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 cursor-pointer"
                title="Aumentar Zoom"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            {expense.comprovante ? (
              <div className="overflow-auto max-h-[450px] w-full flex items-center justify-center">
                <img
                  src={expense.comprovante}
                  alt="Comprovante da Despesa"
                  style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
                  className="max-w-full h-auto rounded-lg shadow-sm transition-transform duration-200"
                />
              </div>
            ) : (
              <div className="text-center p-8 text-slate-400 space-y-2">
                <FileText className="w-12 h-12 mx-auto stroke-1 text-slate-300" />
                <p className="text-xs font-semibold">Nenhum comprovante anexado para esta despesa.</p>
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 text-white font-bold text-xs rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Fechar
          </button>
        </div>

      </div>
    </div>
  );
}
