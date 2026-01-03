import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getMatches, deleteEmptyMatches, updateMatchResult } from '../services/firebaseService';

export default function MatchesNew() {
  const [matches, setMatches] = useState([]);
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadMatches();
  }, []);

  const loadMatches = async () => {
    const data = await getMatches();
    setMatches(data);
  };

  const handleDeleteEmpty = async () => {
    if (confirm('Boş maçları silmek istediğinize emin misiniz?')) {
      const count = await deleteEmptyMatches();
      alert(`${count} boş maç silindi`);
      loadMatches();
    }
  };

  const handleResult = async (matchId, winner) => {
    await updateMatchResult(matchId, winner);
    loadMatches();
  };

  return (
    <div className="dashboard cyber-theme">
      <nav className="navbar">
        <h1>🎮 Discord Bot Admin</h1>
        <button onClick={() => { logout(); navigate('/'); }}>Çıkış</button>
      </nav>

      <div className="dashboard-content">
        <div className="sidebar">
          <button onClick={() => navigate('/dashboard')}>📊 Ana Sayfa</button>
          <button onClick={() => navigate('/leagues')}>🏆 Ligler</button>
          <button className="active">🎮 Maçlar</button>
          <button onClick={() => navigate('/leaderboard')}>📈 Leaderboard</button>
          <button onClick={() => navigate('/players')}>👥 Oyuncular</button>
          <button onClick={() => navigate('/logs')}>📋 Loglar</button>
        </div>

        <div className="main-content">
          <div className="page-header">
            <h2>🎮 Maçlar</h2>
            <div className="header-actions">
              <button className="btn-danger" onClick={handleDeleteEmpty}>🗑️ Boş Maçları Sil</button>
              <button className="btn-primary" onClick={() => navigate('/create-match')}>+ Yeni Maç</button>
            </div>
          </div>

          <div className="matches-grid">
            {matches.map(match => (
              <div key={match.id} className={`match-card ${match.status}`}>
                <div className="match-header">
                  <span className="match-game">{match.game === 'lol' ? '🎮 LoL' : '♟️ TFT'}</span>
                  <span className={`match-status ${match.status}`}>
                    {match.status === 'scheduled' ? '⏳ Bekliyor' : '✅ Tamamlandı'}
                  </span>
                </div>
                <p><strong>{match.gameMode}</strong> - {match.teamMode}</p>
                <p>Katılımcı: {match.participants?.length || 0}/{match.game === 'tft' ? 8 : 10}</p>
                <p className="match-id">ID: {match.id.slice(0, 8)}</p>
                {match.status === 'scheduled' && (
                  <div className="match-actions">
                    <button onClick={() => handleResult(match.id, 'blue')}>Mavi Kazandı</button>
                    <button onClick={() => handleResult(match.id, 'red')}>Kırmızı Kazandı</button>
                  </div>
                )}
                {match.status === 'completed' && (
                  <p className="winner">Kazanan: {match.winner === 'blue' ? '🔵 Mavi' : '🔴 Kırmızı'}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
