import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getMatches, updateMatchResult } from '../services/firebaseService';
import './MatchResult.css';

export default function MatchResult() {
  const [match, setMatch] = useState(null);
  const [lolResult, setLolResult] = useState({
    winner: '',
    blueTeam: [],
    redTeam: []
  });
  const [tftResult, setTftResult] = useState([]);
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { matchId } = useParams();

  useEffect(() => {
    loadMatch();
  }, [matchId]);

  const loadMatch = async () => {
    const matches = await getMatches();
    const found = matches.find(m => m.id === matchId);
    if (found) {
      setMatch(found);
      if (found.game === 'lol' && found.participants) {
        const blueTeam = found.participants.slice(0, 5).map(p => ({
          player: p,
          champion: '',
          kills: 0,
          deaths: 0,
          assists: 0
        }));
        const redTeam = found.participants.slice(5, 10).map(p => ({
          player: p,
          champion: '',
          kills: 0,
          deaths: 0,
          assists: 0
        }));
        setLolResult({ winner: '', blueTeam, redTeam });
      } else if (found.game === 'tft' && found.participants) {
        setTftResult(found.participants.map(p => ({
          player: p,
          placement: 1,
          composition: ''
        })));
      }
    }
  };

  const handleSubmit = async () => {
    if (match.game === 'lol') {
      const resultData = {
        matchId,
        game: 'lol',
        winner: lolResult.winner,
        blueTeam: lolResult.blueTeam.map(p => ({
          ...p,
          won: lolResult.winner === 'blue'
        })),
        redTeam: lolResult.redTeam.map(p => ({
          ...p,
          won: lolResult.winner === 'red'
        }))
      };
      await updateMatchResult(matchId, resultData);
    } else {
      const resultData = {
        matchId,
        game: 'tft',
        results: tftResult
      };
      await updateMatchResult(matchId, resultData);
    }
    navigate('/matches');
  };

  if (!match) return <div>Yükleniyor...</div>;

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
          <button className="active">🎮 Maçlar</button>
          <button onClick={() => navigate('/leaderboard')}>📈 Leaderboard</button>
          <button onClick={() => navigate('/players')}>👥 Oyuncular</button>
          <button onClick={() => navigate('/logs')}>📋 Loglar</button>
        </div>

        <div className="main-content">
          <h2 className="cyber-text">📊 Maç Sonucu Gir</h2>
          
          <div className="match-info">
            <p><strong>Oyun:</strong> {match.game === 'lol' ? '🎮 LoL' : '♟️ TFT'}</p>
            <p><strong>Mod:</strong> {match.gameMode}</p>
            <p><strong>ID:</strong> {match.id.slice(0, 8)}</p>
          </div>

          {match.game === 'lol' ? (
            <div className="result-form">
              <h3>Mavi Takım (5 Oyuncu)</h3>
              {lolResult.blueTeam.map((player, index) => (
                <div key={index} className="player-result-input">
                  <span className="player-name">👤 {player.player}</span>
                  <input
                    type="text"
                    placeholder="Şampiyon"
                    value={player.champion}
                    onChange={(e) => {
                      const newBlue = [...lolResult.blueTeam];
                      newBlue[index].champion = e.target.value;
                      setLolResult({...lolResult, blueTeam: newBlue});
                    }}
                  />
                  <input
                    type="number"
                    placeholder="K"
                    min="0"
                    value={player.kills}
                    onChange={(e) => {
                      const newBlue = [...lolResult.blueTeam];
                      newBlue[index].kills = parseInt(e.target.value) || 0;
                      setLolResult({...lolResult, blueTeam: newBlue});
                    }}
                  />
                  <input
                    type="number"
                    placeholder="D"
                    min="0"
                    value={player.deaths}
                    onChange={(e) => {
                      const newBlue = [...lolResult.blueTeam];
                      newBlue[index].deaths = parseInt(e.target.value) || 0;
                      setLolResult({...lolResult, blueTeam: newBlue});
                    }}
                  />
                  <input
                    type="number"
                    placeholder="A"
                    min="0"
                    value={player.assists}
                    onChange={(e) => {
                      const newBlue = [...lolResult.blueTeam];
                      newBlue[index].assists = parseInt(e.target.value) || 0;
                      setLolResult({...lolResult, blueTeam: newBlue});
                    }}
                  />
                </div>
              ))}

              <h3 style={{marginTop: '24px'}}>Kırmızı Takım (5 Oyuncu)</h3>
              {lolResult.redTeam.map((player, index) => (
                <div key={index} className="player-result-input">
                  <span className="player-name">👤 {player.player}</span>
                  <input
                    type="text"
                    placeholder="Şampiyon"
                    value={player.champion}
                    onChange={(e) => {
                      const newRed = [...lolResult.redTeam];
                      newRed[index].champion = e.target.value;
                      setLolResult({...lolResult, redTeam: newRed});
                    }}
                  />
                  <input
                    type="number"
                    placeholder="K"
                    min="0"
                    value={player.kills}
                    onChange={(e) => {
                      const newRed = [...lolResult.redTeam];
                      newRed[index].kills = parseInt(e.target.value) || 0;
                      setLolResult({...lolResult, redTeam: newRed});
                    }}
                  />
                  <input
                    type="number"
                    placeholder="D"
                    min="0"
                    value={player.deaths}
                    onChange={(e) => {
                      const newRed = [...lolResult.redTeam];
                      newRed[index].deaths = parseInt(e.target.value) || 0;
                      setLolResult({...lolResult, redTeam: newRed});
                    }}
                  />
                  <input
                    type="number"
                    placeholder="A"
                    min="0"
                    value={player.assists}
                    onChange={(e) => {
                      const newRed = [...lolResult.redTeam];
                      newRed[index].assists = parseInt(e.target.value) || 0;
                      setLolResult({...lolResult, redTeam: newRed});
                    }}
                  />
                </div>
              ))}

              <h3 style={{marginTop: '24px'}}>Kazanan Takım</h3>
              <div className="winner-buttons">
                <button 
                  className={`team-btn blue ${lolResult.winner === 'blue' ? 'active' : ''}`}
                  onClick={() => setLolResult({...lolResult, winner: 'blue'})}
                >
                  🔵 Mavi Takım Kazandı
                </button>
                <button 
                  className={`team-btn red ${lolResult.winner === 'red' ? 'active' : ''}`}
                  onClick={() => setLolResult({...lolResult, winner: 'red'})}
                >
                  🔴 Kırmızı Takım Kazandı
                </button>
              </div>
            </div>
          ) : (
            <div className="result-form">
              <h3>TFT Sıralama ve Kompozisyon (1-8)</h3>
              {tftResult.map((player, index) => (
                <div key={index} className="tft-result-input">
                  <span className="player-name">👤 {player.player}</span>
                  <input
                    type="number"
                    placeholder="Sıralama (1-8)"
                    min="1"
                    max="8"
                    value={player.placement}
                    onChange={(e) => {
                      const newResults = [...tftResult];
                      newResults[index].placement = parseInt(e.target.value) || 1;
                      setTftResult(newResults);
                    }}
                  />
                  <input
                    type="text"
                    placeholder="Kompozisyon (\u00f6rn: Reroll Ahri)"
                    value={player.composition}
                    onChange={(e) => {
                      const newResults = [...tftResult];
                      newResults[index].composition = e.target.value;
                      setTftResult(newResults);
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          <button className="btn-primary" onClick={handleSubmit}>✅ Sonucu Kaydet</button>
        </div>
      </div>
    </div>
  );
}
