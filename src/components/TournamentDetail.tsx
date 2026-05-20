import React from 'react';
import { useStore } from '../store/useStore';
import { BracketView } from './BracketView';
import { LeagueTable } from './LeagueTable';
import { ChevronLeft, Trophy, Calendar, Info } from 'lucide-react';

interface TournamentDetailProps {
  tournamentId: string;
  onBack: () => void;
}

export const TournamentDetail: React.FC<TournamentDetailProps> = ({ tournamentId, onBack }) => {
  const { tournaments, matches, teams } = useStore();
  const [activeTab, setActiveTab] = React.useState<'bracket' | 'matches'>('bracket');
  const tournament = tournaments.find(t => t.id === tournamentId);

  if (!tournament) return <div>Campeonato não encontrado.</div>;

  const finishedMatches = matches.filter(m => m.tournamentId === tournamentId && m.status === 'finished');
  const totalMatches = matches.filter(m => m.tournamentId === tournamentId).length;
  const progress = Math.round((finishedMatches.length / totalMatches) * 100) || 0;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm font-bold uppercase tracking-wider"
      >
        <ChevronLeft className="w-4 h-4" />
        Voltar
      </button>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 bg-slate-900 border border-slate-800 rounded-3xl p-8 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/5 blur-[100px] rounded-full -mr-20 -mt-20"></div>
        
        <div className="space-y-4 relative z-10">
          <div className="flex items-center gap-3">
            <span className="bg-red-500/10 text-red-500 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest border border-red-500/20">
              {tournament.type === 'knockout' ? 'Mata-Mata' : 'Liga'}
            </span>
            <span className="text-slate-500 text-xs font-bold uppercase tracking-widest">
              ID: #{tournament.id.slice(0, 8)}
            </span>
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight">{tournament.name}</h1>
          
          <div className="flex flex-wrap gap-6 pt-2">
            <div className="flex items-center gap-2 text-slate-400">
              <Trophy className="w-4 h-4 text-yellow-500" />
              <span className="text-sm font-medium">{tournament.teams.length} Times Inscritos</span>
            </div>
            <div className="flex items-center gap-2 text-slate-400">
              <Calendar className="w-4 h-4 text-blue-500" />
              <span className="text-sm font-medium">Criado em {new Date(tournament.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 relative z-10">
          <div className="text-right">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Progresso do Torneio</span>
            <div className="text-2xl font-black text-white">{progress}%</div>
          </div>
          <div className="w-48 h-2 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-red-600 to-red-400 transition-all duration-1000" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Premiações Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {tournament.prizes?.map((prize, idx) => (
          <div key={prize.id} className={`bg-slate-900 border ${idx === 0 ? 'border-yellow-500/30' : 'border-slate-800'} rounded-2xl p-6 relative overflow-hidden group`}>
            {idx === 0 && <div className="absolute top-0 right-0 bg-yellow-500 text-slate-900 text-[10px] font-black px-3 py-1 rounded-bl-lg uppercase tracking-widest">Campeão</div>}
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl ${idx === 0 ? 'bg-yellow-500/10 text-yellow-500' : idx === 1 ? 'bg-slate-300/10 text-slate-300' : 'bg-orange-700/10 text-orange-700'}`}>
                <Trophy className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{prize.rank}</p>
                <p className="text-lg font-black text-white">{prize.reward}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden">
        {/* Tab Header */}
        <div className="flex border-b border-slate-800 bg-slate-950/50">
          <button 
            onClick={() => setActiveTab('bracket')}
            className={`flex-1 py-4 text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'bracket' ? 'text-red-500 bg-slate-900 border-b-2 border-red-500' : 'text-slate-500 hover:text-slate-300'}`}
          >
            {tournament.type === 'knockout' ? 'Chaveamento' : 'Classificação'}
          </button>
          <button 
            onClick={() => setActiveTab('matches')}
            className={`flex-1 py-4 text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'matches' ? 'text-red-500 bg-slate-900 border-b-2 border-red-500' : 'text-slate-500 hover:text-slate-300'}`}
          >
            Resultados / Agenda
          </button>
        </div>

        <div className="p-4 md:p-8">
          {activeTab === 'bracket' ? (
            tournament.type === 'knockout' ? <BracketView tournamentId={tournament.id} /> : <LeagueTable tournamentId={tournament.id} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {matches
                .filter(m => m.tournamentId === tournament.id)
                .sort((a, b) => a.round - b.round || a.matchOrder - b.matchOrder)
                .map(match => {
                  const hTeam = teams.find(t => t.id === match.homeTeamId);
                  const aTeam = teams.find(t => t.id === match.awayTeamId);
                  const isFinished = match.status === 'finished';

                  return (
                    <div key={match.id} className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-4 flex flex-col gap-3">
                      <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase tracking-tighter">
                        <div className="flex items-center gap-2">
                          <span>Rodada {match.round}</span>
                          <span className="text-slate-700">•</span>
                          <span className="text-slate-400">{new Date(match.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <span className={isFinished ? 'text-slate-600' : 'text-green-500'}>
                          {isFinished ? 'ENCERRADO' : match.status === 'live' ? '• AO VIVO' : 'AGENDADO'}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <img src={hTeam?.logo || 'https://api.dicebear.com/7.x/identicon/svg?seed=p'} alt="" className="w-6 h-6 rounded-full bg-slate-800" />
                          <span className={`text-xs font-bold truncate ${isFinished && match.homeScore > match.awayScore ? 'text-white' : 'text-slate-400'}`}>
                            {hTeam?.name || 'A definir'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 bg-slate-900 px-3 py-1 rounded-lg border border-slate-700/50">
                          <span className={`text-sm font-black ${isFinished && match.homeScore > match.awayScore ? 'text-yellow-500' : 'text-white'}`}>
                            {match.status === 'pending' ? '-' : match.homeScore}
                          </span>
                          <span className="text-slate-700 text-[10px]">:</span>
                          <span className={`text-sm font-black ${isFinished && match.awayScore > match.homeScore ? 'text-yellow-500' : 'text-white'}`}>
                            {match.status === 'pending' ? '-' : match.awayScore}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 flex-1 justify-end min-w-0">
                          <span className={`text-xs font-bold truncate ${isFinished && match.awayScore > match.homeScore ? 'text-white' : 'text-slate-400'}`}>
                            {aTeam?.name || 'A definir'}
                          </span>
                          <img src={aTeam?.logo || 'https://api.dicebear.com/7.x/identicon/svg?seed=p2'} alt="" className="w-6 h-6 rounded-full bg-slate-800" />
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
