import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getLolLeaderboard, getTftLeaderboard } from '../services/firebaseService';
import './Leaderboard.css';

export default function Leaderboard() {
  const [gameFilter, setGameFilter] = useState('lol');
  const [searchQuery, setSearchQuery] = useState('');
  const [lolLeaderboard, setLolLeaderboard] = useState([]);
  const [tftLeaderboard, setTftLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadLeaderboards();
  }, []);

  const loadLeaderboards = async () => {
    try {
      const [lolData, tftData] = await Promise.all([
        getLolLeaderboard(),
        getTftLeaderboard()
      ]);
      setLolLeaderboard(lolData);
      setTftLeaderboard(tftData);
    } catch (error) {
      console.error('Leaderboard yükleme hatası:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return rank;
  };

  const getWinRateColor = (winRate) => {
    if (winRate >= 70) return 'var(--cyber-success)';
    if (winRate >= 50) return 'var(--cyber-warning)';
    return 'var(--cyber-danger)';
  };

  return (
    <div className="dashboard cyber-gradient-bg cyber-grid-bg">
      <nav className="navbar">
        <h1 className="cyber-text">🎮 Discord Bot Admin</h1>
        <button onClick={() => { logout(); navigate('/'); }} className="btn-danger">Çıkış</button>
      </nav>

      <div className="dashboard-content">
        <div className="sidebar">
          <button onClick={() => navigate('/dashboard')}>📊 Ana Sayfa</button>
          <button onClick={() => navigate('/leagues')}>🏆 Ligler</button>
          <button onClick={() => navigate('/matches')}>🎮 Maçlar</button>
          <button className="active">📈 Leaderboard</button>
          <button onClick={() => navigate('/players')}>👥 Oyuncular</button>
          <button onClick={() => navigate('/logs')}>📋 Loglar</button>
        </div>

        <div className="main-content">
          <div className="page-header-simple">
            <h2 className="cyber-text">📈 Leaderboard</h2>
            <p>En iyi oyuncuları görüntüleyin</p>
          </div>

          <div className="cyber-card filter-card">
            <div className="filter-row">
              <div className="game-filters">
                <button
                  onClick={() => setGameFilter('lol')}
                  className={`filter-btn ${gameFilter === 'lol' ? 'active' : ''}`}
                >
                  🎮 LoL
                </button>
                <button
                  onClick={() => setGameFilter('tft')}
                  className={`filter-btn tft ${gameFilter === 'tft' ? 'active' : ''}`}
                >
                  ♟️ TFT
                </button>
              </div>
              <div className="search-box">
                <span className="search-icon">🔍</span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="cyber-input"
                  placeholder="Oyuncu ara..."
                />
              </div>
            </div>
          </div>

          <div className="cyber-card table-card">
            {loading ? (
              <div style={{padding: '40px', textAlign: 'center', color: 'var(--cyber-text-muted)'}}>
                Yüklüyor...
              </div>
            ) : gameFilter === 'lol' ? (
              <table className="leaderboard-table">
                <thead>
                  <tr>
                    <th>Sıra</th>
                    <th>Oyuncu</th>
                    <th>Galibiyet</th>
                    <th>Mağlubiyet</th>
                    <th>Win Rate</th>
                    <th>Toplam Maç</th>
                  </tr>
                </thead>
                <tbody>
                  {lolLeaderboard
                    .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
                    .map((player) => (
                      <tr key={player.name} className="table-row-hover">
                        <td>
                          <div className="rank-cell">{getRankIcon(player.rank)}</div>
                        </td>
                        <td>
                          <div className="player-cell">
                            <div className="player-avatar">{player.name[0]}</div>
                            <span className="player-name">{player.name}</span>
                          </div>
                        </td>
                        <td><span className="wins-text">{player.wins}</span></td>
                        <td><span className="losses-text">{player.losses}</span></td>
                        <td>
                          <div className="winrate-cell">
                            <div className="winrate-bar-bg">
                              <div className="progress-bar" style={{width: `${player.winRate}%`}}></div>
                            </div>
                            <span style={{color: getWinRateColor(player.winRate)}}>{player.winRate}%</span>
                          </div>
                        </td>
                        <td><span className="matches-text">{player.totalMatches}</span></td>
                      </tr>
                    ))}
                </tbody>
              </table>
            ) : (
              <table className="leaderboard-table">
                <thead>
                  <tr>
                    <th>Sıra</th>
                    <th>Oyuncu</th>
                    <th>Ort. Sıra</th>
                    <th>Toplam Maç</th>
                    <th>En İyi Sıra</th>
                  </tr>
                </thead>
                <tbody>
                  {tftLeaderboard
                    .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
                    .map((player) => (
                      <tr key={player.name} className="table-row-hover">
                        <td>
                          <div className="rank-cell">{getRankIcon(player.rank)}</div>
                        </td>
                        <td>
                          <div className="player-cell">
                            <div className="player-avatar tft">{player.name[0]}</div>
                            <span className="player-name">{player.name}</span>
                          </div>
                        </td>
                        <td><span className="avg-rank">{player.avgRank.toFixed(1)}</span></td>
                        <td><span className="matches-text">{player.totalMatches}</span></td>
                        <td><span className="badge-completed">#{player.bestRank}</span></td>
                      </tr>
                    ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
