import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getMatches, getLogs, getPlayers } from '../services/firebaseService';
import './Dashboard.css';

export default function Dashboard() {
  const [stats, setStats] = useState([
    { label: "Toplam Maçlar", value: "0", icon: "🎮", color: "var(--cyber-primary)", trend: "+0%" },
    { label: "Aktif Oyuncular", value: "0", icon: "👥", color: "var(--cyber-accent)", trend: "+0%" },
    { label: "Bekleyen Maçlar", value: "0", icon: "⏰", color: "var(--cyber-warning)", trend: "-0%" },
    { label: "Tamamlanan Maçlar", value: "0", icon: "✅", color: "var(--cyber-success)", trend: "+0%" },
  ]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [topPlayers, setTopPlayers] = useState([]);
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadStats();
    loadActivities();
    loadTopPlayers();
  }, []);

  const loadStats = async () => {
    try {
      const [matches, players] = await Promise.all([getMatches(), getPlayers()]);
      const totalMatches = matches.length;
      const pendingMatches = matches.filter(m => m.status === 'scheduled').length;
      const completedMatches = matches.filter(m => m.status === 'completed').length;
      
      setStats([
        { label: "Toplam Maçlar", value: totalMatches.toString(), icon: "🎮", color: "var(--cyber-primary)", trend: "+12%" },
        { label: "Aktif Oyuncular", value: players.length.toString(), icon: "👥", color: "var(--cyber-accent)", trend: "+5%" },
        { label: "Bekleyen Maçlar", value: pendingMatches.toString(), icon: "⏰", color: "var(--cyber-warning)", trend: "-3%" },
        { label: "Tamamlanan Maçlar", value: completedMatches.toString(), icon: "✅", color: "var(--cyber-success)", trend: "+8%" },
      ]);
    } catch (error) {
      console.error('Stats yükleme hatası:', error);
    }
  };

  const loadActivities = async () => {
    try {
      const logs = await getLogs(5);
      const activities = logs.map(log => {
        const details = typeof log.details === 'string' ? log.details : JSON.stringify(log.details);
        let message = '';
        
        // Action'a göre mesaj formatı
        switch(log.action) {
          case 'Maç Oluşturuldu':
            message = `🎮 Yeni maç oluşturuldu: ${details}`;
            break;
          case 'Maç Sonucu Girildi':
            message = `✅ Maç tamamlandı: ${details}`;
            break;
          case 'Lig Oluşturuldu':
            message = `🏆 Yeni lig oluşturuldu: ${details}`;
            break;
          case 'Lig Silindi':
            message = `🗑️ Lig silindi: ${details}`;
            break;
          case 'Discord Bildirimi':
            message = `📧 ${details}`;
            break;
          case 'Boş Maçlar Silindi':
            message = `🧹 ${details}`;
            break;
          default:
            message = `${log.action}: ${details}`;
        }
        
        return {
          message,
          time: log.timestamp?.toDate ? getTimeAgo(log.timestamp.toDate()) : 'Bilinmiyor',
          color: log.source === 'discord' ? 'var(--cyber-info)' : 'var(--cyber-accent)'
        };
      });
      setRecentActivities(activities);
    } catch (error) {
      console.error('Aktiviteler yüklenemedi:', error);
    }
  };

  const loadTopPlayers = async () => {
    try {
      const players = await getPlayers();
      const sorted = players
        .filter(p => p.lolStats?.wins)
        .sort((a, b) => (b.lolStats?.wins || 0) - (a.lolStats?.wins || 0))
        .slice(0, 5)
        .map((p, index) => ({
          name: p.username || 'Unknown',
          wins: p.lolStats?.wins || 0,
          rank: index + 1
        }));
      setTopPlayers(sorted);
    } catch (error) {
      console.error('Top players yüklenemedi:', error);
    }
  };

  const getTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - date) / 1000);
    if (seconds < 60) return 'Az önce';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} dakika önce`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} saat önce`;
    return `${Math.floor(seconds / 86400)} gün önce`;
  };

  return (
    <div className="dashboard cyber-gradient-bg cyber-grid-bg">
      <nav className="navbar">
        <h1 className="cyber-text">🎮 Discord Bot Admin</h1>
        <button onClick={() => { logout(); navigate('/'); }} className="btn-danger">Çıkış</button>
      </nav>

      <div className="dashboard-content">
        <div className="sidebar">
          <button className="active">📊 Ana Sayfa</button>
          <button onClick={() => navigate('/leagues')}>🏆 Ligler</button>
          <button onClick={() => navigate('/matches')}>🎮 Maçlar</button>
          <button onClick={() => navigate('/leaderboard')}>📈 Leaderboard</button>
          <button onClick={() => navigate('/players')}>👥 Oyuncular</button>
          <button onClick={() => navigate('/logs')}>📋 Loglar</button>
        </div>

        <div className="main-content">
          <div className="page-header-simple">
            <h2 className="cyber-text">📊 Ana Sayfa</h2>
            <p>Discord bot yönetim paneline hoş geldiniz</p>
          </div>

          <div className="stats-grid">
            {stats.map((stat, index) => (
              <div key={index} className="stat-card cyber-card" style={{'--stat-color': stat.color}}>
                <div className="stat-bar" style={{background: stat.color}}></div>
                <div className="stat-content">
                  <div className="stat-info">
                    <p className="stat-label">{stat.label}</p>
                    <p className="stat-value">{stat.value}</p>
                    <p className="stat-trend" style={{color: stat.trend.startsWith('+') ? 'var(--cyber-success)' : 'var(--cyber-danger)'}}>
                      {stat.trend} bu hafta
                    </p>
                  </div>
                  <div className="stat-icon" style={{background: `${stat.color}20`}}>
                    <span style={{color: stat.color}}>{stat.icon}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="quick-actions">
            <button className="quick-action-btn" onClick={() => navigate('/create-match')}>
              <div className="quick-action-content">
                <span className="quick-action-icon">➕</span>
                <span className="quick-action-text">Yeni Maç</span>
              </div>
              <span className="quick-action-arrow">→</span>
            </button>
            <button className="quick-action-btn accent" onClick={() => navigate('/leagues')}>
              <div className="quick-action-content">
                <span className="quick-action-icon">🏆</span>
                <span className="quick-action-text">Ligleri Gör</span>
              </div>
              <span className="quick-action-arrow">→</span>
            </button>
            <button className="quick-action-btn secondary" onClick={() => navigate('/leaderboard')}>
              <div className="quick-action-content">
                <span className="quick-action-icon">📈</span>
                <span className="quick-action-text">Leaderboard</span>
              </div>
              <span className="quick-action-arrow">→</span>
            </button>
          </div>

          <div className="dashboard-grid">
            <div className="cyber-card activities-card">
              <h3 className="card-title">📜 Son Aktiviteler</h3>
              <div className="activities-list">
                {recentActivities.map((activity, index) => (
                  <div key={index} className="activity-item">
                    <div className="activity-dot" style={{background: activity.color, boxShadow: `0 0 10px ${activity.color}`}}></div>
                    <div className="activity-content">
                      <p className="activity-message">{activity.message}</p>
                      <p className="activity-time">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="cyber-card players-card">
              <h3 className="card-title">🏆 Top Oyuncular</h3>
              <div className="players-list">
                {topPlayers.map((player, index) => (
                  <div key={index} className="player-item">
                    <div className={`player-rank rank-${player.rank}`}>
                      {player.rank === 1 ? '🥇' : player.rank === 2 ? '🥈' : player.rank === 3 ? '🥉' : player.rank}
                    </div>
                    <div className="player-info">
                      <p className="player-name">{player.name}</p>
                    </div>
                    <div className="player-wins">{player.wins} Galibiyet</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="visual-enhancements">
            <div className="quick-stats-banner">
              <div className="quick-stat-item">
                <div className="big-number">156</div>
                <div className="stat-label">Toplam Oyun</div>
              </div>
              <div className="quick-stat-item">
                <div className="big-number">89%</div>
                <div className="stat-label">Başarı Oranı</div>
              </div>
              <div className="quick-stat-item">
                <div className="big-number">42</div>
                <div className="stat-label">Aktif Kullanıcı</div>
              </div>
            </div>

            <div className="mini-stats-row">
              <div className="mini-stat">
                <div className="mini-stat-icon">⚡</div>
                <div className="mini-stat-info">
                  <h4>Ortalama Süre</h4>
                  <div className="mini-value">38dk</div>
                </div>
              </div>
              <div className="mini-stat">
                <div className="mini-stat-icon">🎯</div>
                <div className="mini-stat-info">
                  <h4>Katılım Oranı</h4>
                  <div className="mini-value">92%</div>
                </div>
              </div>
              <div className="mini-stat">
                <div className="mini-stat-icon">📈</div>
                <div className="mini-stat-info">
                  <h4>Büyüme</h4>
                  <div className="mini-value">+24%</div>
                </div>
              </div>
              <div className="mini-stat">
                <div className="mini-stat-icon">⭐</div>
                <div className="mini-stat-info">
                  <h4>Puan Ortalaması</h4>
                  <div className="mini-value">4.8</div>
                </div>
              </div>
            </div>

            <div className="progress-cards">
              <div className="progress-card">
                <h4>Haftalık Hedef</h4>
                <div className="progress-bar-container">
                  <div className="progress-bar-fill" style={{width: '75%'}}></div>
                </div>
                <div className="progress-label">
                  <span>15/20 Maç</span>
                  <span>75%</span>
                </div>
              </div>
              <div className="progress-card">
                <h4>Oyuncu Hedefi</h4>
                <div className="progress-bar-container">
                  <div className="progress-bar-fill" style={{width: '60%'}}></div>
                </div>
                <div className="progress-label">
                  <span>30/50 Oyuncu</span>
                  <span>60%</span>
                </div>
              </div>
              <div className="progress-card">
                <h4>Lig Tamamlanma</h4>
                <div className="progress-bar-container">
                  <div className="progress-bar-fill" style={{width: '85%'}}></div>
                </div>
                <div className="progress-label">
                  <span>17/20 Tur</span>
                  <span>85%</span>
                </div>
              </div>
            </div>

            <div className="heatmap-card">
              <h3>📅 Aktivite Haritası (Son 4 Hafta)</h3>
              <div className="heatmap-grid">
                <div className="heatmap-cell low"></div>
                <div className="heatmap-cell medium"></div>
                <div className="heatmap-cell high"></div>
                <div className="heatmap-cell very-high"></div>
                <div className="heatmap-cell medium"></div>
                <div className="heatmap-cell low"></div>
                <div className="heatmap-cell medium"></div>
                <div className="heatmap-cell high"></div>
                <div className="heatmap-cell very-high"></div>
                <div className="heatmap-cell high"></div>
                <div className="heatmap-cell medium"></div>
                <div className="heatmap-cell very-high"></div>
                <div className="heatmap-cell high"></div>
                <div className="heatmap-cell low"></div>
                <div className="heatmap-cell medium"></div>
                <div className="heatmap-cell high"></div>
                <div className="heatmap-cell very-high"></div>
                <div className="heatmap-cell medium"></div>
                <div className="heatmap-cell high"></div>
                <div className="heatmap-cell low"></div>
                <div className="heatmap-cell very-high"></div>
                <div className="heatmap-cell high"></div>
                <div className="heatmap-cell medium"></div>
                <div className="heatmap-cell high"></div>
                <div className="heatmap-cell very-high"></div>
                <div className="heatmap-cell low"></div>
                <div className="heatmap-cell medium"></div>
                <div className="heatmap-cell high"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
