import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { createLeague, getLeagues, deleteLeague } from '../services/firebaseService';
import './Leagues.css';

export default function Leagues() {
  const [leagues, setLeagues] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newLeague, setNewLeague] = useState({ name: '', game: 'lol' });
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadLeagues();
  }, []);

  const loadLeagues = async () => {
    const data = await getLeagues();
    setLeagues(data);
  };

  const handleCreateLeague = async () => {
    if (!newLeague.name.trim()) return;
    await createLeague(newLeague);
    setNewLeague({ name: '', game: 'lol' });
    setIsModalOpen(false);
    loadLeagues();
  };

  const handleDeleteLeague = async (id, name) => {
    if (confirm(`${name} ligini silmek istediğinize emin misiniz?`)) {
      await deleteLeague(id, name);
      loadLeagues();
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
          <button className="active">🏆 Ligler</button>
          <button onClick={() => navigate('/matches')}>🎮 Maçlar</button>
          <button onClick={() => navigate('/leaderboard')}>📈 Leaderboard</button>
          <button onClick={() => navigate('/players')}>👥 Oyuncular</button>
          <button onClick={() => navigate('/logs')}>📋 Loglar</button>
        </div>

        <div className="main-content">
          <div className="page-header">
            <div>
              <h2 className="cyber-text">🏆 Ligler</h2>
              <p>Tüm ligleri yönetin</p>
            </div>
            <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
              ➕ Yeni Lig
            </button>
          </div>

          <div className="leagues-grid">
            {leagues.map((league) => (
              <div key={league.id} className="cyber-card league-card">
                <div className={`league-bar ${league.game === 'lol' ? 'lol' : 'tft'}`}></div>
                <div className="league-header">
                  <div className="league-icon-wrapper">
                    <div className={`league-icon ${league.game === 'lol' ? 'lol' : 'tft'}`}>
                      🎮
                    </div>
                    <div>
                      <h3 className="league-name">{league.name}</h3>
                      <span className={`league-badge ${league.game === 'lol' ? 'badge-lol' : 'badge-tft'}`}>
                        {league.game === 'lol' ? '🎮 LoL' : '♟️ TFT'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="league-info">
                  <div className="league-stat">
                    <span className="stat-icon">👥</span>
                    <span>{league.playerCount || 0} Oyuncu</span>
                  </div>
                  <div className="league-stat">
                    <span className="stat-icon">📅</span>
                    <span>{league.createdAt?.toDate ? league.createdAt.toDate().toLocaleDateString('tr-TR') : 'N/A'}</span>
                  </div>
                </div>
                <button
                  className="btn-danger league-delete"
                  onClick={() => handleDeleteLeague(league.id, league.name)}
                >
                  🗑️ Sil
                </button>
              </div>
            ))}
          </div>

          {isModalOpen && (
            <>
              <div className="modal-overlay" onClick={() => setIsModalOpen(false)}></div>
              <div className="modal cyber-card">
                <div className="modal-header">
                  <h2 className="cyber-text">Yeni Lig Oluştur</h2>
                  <button className="modal-close" onClick={() => setIsModalOpen(false)}>✕</button>
                </div>
                <div className="modal-body">
                  <div className="input-group">
                    <label>Lig Adı</label>
                    <input
                      type="text"
                      className="cyber-input"
                      placeholder="Lig adını girin..."
                      value={newLeague.name}
                      onChange={(e) => setNewLeague({ ...newLeague, name: e.target.value })}
                    />
                  </div>
                  <div className="input-group">
                    <label>Oyun Seçimi</label>
                    <div className="game-select-grid">
                      <button
                        className={`game-select-btn ${newLeague.game === 'lol' ? 'active' : ''}`}
                        onClick={() => setNewLeague({ ...newLeague, game: 'lol' })}
                      >
                        <span className="game-select-icon">🎮</span>
                        <span>League of Legends</span>
                      </button>
                      <button
                        className={`game-select-btn tft ${newLeague.game === 'tft' ? 'active' : ''}`}
                        onClick={() => setNewLeague({ ...newLeague, game: 'tft' })}
                      >
                        <span className="game-select-icon">♟️</span>
                        <span>Teamfight Tactics</span>
                      </button>
                    </div>
                  </div>
                  <div className="modal-actions">
                    <button className="btn-secondary" onClick={() => setIsModalOpen(false)}>İptal</button>
                    <button className="btn-primary" onClick={handleCreateLeague}>Oluştur</button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
