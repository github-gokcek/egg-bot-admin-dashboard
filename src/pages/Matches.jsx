import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getMatches, deleteEmptyMatches } from '../services/firebaseService';
import './Matches.css';

export default function Matches() {
  const [matches, setMatches] = useState([]);
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const matchesData = await getMatches();
    setMatches(matchesData);
  };

  const handleDeleteEmpty = async () => {
    if (confirm('Boş kayıtları silmek istediğinize emin misiniz?')) {
      const count = await deleteEmptyMatches();
      alert(`${count} boş maç silindi`);
      loadData();
    }
  };

  return (
    <div className="dashboard">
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
            <div>
              <button className="btn-primary" onClick={() => navigate('/create-match')}>
                + Yeni Maç
              </button>
              <button className="btn-danger" onClick={handleDeleteEmpty} style={{marginLeft: '10px'}}>
                🗑️ Boş Kayıtları Sil
              </button>
            </div>
          </div>

          <div className="matches-list">
            {matches.map(match => (
              <div key={match.id} className={`match-card ${match.status}`}>
                <div className="match-header">
                  <span className="match-game">{match.game === 'lol' ? '🎮 LoL' : '♟️ TFT'}</span>
                  <span className={`match-status ${match.status}`}>
                    {match.status === 'scheduled' ? '⏳ Bekliyor' : '✅ Tamamlandı'}
                  </span>
                </div>
                <p><strong>{match.gameMode}</strong> - {match.teamMode === 'random' ? 'Rastgele' : 'Kaptanlı'}</p>
                <p>Katılımcılar: {match.participants?.length || 0}/{match.game === 'lol' ? 10 : 8}</p>
                <p className="match-id">ID: {match.id.slice(0, 8)}</p>
                {match.createdAt && (
                  <p className="match-timestamp">
                    {match.createdAt.toDate ? match.createdAt.toDate().toLocaleString('tr-TR') : 'N/A'}
                  </p>
                )}
                {match.status === 'scheduled' && (
                  <div className="match-actions">
                    <button onClick={() => navigate(`/match-result/${match.id}`)}>📊 Sonuç Gir</button>
                  </div>
                )}
                {match.status === 'completed' && match.winner && (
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
