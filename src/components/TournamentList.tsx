import React from 'react';
import { useStore } from '../store/useStore';
import { Trophy, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

interface TournamentListProps {
  onSelect: (id: string) => void;
}

export const TournamentList: React.FC<TournamentListProps> = ({ onSelect }) => {
  const { tournaments } = useStore();

  if (tournaments.length === 0) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center py-20 text-center"
      >
        <div className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800 mb-6">
          <Trophy className="w-16 h-16 text-slate-700" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Nenhum campeonato ativo</h2>
        <p className="text-slate-500 max-w-xs">
          Fique atento! Novos campeonatos de Pokémon serão criados em breve pela administração.
        </p>
      </motion.div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {tournaments.map((tournament, idx) => (
        <motion.div 
          key={tournament.id}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: idx * 0.05 }}
          onClick={() => onSelect(tournament.id)}
          className="group relative bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-red-500/50 transition-all cursor-pointer shadow-lg hover:shadow-red-500/5"
        >
          <div className="absolute top-0 right-0 p-4">
            <div className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
              tournament.status === 'active' ? 'bg-green-500/10 text-green-500' : 'bg-slate-800 text-slate-500'
            }`}>
              {tournament.status === 'active' ? 'Em andamento' : 'Finalizado'}
            </div>
          </div>

          <div className="p-6 pt-10">
            <div className="flex items-center gap-2 mb-4">
              <span className="bg-red-500/10 text-red-500 p-1.5 rounded-lg">
                <Trophy className="w-5 h-5" />
              </span>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                {tournament.type === 'knockout' ? 'Mata-Mata' : 'Liga de Pontos'}
              </span>
            </div>

            <h3 className="text-xl font-black text-white mb-6 group-hover:text-red-500 transition-colors">
              {tournament.name}
            </h3>

            <div className="flex items-center justify-between mt-auto">
              <div className="flex -space-x-2">
                {tournament.teams.slice(0, 4).map((teamId) => (
                   <div key={teamId} className="w-8 h-8 rounded-full border-2 border-slate-900 bg-slate-800 flex items-center justify-center overflow-hidden">
                      <img src={`https://api.dicebear.com/7.x/identicon/svg?seed=${teamId}`} alt="" />
                   </div>
                ))}
                {tournament.teams.length > 4 && (
                  <div className="w-8 h-8 rounded-full border-2 border-slate-900 bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-400">
                    +{tournament.teams.length - 4}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 text-red-500 font-bold text-sm">
                Ver Chaves
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};
