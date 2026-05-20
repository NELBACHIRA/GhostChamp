import React from 'react';
import { useStore, Team } from '../store/useStore';

interface LeagueTableProps {
  tournamentId: string;
}

interface TeamStats {
  team: Team;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  gf: number;
  ga: number;
  gd: number;
  points: number;
}

export const LeagueTable: React.FC<LeagueTableProps> = ({ tournamentId }) => {
  const { matches, teams, tournaments } = useStore();
  const tournament = tournaments.find(t => t.id === tournamentId);
  const tournamentMatches = matches.filter(m => m.tournamentId === tournamentId && m.status === 'finished');

  if (!tournament) return null;

  const stats: Record<string, TeamStats> = {};
  
  tournament.teams.forEach(teamId => {
    const team = teams.find(t => t.id === teamId);
    if (team) {
      stats[teamId] = {
        team,
        played: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        gf: 0,
        ga: 0,
        gd: 0,
        points: 0
      };
    }
  });

  tournamentMatches.forEach(m => {
    const home = stats[m.homeTeamId];
    const away = stats[m.awayTeamId];

    if (home && away) {
      home.played++;
      away.played++;
      home.gf += m.homeScore;
      home.ga += m.awayScore;
      away.gf += m.awayScore;
      away.ga += m.homeScore;

      if (m.homeScore > m.awayScore) {
        home.wins++;
        home.points += 3;
        away.losses++;
      } else if (m.homeScore < m.awayScore) {
        away.wins++;
        away.points += 3;
        home.losses++;
      } else {
        home.draws++;
        away.draws++;
        home.points += 1;
        away.points += 1;
      }
      
      home.gd = home.gf - home.ga;
      away.gd = away.gf - away.ga;
    }
  });

  // Aplicar punições
  Object.keys(stats).forEach(teamId => {
    const penalty = tournament.penalties?.[teamId] || 0;
    if (penalty > 0) {
      stats[teamId].points -= penalty;
    }
  });

  const sortedStats = Object.values(stats).sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.gd !== a.gd) return b.gd - a.gd;
    return b.gf - a.gf;
  });

  return (
    <div className="overflow-x-auto bg-slate-900/50 rounded-xl border border-slate-800">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="bg-slate-800/50 text-slate-400 uppercase text-xs font-semibold">
            <th className="px-4 py-3 text-center w-12">#</th>
            <th className="px-4 py-3">Time</th>
            <th className="px-4 py-3 text-center">P</th>
            <th className="px-4 py-3 text-center">J</th>
            <th className="px-4 py-3 text-center">V</th>
            <th className="px-4 py-3 text-center">E</th>
            <th className="px-4 py-3 text-center">D</th>
            <th className="px-4 py-3 text-center hidden sm:table-cell">GP</th>
            <th className="px-4 py-3 text-center hidden sm:table-cell">GC</th>
            <th className="px-4 py-3 text-center">SG</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {sortedStats.map((stat, idx) => (
            <tr key={stat.team.id} className="hover:bg-slate-800/30 transition-colors">
              <td className="px-4 py-4 text-center font-bold text-slate-500">{idx + 1}</td>
              <td className="px-4 py-4">
                <div className="flex items-center gap-3">
                  <img src={stat.team.logo} alt="" className="w-8 h-8 rounded-full bg-slate-800" />
                  <span className="font-semibold text-slate-200">{stat.team.name}</span>
                </div>
              </td>
              <td className="px-4 py-4 text-center font-bold text-yellow-500">{stat.points}</td>
              <td className="px-4 py-4 text-center text-slate-400">{stat.played}</td>
              <td className="px-4 py-4 text-center text-slate-300">{stat.wins}</td>
              <td className="px-4 py-4 text-center text-slate-300">{stat.draws}</td>
              <td className="px-4 py-4 text-center text-slate-300">{stat.losses}</td>
              <td className="px-4 py-4 text-center text-slate-400 hidden sm:table-cell">{stat.gf}</td>
              <td className="px-4 py-4 text-center text-slate-400 hidden sm:table-cell">{stat.ga}</td>
              <td className="px-4 py-4 text-center font-medium text-slate-200">{stat.gd}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
