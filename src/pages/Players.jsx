import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getPlayers } from '../services/firebaseService';
import './Players.css';

export default function Players() {
  const [searchQuery, setSearchQuery] = useState('');
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadPlayers();
  }, []);

  const loadPlayers = async () => {
    try {
      const data = await getPlayers();
      setPlayers(data);
    } catch (error) {
      console.error('Oyuncular yüklenemedi:', error);
    } finally {
      setLoading(false);
    }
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
          <button onClick={() => navigate('/leaderboard')}>📈 Leaderboard</button>
          <button className="active">👥 Oyuncular</button>
          <button onClick={() => navigate('/logs')}>📋 Loglar</button>
        </div>

        <div className="main-content">
          <div className="page-header-simple">
            <h2 className="cyber-text">👥 Oyuncular</h2>
            <p>Tüm oyuncuları görüntüleyin</p>
          </div>

          <div className="cyber-card filter-card">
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

          <div className="players-grid">
            {loading ? (
              <div style={{padding: '40px', textAlign: 'center', color: 'var(--cyber-text-muted)', gridColumn: '1 / -1'}}>
                Yüklüyor...
              </div>
            ) : players.length === 0 ? (
              <div style={{padding: '40px', textAlign: 'center', color: 'var(--cyber-text-muted)', gridColumn: '1 / -1'}}>
                Henüz oyuncu yok
              </div>
            ) : (
              players
                .filter(p => p.username?.toLowerCase().includes(searchQuery.toLowerCase()))
                .map((player) => (
                <div key={player.id} className="cyber-card player-card">
                  <div className="player-card-header">
                    <div className="player-avatar-large">{player.username?.[0] || '?'}</div>
                    <div>
                      <h3 className="player-username">{player.username || 'Unknown'}</h3>
                      <div className="player-leagues">
                        {player.leagues?.map(league => (
                          <span key={league} className="league-tag">{league}</span>
                        )) || <span className="league-tag">No leagues</span>}
                      </div>
                    </div>
                  </div>
                  <div className="player-stats">
                    <div className="player-stat-item">
                      <span className="stat-label">Toplam Maç</span>
                      <span className="stat-value">{player.totalMatches || 0}</span>
                    </div>
                    {player.winRate && (
                      <div className="player-stat-item">
                        <span className="stat-label">Win Rate</span>
                        <span className="stat-value">{player.winRate}%</span>
                      </div>
                    )}
                    {player.avgRank && (
                      <div className="player-stat-item">
                        <span className="stat-label">Ort. Sıra</span>
                        <span className="stat-value">{player.avgRank}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}}
          </div>
        </div>
      </div>
    </div>
  );
}
