import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { TournamentList } from './components/TournamentList';
import { TournamentDetail } from './components/TournamentDetail';
import { AdminPanel } from './components/AdminPanel';
import { Login } from './components/Login';
import { useStore } from './store/useStore';
import { Sword } from 'lucide-react';

type View = 'home' | 'tournament' | 'admin';

function App() {
  const [currentView, setCurrentView] = useState<View>('home');
  const [selectedTournamentId, setSelectedTournamentId] = useState<string | null>(null);
  const { isAdmin, fetchFromSupabase } = useStore();

  React.useEffect(() => {
    fetchFromSupabase();
  }, []);

  const handleNavigate = (view: View) => {
    setCurrentView(view);
    if (view !== 'tournament') setSelectedTournamentId(null);
  };

  const handleSelectTournament = (id: string) => {
    setSelectedTournamentId(id);
    setCurrentView('tournament');
  };

  return (
    <div className="min-h-screen bg-[#0b0f1a] text-slate-200 font-['Inter'] selection:bg-red-500/30">
      <Navbar 
        currentView={currentView} 
        onNavigate={(v) => handleNavigate(v as View)} 
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'home' && (
          <div className="space-y-12">
            {/* Hero Section */}
            <div className="text-center space-y-4 py-12 relative overflow-hidden rounded-3xl bg-slate-900 border border-slate-800">
               <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-red-600/10 via-transparent to-transparent"></div>
               <div className="relative z-10 flex flex-col items-center gap-4">
                  <div className="inline-flex items-center gap-2 bg-red-600/10 text-red-500 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-[0.2em] border border-red-500/20">
                    <Sword className="w-4 h-4" /> Competitive PokéArena
                  </div>
                  <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter font-['Orbitron']">
                    ARENA <span className="text-red-600">POKÉMON</span>
                  </h1>
                  <p className="text-slate-400 max-w-xl mx-auto text-lg">
                    Acompanhe os melhores treinadores, gerencie chaves e acompanhe tabelas em tempo real.
                  </p>
               </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-3 uppercase">
                  <span className="w-8 h-1 bg-red-600 rounded-full"></span>
                  Campeonatos Atuais
                </h2>
              </div>
              <TournamentList onSelect={handleSelectTournament} />
            </div>
          </div>
        )}

        {currentView === 'tournament' && selectedTournamentId && (
          <TournamentDetail 
            tournamentId={selectedTournamentId} 
            onBack={() => handleNavigate('home')} 
          />
        )}

        {currentView === 'admin' && (
          isAdmin ? <AdminPanel /> : <Login />
        )}
      </main>

      <footer className="border-t border-slate-800 mt-20 py-12 bg-slate-950/50">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-4">
           <div className="flex items-center justify-center gap-2 text-slate-500">
              <Sword className="w-5 h-5" />
              <span className="font-bold tracking-[0.3em] font-['Orbitron'] text-xs uppercase">PokeChamp v1.0</span>
           </div>
           <p className="text-slate-600 text-xs">
             Desenvolvido para servidores competitivos de Pokémon. 
             <br />© 2026 Todos os direitos reservados.
           </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
