import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Shield, Lock, ArrowRight } from 'lucide-react';

export const Login: React.FC = () => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const { login } = useStore();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(password)) {
      setError(false);
    } else {
      setError(true);
      setPassword('');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl animate-in zoom-in-95 duration-300">
        <div className="flex flex-col items-center gap-4 mb-8">
          <div className="bg-red-500/10 p-4 rounded-2xl border border-red-500/20">
            <Shield className="w-12 h-12 text-red-500" />
          </div>
          <div className="text-center">
            <h2 className="text-2xl font-black text-white tracking-tight">ACESSO RESTRITO</h2>
            <p className="text-slate-500 text-sm">Entre com a senha de administrador para gerenciar o sistema.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
              <Lock className="w-5 h-5" />
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full bg-slate-800 border ${error ? 'border-red-500' : 'border-slate-700'} rounded-xl py-3 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500/50 transition-all`}
              placeholder="Digite a senha admin"
            />
          </div>
          
          {error && (
            <p className="text-red-500 text-xs font-bold animate-shake">Senha incorreta. Tente novamente.</p>
          )}

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 group"
          >
            Acessar Painel
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>
        
        <p className="mt-8 text-center text-xs text-slate-600">
          Protegido pelo sistema PokeChamp v1.0
        </p>
      </div>
    </div>
  );
};
