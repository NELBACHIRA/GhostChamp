import React, { useState } from 'react';
import { useStore, TournamentType, Prize } from '../store/useStore';
import { Plus, Trash2, Edit3, Save, X, Trophy, Users, Calendar, Gift, Shield } from 'lucide-react';
import { format } from 'date-fns';

export const AdminPanel: React.FC = () => {
  const { 
    tournaments, teams, matches, createTournament, 
    updateMatch, updateTournament, deleteTournament, addTeam, removeTeam 
  } = useStore();

  const [editingPrizes, setEditingPrizes] = useState<string | null>(null);
  const [tempPrizes, setTempPrizes] = useState<Prize[]>([]);

  const handleUpdatePrizes = (tournamentId: string) => {
    updateTournament(tournamentId, { prizes: tempPrizes });
    setEditingPrizes(null);
  };

  const handleApplyPenalty = (tournamentId: string, teamId: string, points: number) => {
    const t = tournaments.find(t => t.id === tournamentId);
    if (!t) return;
    const newPenalties = { ...(t.penalties || {}), [teamId]: points };
    updateTournament(tournamentId, { penalties: newPenalties });
  };

  const handleFinishTournament = (tournamentId: string) => {
    if (confirm('Deseja realmente ENCERRAR o campeonato? O campeão será revelado para todos.')) {
      updateTournament(tournamentId, { status: 'finished' });
    }
  };

  const [newTournament, setNewTournament] = useState({
    name: '',
    type: 'knockout' as TournamentType,
    teamIds: [] as string[],
    isDoubleLeg: false
  });

  const [newTeam, setNewTeam] = useState({ name: '', logo: '' });
  const [editingMatch, setEditingMatch] = useState<string | null>(null);
  const [matchScores, setMatchScores] = useState({ home: 0, away: 0 });

  const handleCreateTournament = () => {
    if (!newTournament.name || newTournament.teamIds.length < 2) {
      alert('Preencha o nome e selecione pelo menos 2 times.');
      return;
    }
    createTournament(newTournament.name, newTournament.type, newTournament.teamIds, newTournament.isDoubleLeg);
    setNewTournament({ name: '', type: 'knockout', teamIds: [], isDoubleLeg: false });
  };

  const handleAddTeam = () => {
    if (!newTeam.name) return;
    const logo = newTeam.logo || `https://api.dicebear.com/7.x/identicon/svg?seed=${newTeam.name}`;
    addTeam(newTeam.name, logo);
    setNewTeam({ name: '', logo: '' });
  };

  const handleSaveMatch = (matchId: string) => {
    updateMatch(matchId, {
      homeScore: matchScores.home,
      awayScore: matchScores.away,
      status: 'finished'
    });
    setEditingMatch(null);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-black text-white tracking-tight">PAINEL DE CONTROLE</h1>
        <p className="text-slate-400">Gerencie times, campeonatos e resultados em tempo real.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Create Tournament */}
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-3 text-white font-bold text-lg">
            <Trophy className="w-5 h-5 text-yellow-500" />
            Novo Campeonato
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Nome do Torneio</label>
              <input 
                type="text"
                value={newTournament.name}
                onChange={e => setNewTournament({...newTournament, name: e.target.value})}
                placeholder="Ex: Copa Elite Pokémon"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-red-500/50"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Tipo</label>
                <select 
                  value={newTournament.type}
                  onChange={e => setNewTournament({...newTournament, type: e.target.value as TournamentType})}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none"
                >
                  <option value="knockout">Mata-Mata</option>
                  <option value="league">Pontos Corridos</option>
                </select>
              </div>
              <div className="flex items-end pb-2">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input 
                    type="checkbox"
                    checked={newTournament.isDoubleLeg}
                    onChange={e => setNewTournament({...newTournament, isDoubleLeg: e.target.checked})}
                    className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-red-500 focus:ring-red-500"
                  />
                  <span className="text-sm text-slate-300 group-hover:text-white transition-colors">Ida e Volta</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Selecionar Times ({newTournament.teamIds.length})</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                {teams.map(team => (
                  <button
                    key={team.id}
                    onClick={() => {
                      const exists = newTournament.teamIds.includes(team.id);
                      setNewTournament({
                        ...newTournament,
                        teamIds: exists 
                          ? newTournament.teamIds.filter(id => id !== team.id)
                          : [...newTournament.teamIds, team.id]
                      });
                    }}
                    className={`flex items-center gap-2 p-2 rounded-lg border transition-all text-left ${
                      newTournament.teamIds.includes(team.id)
                        ? 'bg-red-500/20 border-red-500 text-white'
                        : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:border-slate-500'
                    }`}
                  >
                    <img src={team.logo} alt="" className="w-5 h-5 rounded-full" />
                    <span className="text-xs font-medium truncate">{team.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleCreateTournament}
              className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Criar Campeonato
            </button>
          </div>
        </section>

        {/* Team Management */}
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-3 text-white font-bold text-lg">
            <Users className="w-5 h-5 text-blue-500" />
            Gerenciar Times
          </div>

          <div className="flex gap-2">
            <input 
              type="text"
              placeholder="Nome do Time"
              value={newTeam.name}
              onChange={e => setNewTeam({...newTeam, name: e.target.value})}
              className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none"
            />
            <button
              onClick={handleAddTeam}
              className="bg-slate-800 hover:bg-slate-700 text-white p-2 rounded-lg border border-slate-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-2 custom-scrollbar">
            {teams.map(team => (
              <div key={team.id} className="flex items-center justify-between p-3 bg-slate-800/40 border border-slate-700/50 rounded-xl">
                <div className="flex items-center gap-3">
                  <img src={team.logo} alt="" className="w-8 h-8 rounded-full" />
                  <span className="font-semibold text-slate-200">{team.name}</span>
                </div>
                <button 
                  onClick={() => removeTeam(team.id)}
                  className="p-2 text-slate-500 hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

      </div>

      {/* Active Tournaments & Match Editing */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-3">
          <Calendar className="w-6 h-6 text-red-500" />
          Campeonatos Ativos
        </h2>

        <div className="space-y-6">
          {tournaments.map(tournament => (
            <div key={tournament.id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              <div className="px-6 py-4 bg-slate-800/50 flex justify-between items-center border-b border-slate-800">
                <div>
                  <h3 className="text-lg font-bold text-white">{tournament.name}</h3>
                  <p className="text-xs text-slate-400 uppercase font-bold tracking-widest">
                    {tournament.type === 'knockout' ? 'Mata-Mata' : 'Pontos Corridos'} • {tournament.teams.length} TIMES
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {tournament.status === 'active' && (
                    <button 
                      onClick={() => handleFinishTournament(tournament.id)}
                      className="text-[10px] font-black bg-red-600/20 text-red-500 px-3 py-1.5 rounded border border-red-500/30 hover:bg-red-600 hover:text-white transition-all mr-2 uppercase tracking-tighter"
                    >
                      Finalizar Torneio
                    </button>
                  )}
                  <button 
                    onClick={() => {
                      setEditingPrizes(tournament.id);
                      setTempPrizes(tournament.prizes || []);
                    }}
                    className="p-2 text-slate-500 hover:text-yellow-500 transition-colors flex items-center gap-1"
                    title="Editar Premiações"
                  >
                    <Gift className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => deleteTournament(tournament.id)}
                    className="p-2 text-slate-500 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Prize Editor Overlay */}
              {editingPrizes === tournament.id && (
                <div className="p-6 bg-slate-900 border-b border-slate-800 animate-in slide-in-from-top-2">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-sm font-bold text-yellow-500 uppercase tracking-widest flex items-center gap-2">
                      <Gift className="w-4 h-4" /> Editar Premiações
                    </h4>
                    <div className="flex gap-2">
                      <button onClick={() => handleUpdatePrizes(tournament.id)} className="text-xs font-bold bg-green-600 text-white px-3 py-1 rounded hover:bg-green-500 transition-colors">Salvar</button>
                      <button onClick={() => setEditingPrizes(null)} className="text-xs font-bold bg-slate-700 text-white px-3 py-1 rounded hover:bg-slate-600 transition-colors">Fechar</button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {tempPrizes.map((prize, idx) => (
                      <div key={prize.id} className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">{prize.rank}</label>
                        <input 
                          type="text" 
                          value={prize.reward}
                          onChange={(e) => {
                            const newPrizes = [...tempPrizes];
                            newPrizes[idx].reward = e.target.value;
                            setTempPrizes(newPrizes);
                          }}
                          className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-sm text-white focus:outline-none focus:border-yellow-500"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="p-6 space-y-6">
                {/* Penalty Section (for League) */}
                {tournament.type === 'league' && (
                  <div className="bg-slate-900/50 border border-slate-700/50 rounded-xl p-4">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <Shield className="w-4 h-4 text-red-500" /> Punições de Pontos
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {tournament.teams.map(tid => {
                        const team = teams.find(t => t.id === tid);
                        return (
                          <div key={tid} className="flex items-center justify-between gap-2 bg-slate-800/30 p-2 rounded-lg border border-slate-700/30">
                            <span className="text-[10px] font-bold text-white truncate">{team?.name}</span>
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] text-slate-500 font-bold">-</span>
                              <input 
                                type="number" 
                                className="w-10 bg-slate-900 border border-slate-700 rounded text-center text-[10px] text-red-400 font-bold p-1 focus:outline-none"
                                value={tournament.penalties?.[tid] || 0}
                                onChange={(e) => handleApplyPenalty(tournament.id, tid, parseInt(e.target.value) || 0)}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {matches
                    .filter(m => m.tournamentId === tournament.id)
                    .map(match => {
                      const hTeam = teams.find(t => t.id === match.homeTeamId);
                      const aTeam = teams.find(t => t.id === match.awayTeamId);
                      const isEditing = editingMatch === match.id;

                      return (
                        <div key={match.id} className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 space-y-3">
                          <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase">
                            <span>Rodada {match.round}</span>
                            {isEditing ? (
                              <input 
                                type="datetime-local" 
                                className="bg-slate-900 border border-slate-700 rounded px-1 text-[9px] text-white focus:outline-none"
                                value={format(new Date(match.date), "yyyy-MM-dd'T'HH:mm")}
                                onChange={e => updateMatch(match.id, { date: new Date(e.target.value).toISOString() })}
                              />
                            ) : (
                              <span>{format(new Date(match.date), 'dd/MM HH:mm')}</span>
                            )}
                          </div>

                          <div className="flex items-center justify-between gap-4">
                            <div className="flex flex-col items-center gap-1 flex-1 min-w-0">
                              <img src={hTeam?.logo || 'https://api.dicebear.com/7.x/identicon/svg?seed=p'} alt="" className="w-8 h-8 rounded-full" />
                              <span className="text-xs font-bold text-white truncate w-full text-center">{hTeam?.name || 'A definir'}</span>
                            </div>

                            {isEditing ? (
                              <div className="flex items-center gap-1">
                                <input 
                                  type="number" 
                                  className="w-10 bg-slate-900 border border-slate-600 rounded text-center text-white p-1"
                                  value={matchScores.home}
                                  onChange={e => setMatchScores({...matchScores, home: parseInt(e.target.value) || 0})}
                                />
                                <span className="text-slate-600">:</span>
                                <input 
                                  type="number" 
                                  className="w-10 bg-slate-900 border border-slate-600 rounded text-center text-white p-1"
                                  value={matchScores.away}
                                  onChange={e => setMatchScores({...matchScores, away: parseInt(e.target.value) || 0})}
                                />
                              </div>
                            ) : (
                              <div className="text-xl font-black text-white px-3">
                                {match.status === 'pending' ? 'vs' : `${match.homeScore} : ${match.awayScore}`}
                              </div>
                            )}

                            <div className="flex flex-col items-center gap-1 flex-1 min-w-0">
                              <img src={aTeam?.logo || 'https://api.dicebear.com/7.x/identicon/svg?seed=p2'} alt="" className="w-8 h-8 rounded-full" />
                              <span className="text-xs font-bold text-white truncate w-full text-center">{aTeam?.name || 'A definir'}</span>
                            </div>
                          </div>

                          <div className="pt-2 flex justify-center">
                            {isEditing ? (
                              <div className="flex gap-2">
                                <button 
                                  onClick={() => handleSaveMatch(match.id)}
                                  className="flex items-center gap-1 px-3 py-1 bg-green-600 text-white text-xs font-bold rounded hover:bg-green-500"
                                >
                                  <Save className="w-3 h-3" /> Salvar
                                </button>
                                <button 
                                  onClick={() => setEditingMatch(null)}
                                  className="flex items-center gap-1 px-3 py-1 bg-slate-700 text-white text-xs font-bold rounded hover:bg-slate-600"
                                >
                                  <X className="w-3 h-3" /> Cancelar
                                </button>
                              </div>
                            ) : (
                              <button 
                                onClick={() => {
                                  setEditingMatch(match.id);
                                  setMatchScores({ home: match.homeScore, away: match.awayScore });
                                }}
                                className="flex items-center gap-1 px-3 py-1 bg-slate-700 text-slate-300 text-xs font-bold rounded hover:bg-slate-600 hover:text-white transition-all"
                              >
                                <Edit3 className="w-3 h-3" /> Editar Resultado
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
