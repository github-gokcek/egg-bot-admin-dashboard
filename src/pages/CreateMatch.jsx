import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { createMatch } from '../services/firebaseService';
import './CreateMatch.css';

export default function CreateMatch() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    game: '',
    gameMode: '',
    teamMode: '',
    timing: '',
    playersReady: '',
    blueCaptain: '',
    redCaptain: '',
    players: ''
  });
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async () => {
    const playerList = formData.players ? formData.players.split(',').map(p => p.trim()).filter(p => p) : [];
    
    await createMatch({
      game: formData.game,
      gameMode: formData.gameMode,
      teamMode: formData.teamMode,
      timing: formData.timing,
      playersReady: formData.playersReady === 'yes',
      blueCaptain: formData.blueCaptain || null,
      redCaptain: formData.redCaptain || null,
      players: playerList,
      scheduledTime: formData.timing === 'now' ? new Date() : null
    });
    
    navigate('/matches');
  };

  const getTotalSteps = () => {
    if (!formData.game) return 7;
    if (formData.game === 'tft') {
      if (formData.teamMode === 'random' && formData.timing === 'now' && formData.playersReady === 'yes') return 6;
      return 5;
    }
    if (formData.teamMode === 'captain' && formData.timing === 'now' && formData.playersReady === 'yes') return 7;
    if (formData.playersReady === 'yes') return 6;
    return 5;
  };

  const progressPercent = (step / getTotalSteps()) * 100;

  const renderStep = () => {
    switch(step) {
      case 1:
        return (
          <div className="form-step">
            <h3>Hangi oyunu oynayacaksınız?</h3>
            <div className="button-grid">
              <button className="game-button lol" onClick={() => { setFormData({...formData, game: 'lol'}); setStep(2); }}>
                <div className="game-icon">🎮</div>
                <span className="game-title">League of Legends</span>
                <span className="game-subtitle">5v5 Takım Oyunu</span>
              </button>
              <button className="game-button tft" onClick={() => { setFormData({...formData, game: 'tft', gameMode: 'tft'}); setStep(3); }}>
                <div className="game-icon">♟️</div>
                <span className="game-title">Teamfight Tactics</span>
                <span className="game-subtitle">8 Oyunculu Strateji</span>
              </button>
            </div>
          </div>
        );
      
      case 2:
        return (
          <div className="form-step">
            <h3>LoL - Hangi mod?</h3>
            <div className="button-grid">
              <button className="mode-button" onClick={() => { setFormData({...formData, gameMode: 'sihirdar'}); setStep(3); }}>
                <span className="mode-icon">🏰</span>
                <span className="mode-title">Sihirdar Vadisi</span>
                <span className="mode-subtitle">Klasik 5v5</span>
              </button>
              <button className="mode-button" onClick={() => { setFormData({...formData, gameMode: 'aram'}); setStep(3); }}>
                <span className="mode-icon">⚔️</span>
                <span className="mode-title">ARAM</span>
                <span className="mode-subtitle">Rastgele Şampiyon</span>
              </button>
            </div>
            <button className="back-button" onClick={() => setStep(1)}>← Geri</button>
          </div>
        );
      
      case 3:
        return (
          <div className="form-step">
            <h3>Takım seçimi nasıl olsun?</h3>
            <div className="button-grid">
              <button className="mode-button" onClick={() => { setFormData({...formData, teamMode: 'random'}); setStep(4); }}>
                <span className="mode-icon">🎲</span>
                <span className="mode-title">Rastgele</span>
                <span className="mode-subtitle">Otomatik dağıtım</span>
              </button>
              <button className="mode-button" onClick={() => { setFormData({...formData, teamMode: 'captain'}); setStep(4); }}>
                <span className="mode-icon">👑</span>
                <span className="mode-title">Kaptanlı</span>
                <span className="mode-subtitle">Kaptanlar seçer</span>
              </button>
            </div>
            <button className="back-button" onClick={() => setStep(formData.game === 'lol' ? 2 : 1)}>← Geri</button>
          </div>
        );
      
      case 4:
        return (
          <div className="form-step">
            <h3>Ne zaman oynayacaksınız?</h3>
            <div className="button-grid">
              <button className="mode-button" onClick={() => { setFormData({...formData, timing: 'now'}); setStep(5); }}>
                <span className="mode-icon">🚀</span>
                <span className="mode-title">Şimdi</span>
                <span className="mode-subtitle">Hemen başla</span>
              </button>
              <button className="mode-button" onClick={() => { setFormData({...formData, timing: 'later'}); handleSubmit(); }}>
                <span className="mode-icon">🕐</span>
                <span className="mode-title">İleri Tarih</span>
                <span className="mode-subtitle">Planlı maç</span>
              </button>
            </div>
            <button className="back-button" onClick={() => setStep(3)}>← Geri</button>
          </div>
        );
      
      case 5:
        return (
          <div className="form-step">
            <h3>Oyuncuların hepsi hazır mı?</h3>
            <div className="button-grid">
              <button className="mode-button success" onClick={() => { setFormData({...formData, playersReady: 'yes'}); setStep(6); }}>
                <span className="mode-icon">✅</span>
                <span className="mode-title">Evet</span>
                <span className="mode-subtitle">Herkes hazır</span>
              </button>
              <button className="mode-button danger" onClick={() => { setFormData({...formData, playersReady: 'no'}); handleSubmit(); }}>
                <span className="mode-icon">❌</span>
                <span className="mode-title">Hayır</span>
                <span className="mode-subtitle">Bekleme modunda</span>
              </button>
            </div>
            <button className="back-button" onClick={() => setStep(4)}>← Geri</button>
          </div>
        );
      
      case 6:
        if (formData.teamMode === 'captain' && formData.timing === 'now' && formData.playersReady === 'yes') {
          return (
            <div className="form-step">
              <h3>Kaptanları girin</h3>
              <div className="input-group">
                <label>🔵 Mavi Kaptan</label>
                <input
                  type="text"
                  className="cyber-input"
                  placeholder="@username"
                  value={formData.blueCaptain}
                  onChange={(e) => setFormData({...formData, blueCaptain: e.target.value})}
                />
              </div>
              <div className="input-group">
                <label>🔴 Kırmızı Kaptan</label>
                <input
                  type="text"
                  className="cyber-input"
                  placeholder="@username"
                  value={formData.redCaptain}
                  onChange={(e) => setFormData({...formData, redCaptain: e.target.value})}
                />
              </div>
              <div className="button-row">
                <button className="back-button" onClick={() => setStep(5)}>← Geri</button>
                <button className="btn-primary" onClick={() => setStep(7)}>Devam →</button>
              </div>
            </div>
          );
        } else {
          setStep(7);
          return null;
        }
      
      case 7:
        if (formData.playersReady === 'yes') {
          return (
            <div className="form-step">
              <h3>Oyuncuları girin ({formData.game === 'tft' ? '8' : '10'} kişi)</h3>
              <div className="input-group">
                <label>Oyuncu Listesi</label>
                <textarea
                  className="cyber-input"
                  placeholder="@username1, @username2, @username3..."
                  value={formData.players}
                  onChange={(e) => setFormData({...formData, players: e.target.value})}
                  rows="5"
                />
                <small>Kullanıcı adlarını virgülle ayırarak girin</small>
              </div>
              <div className="button-row">
                <button className="back-button" onClick={() => setStep(6)}>← Geri</button>
                <button className="btn-primary" onClick={handleSubmit}>✅ Maç Oluştur</button>
              </div>
            </div>
          );
        }
        return null;
      
      default:
        return null;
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
          <button onClick={() => navigate('/players')}>👥 Oyuncular</button>
          <button onClick={() => navigate('/logs')}>📋 Loglar</button>
        </div>

        <div className="main-content create-match-page">
          <div className="page-header">
            <button onClick={() => navigate('/matches')} className="back-link">← Maçlara Dön</button>
            <span className="step-indicator">Adım {step}/{getTotalSteps()}</span>
          </div>

          <div className="progress-container cyber-card">
            <div className="progress-bar" style={{width: `${progressPercent}%`}}></div>
          </div>

          <div className="cyber-card form-container">
            {renderStep()}
          </div>
        </div>
      </div>
    </div>
  );
}
