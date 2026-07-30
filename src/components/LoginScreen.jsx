import React, { useState } from 'react';
import { Receipt, Mail, Lock, ArrowRight } from 'lucide-react';

export default function LoginScreen({ onLogin }) {
  const [activeTab, setActiveTab] = useState('login'); // 'login' or 'register'
  const [email, setEmail] = useState('rafaelspessoa@gmail.com');
  const [password, setPassword] = useState('••••••••');
  const [name, setName] = useState('Rafael Pessoa');

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin({
      name: activeTab === 'register' ? name : (email.includes('rafael') ? 'Rafael Pessoa' : email.split('@')[0]),
      email: email,
      role: 'Administrador'
    });
  };

  return (
    <div className="min-h-screen bg-slate-50/70 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 border border-slate-200/60 shadow-xl shadow-slate-200/40 space-y-6">
        
        {/* Header Logo */}
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-slate-950 flex items-center justify-center text-white shadow-md">
            <Receipt className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">RDV - MTF</h1>
            <p className="text-sm text-slate-500 font-medium">Prestação de Contas</p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="bg-slate-100/80 p-1 rounded-2xl flex text-sm font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('login')}
            className={`flex-1 py-2.5 rounded-xl transition-all duration-200 ${
              activeTab === 'login' 
                ? 'bg-white text-slate-900 shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('register')}
            className={`flex-1 py-2.5 rounded-xl transition-all duration-200 ${
              activeTab === 'register' 
                ? 'bg-white text-slate-900 shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Cadastrar
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {activeTab === 'register' && (
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">Nome Completo</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Seu nome"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-all"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1.5">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu.email@empresa.com"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1.5">Senha</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-all"
            />
          </div>

          <button
            type="submit"
            className="w-full mt-4 bg-slate-950 hover:bg-slate-800 text-white font-semibold py-3.5 px-4 rounded-2xl shadow-lg shadow-slate-900/10 transition-all flex items-center justify-center gap-2 group cursor-pointer"
          >
            <span>{activeTab === 'login' ? 'Entrar' : 'Criar Conta'}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </form>

        <p className="text-center text-xs text-slate-400">
          Sistema Corporativo de Prestação de Contas - MTF
        </p>
      </div>
    </div>
  );
}
