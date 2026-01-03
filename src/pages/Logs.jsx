import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getLogs } from '../services/firebaseService';
import './Logs.css';

export default function Logs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    try {
      const data = await getLogs();
      setLogs(data || []);
    } catch (error) {
      console.error('Loglar yüklenemedi:', error);
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  const getLogIcon = (action) => {
    if (action?.includes('Maç Oluştur')) return '>';
    if (action?.includes('Sonuç')) return '+';
    if (action?.includes('Lig Oluştur')) return '*';
    if (action?.includes('Sil')) return 'x';
    return '-';
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return 'N/A';
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return date.toLocaleString('tr-TR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    } catch {
      return 'N/A';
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
          <button className="active">📋 Loglar</button>
        </div>

        <div className="main-content">
          <div className="page-header-simple">
            <h2 className="cyber-text">📋 İşlem Logları</h2>
            <p>Tüm sistem aktivitelerini görüntüleyin</p>
          </div>

          <div className="terminal-container cyber-card">
            <div className="terminal-header">
              <div className="terminal-buttons">
                <span className="terminal-btn red"></span>
                <span className="terminal-btn yellow"></span>
                <span className="terminal-btn green"></span>
              </div>
              <div className="terminal-title">system.logs</div>
            </div>
            <div className="terminal-body">
              {loading ? (
                <div className="terminal-line">
                  <span className="terminal-prompt">$</span>
                  <span className="terminal-text">Loading logs...</span>
                </div>
              ) : logs.length === 0 ? (
                <div className="terminal-line">
                  <span className="terminal-prompt">$</span>
                  <span className="terminal-text">No logs found</span>
                </div>
              ) : (
                logs.map((log, index) => (
                  <div key={index} className={`terminal-line ${log.source === 'discord' ? 'discord' : ''}`}>
                    <span className="terminal-time">[{formatTime(log.timestamp)}]</span>
                    <span className="terminal-icon">{getLogIcon(log.action || '')}</span>
                    <span className="terminal-action">{log.action || 'Unknown'}</span>
                    <span className="terminal-separator">:</span>
                    <span className="terminal-details">{typeof log.details === 'string' ? log.details : JSON.stringify(log.details)}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
