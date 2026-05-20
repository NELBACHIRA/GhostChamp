import React from 'react';
import { useStore, Match, Team } from '../store/useStore';
import { Trophy } from 'lucide-react';

const MatchCard: React.FC<{ match: Match; teams: Team[] }> = ({ match, teams }) => {
  const home = teams.find(t => t.id === match.homeTeamId);
  const away = teams.find(t => t.id === match.awayTeamId);
  
  const isFinished = match.status === 'finished';
  const homeWinner = isFinished && match.homeScore > match.awayScore;
  const awayWinner = isFinished && match.awayScore > match.homeScore;

  return (
    <div className={`bg-slate-800/80 border ${isFinished ? 'border-slate-700' : 'border-slate-600'} rounded-lg overflow-hidden shadow-lg w-full max-w-[280px] transition-all`}>
      <div className="px-3 py-2 border-b border-slate-700/50 flex justify-between items-center bg-slate-900/40">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
          {match.status === 'live' ? '• AO VIVO' : match.status === 'finished' ? 'ENCERRADO' : 'AGENDADO'}
        </span>
        <span className="text-[10px] text-slate-500">
          {new Date(match.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
        </span>
      </div>
      
      <div className="p-3 flex flex-col gap-2">
        <div className={`flex items-center justify-between gap-2 ${homeWinner ? 'text-white' : isFinished ? 'text-slate-500' : 'text-slate-300'}`}>
          <div className="flex items-center gap-2 overflow-hidden">
            <img 
              src={home?.logo || 'https://api.dicebear.com/7.x/identicon/svg?seed=placeholder'} 
              alt="" 
              className={`w-6 h-6 rounded-sm ${!home ? 'opacity-20 grayscale' : ''}`} 
            />
            <span className="font-semibold text-sm truncate">{home?.name || 'A definir'}</span>
          </div>
          <span className={`font-mono font-bold ${homeWinner ? 'text-yellow-500' : ''}`}>
            {match.status !== 'pending' ? match.homeScore : '-'}
          </span>
        </div>

        <div className={`flex items-center justify-between gap-2 ${awayWinner ? 'text-white' : isFinished ? 'text-slate-500' : 'text-slate-300'}`}>
          <div className="flex items-center gap-2 overflow-hidden">
            <img 
              src={away?.logo || 'https://api.dicebear.com/7.x/identicon/svg?seed=placeholder'} 
              alt="" 
              className={`w-6 h-6 rounded-sm ${!away ? 'opacity-20 grayscale' : ''}`} 
            />
            <span className="font-semibold text-sm truncate">{away?.name || 'A definir'}</span>
          </div>
          <span className={`font-mono font-bold ${awayWinner ? 'text-yellow-500' : ''}`}>
            {match.status !== 'pending' ? match.awayScore : '-'}
          </span>
        </div>
      </div>
    </div>
  );
};

export const BracketView: React.FC<{ tournamentId: string }> = ({ tournamentId }) => {
  const { matches, teams, tournaments } = useStore();
  const tournament = tournaments.find(t => t.id === tournamentId);
  
  const tournamentMatches = matches.filter(m => m.tournamentId === tournamentId);
  const oMatches = tournamentMatches.filter(m => m.round === 1).sort((a, b) => a.matchOrder - b.matchOrder);
  const qMatches = tournamentMatches.filter(m => m.round === 2).sort((a, b) => a.matchOrder - b.matchOrder);
  const sMatches = tournamentMatches.filter(m => m.round === 3).sort((a, b) => a.matchOrder - b.matchOrder);
  const fMatch = tournamentMatches.find(m => m.round === 4);

  const hasOitavas = oMatches.length > 0;
  const isTournamentFinished = tournament?.status === 'finished';

  return (
    <div className="relative overflow-x-auto pb-8 custom-scrollbar">
      <div className="flex gap-8 md:gap-16 min-w-max p-4 items-center">
        
        {hasOitavas && (
          <div className="flex flex-col gap-4">
            <h3 className="text-center text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em] mb-2">Oitavas de Final</h3>
            {oMatches.map((m) => (
              <div key={m.id} className="relative">
                <MatchCard match={m} teams={teams} />
                <div className="absolute -right-8 md:-right-16 top-1/2 w-8 md:w-16 h-px bg-slate-700 hidden sm:block" />
              </div>
            ))}
          </div>
        )}

        <div className={`flex flex-col ${hasOitavas ? 'gap-20 py-10' : 'gap-6'}`}>
          <h3 className="text-center text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em] mb-2">Quartas de Final</h3>
          {qMatches.map((m) => (
            <div key={m.id} className="relative">
              <MatchCard match={m} teams={teams} />
              <div className="absolute -right-8 md:-right-16 top-1/2 w-8 md:w-16 h-px bg-slate-700 hidden sm:block" />
            </div>
          ))}
        </div>

        <div className={`flex flex-col ${hasOitavas ? 'gap-48 py-20' : 'gap-24 py-12'}`}>
          <h3 className="text-center text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em] mb-2">Semifinais</h3>
          {sMatches.map((m) => (
            <div key={m.id} className="relative">
              <MatchCard match={m} teams={teams} />
              <div className="absolute -right-8 md:-right-16 top-1/2 w-8 md:w-16 h-px bg-slate-700 hidden sm:block" />
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-6 items-center">
          <h3 className="text-center text-yellow-500 text-xs font-bold uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
            <Trophy className="w-3 h-3" /> Grande Final
          </h3>
          {fMatch && (
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-yellow-600 to-amber-400 rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
              <MatchCard match={fMatch} teams={teams} />
            </div>
          )}
          
          {isTournamentFinished && fMatch && fMatch.status === 'finished' && (
            <div className="mt-8 flex flex-col items-center animate-bounce">
              <div className="bg-yellow-500/10 border border-yellow-500/50 p-4 rounded-xl flex flex-col items-center gap-2">
                <Trophy className="w-8 h-8 text-yellow-500" />
                <span className="text-yellow-500 font-bold uppercase tracking-widest text-sm">Campeão</span>
                <span className="text-white font-black text-xl text-center">
                  {teams.find(t => t.id === (fMatch.homeScore > fMatch.awayScore ? fMatch.homeTeamId : fMatch.awayTeamId))?.name || 'Vencedor'}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
