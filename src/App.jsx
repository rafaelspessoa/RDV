import React, { useState, useEffect } from 'react';
import { Menu, Receipt, LogOut, Database, CheckCircle2, AlertCircle } from 'lucide-react';
import Sidebar from './components/Sidebar';
import LoginScreen from './components/LoginScreen';
import DashboardView from './components/DashboardView';
import NovaDespesaView from './components/NovaDespesaView';
import GerarRelatorioView from './components/GerarRelatorioView';
import UsuariosView from './components/UsuariosView';
import ReceiptModal from './components/ReceiptModal';
import DeletePeriodModal from './components/DeletePeriodModal';
import ReportPrintView from './components/ReportPrintView';
import { 
  getStoredExpenses,
  fetchExpensesFromSupabase,
  addExpense, 
  deleteExpense, 
  deleteExpensesByPeriod,
  getStoredUsers, 
  getCurrentUser, 
  setCurrentUser
} from './services/expenseStore';
import { isSupabaseConfigured } from './services/supabaseClient';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [currentUser, setCurrentUserState] = useState(getCurrentUser());
  const [usersList, setUsersList] = useState(getStoredUsers());
  const [expenses, setExpenses] = useState([]);
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Modals & Sub-views State
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [editingExpense, setEditingExpense] = useState(null);
  const [showDeletePeriodModal, setShowDeletePeriodModal] = useState(false);
  const [isPrintReportActive, setIsPrintReportActive] = useState(false);
  const [reportParams, setReportParams] = useState(null);

  // Initialize Expenses with Supabase & LocalStorage sync
  useEffect(() => {
    async function loadData() {
      const initial = getStoredExpenses();
      setExpenses(initial);

      if (isSupabaseConfigured) {
        const remoteData = await fetchExpensesFromSupabase();
        if (remoteData && remoteData.length > 0) {
          setExpenses(remoteData);
        }
      }
    }
    loadData();
  }, []);

  // Handle Login
  const handleLogin = (user) => {
    setCurrentUserState(user);
    setCurrentUser(user);
    setIsAuthenticated(true);
    setCurrentTab('dashboard');
  };

  // Handle Logout
  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  // Save / Update Expense
  const handleSaveExpense = async (expenseData) => {
    const updated = await addExpense(expenseData);
    setExpenses(updated);
    setEditingExpense(null);
    setCurrentTab('dashboard');
  };

  // Delete single expense
  const handleDeleteExpense = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir esta despesa?')) {
      const updated = await deleteExpense(id);
      setExpenses(updated);
    }
  };

  // Delete by period
  const handleDeleteRange = async (startDate, endDate) => {
    const updated = await deleteExpensesByPeriod(startDate, endDate);
    setExpenses(updated);
    alert(`Despesas do período de ${startDate.split('-').reverse().join('/')} até ${endDate.split('-').reverse().join('/')} foram excluídas com sucesso.`);
  };

  // Start Editing
  const handleEditExpense = (expense) => {
    setEditingExpense(expense);
    setCurrentTab('nova_despesa');
  };

  // Trigger Report Generation
  const handleGenerateReport = (params) => {
    setReportParams(params);
    setIsPrintReportActive(true);
  };

  // Add user
  const handleAddUser = (newUser) => {
    const updated = [...usersList, newUser];
    setUsersList(updated);
    localStorage.setItem('rdv_mtf_users', JSON.stringify(updated));
  };

  // Switch active profile
  const handleSwitchUser = (user) => {
    setCurrentUserState(user);
    setCurrentUser(user);
  };

  // Calculate sidebar metrics
  const pendingCount = expenses.filter(e => e.status === 'Pendente').length;
  const currentMonthTotal = expenses
    .filter(e => e.date && e.date.startsWith('2026-07'))
    .reduce((acc, curr) => acc + (parseFloat(curr.valor) || 0), 0);

  if (!isAuthenticated) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  if (isPrintReportActive) {
    return (
      <ReportPrintView
        reportParams={reportParams}
        expenses={expenses}
        currentUser={currentUser}
        onBack={() => setIsPrintReportActive(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row font-['Plus_Jakarta_Sans',sans-serif]">
      
      {/* Mobile Navigation Bar Header */}
      <header className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsMobileSidebarOpen(true)}
            className="p-2 text-slate-700 hover:bg-slate-100 rounded-xl"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-xs">
              <Receipt className="w-4 h-4" />
            </div>
            <span className="font-extrabold text-slate-900 text-sm">RDV - MTF</span>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="text-xs text-slate-500 font-semibold flex items-center gap-1 hover:text-red-600"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Sair</span>
        </button>
      </header>

      {/* Responsive Sidebar */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          setEditingExpense(null);
          setCurrentTab(tab);
        }}
        currentUser={currentUser}
        onLogout={handleLogout}
        pendingCount={pendingCount}
        monthTotal={currentMonthTotal}
        isOpen={isMobileSidebarOpen}
        setIsOpen={setIsMobileSidebarOpen}
      />

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-8 max-w-7xl mx-auto w-full overflow-y-auto space-y-4">
        
        {/* Supabase Connection Status Banner */}
        <div className="flex items-center justify-between bg-white border border-slate-200/80 rounded-2xl p-3 text-xs shadow-2xs">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-blue-600" />
            <span className="font-bold text-slate-800">Banco de Dados:</span>
            {isSupabaseConfigured ? (
              <span className="text-emerald-600 font-bold flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5" /> Supabase Conectado
              </span>
            ) : (
              <span className="text-amber-700 font-medium flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                <AlertCircle className="w-3.5 h-3.5 text-amber-600" /> Modo Local (Adicione suas chaves no .env para ativar Supabase)
              </span>
            )}
          </div>

          <span className="text-[11px] text-slate-400 hidden sm:inline">
            RDV - MTF v1.2.0
          </span>
        </div>

        {currentTab === 'dashboard' && (
          <DashboardView
            expenses={expenses}
            currentUser={currentUser}
            onNavigate={(tab) => {
              setEditingExpense(null);
              setCurrentTab(tab);
            }}
            onViewReceipt={(exp) => setSelectedReceipt(exp)}
            onEditExpense={handleEditExpense}
            onDeleteExpense={handleDeleteExpense}
            onOpenDeletePeriodModal={() => setShowDeletePeriodModal(true)}
          />
        )}

        {currentTab === 'nova_despesa' && (
          <NovaDespesaView
            currentUser={currentUser}
            usersList={usersList}
            editingExpense={editingExpense}
            onSaveExpense={handleSaveExpense}
            onCancel={() => {
              setEditingExpense(null);
              setCurrentTab('dashboard');
            }}
          />
        )}

        {currentTab === 'relatorio' && (
          <GerarRelatorioView
            currentUser={currentUser}
            usersList={usersList}
            expenses={expenses}
            onGenerateReport={handleGenerateReport}
          />
        )}

        {currentTab === 'usuarios' && (
          <UsuariosView
            usersList={usersList}
            currentUser={currentUser}
            onAddUser={handleAddUser}
            onSwitchUser={handleSwitchUser}
          />
        )}
      </main>

      {/* Modals */}
      {selectedReceipt && (
        <ReceiptModal
          expense={selectedReceipt}
          onClose={() => setSelectedReceipt(null)}
        />
      )}

      {showDeletePeriodModal && (
        <DeletePeriodModal
          onClose={() => setShowDeletePeriodModal(false)}
          onDeleteRange={handleDeleteRange}
        />
      )}

    </div>
  );
}
