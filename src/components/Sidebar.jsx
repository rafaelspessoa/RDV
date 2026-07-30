import React from 'react';
import { 
  LayoutDashboard, 
  FileText, 
  PlusCircle, 
  Users, 
  LogOut, 
  UserCircle2, 
  Receipt,
  X
} from 'lucide-react';

export default function Sidebar({ 
  currentTab, 
  setCurrentTab, 
  currentUser, 
  onLogout, 
  pendingCount = 0, 
  monthTotal = 0,
  isOpen,
  setIsOpen
}) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'relatorio', label: 'Gerar Relatório', icon: FileText },
    { id: 'nova_despesa', label: 'Nova Despesa', icon: PlusCircle, highlight: true },
    { id: 'usuarios', label: 'Usuários', icon: Users },
  ];

  const handleNavClick = (id) => {
    setCurrentTab(id);
    if (setIsOpen) setIsOpen(false);
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside className={`
        fixed lg:static top-0 left-0 bottom-0 z-50
        w-64 bg-white border-r border-slate-200/80 flex flex-col justify-between
        transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div>
          {/* Logo & Header */}
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                <Receipt className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-bold text-slate-900 leading-tight text-base tracking-tight">RDV - MTF</h1>
                <p className="text-xs text-slate-500 font-medium">Prestação de Contas</p>
              </div>
            </div>
            {/* Mobile close button */}
            <button 
              onClick={() => setIsOpen(false)}
              className="lg:hidden text-slate-400 hover:text-slate-600 p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Items */}
          <div className="p-4 space-y-6">
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 mb-2">
                Menu Principal
              </p>
              <nav className="space-y-1">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleNavClick(item.id)}
                      className={`
                        w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200
                        ${isActive 
                          ? 'bg-blue-50 text-blue-600 font-semibold shadow-xs' 
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}
                      `}
                    >
                      <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Status Card */}
            <div className="bg-slate-50/80 rounded-xl p-3.5 border border-slate-100 space-y-2.5">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Status
              </p>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600">Pendentes</span>
                <span className="font-semibold text-amber-500 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100">
                  {pendingCount}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600">Este Mês</span>
                <span className="font-bold text-blue-600">
                  R$ {monthTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* User Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 shrink-0">
                <UserCircle2 className="w-6 h-6" />
              </div>
              <div className="truncate">
                <p className="text-xs font-bold text-slate-800 truncate">{currentUser?.name || 'Rafael Pessoa'}</p>
                <p className="text-[11px] text-slate-500 truncate">{currentUser?.email || 'rafaelspessoa@gmail.com'}</p>
              </div>
            </div>
            <button 
              onClick={onLogout}
              title="Sair"
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
