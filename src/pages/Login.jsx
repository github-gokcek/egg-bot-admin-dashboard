import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Login.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    login(email, password);
    navigate('/dashboard');
    setIsLoading(false);
  };

  return (
    <div className="login-page cyber-gradient-bg cyber-grid-bg">
      <div className="login-background">
        {[...Array(20)].map((_, i) => (
          <div key={i} className="scan-line" style={{
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 2}s`,
            animationDuration: `${Math.random() * 3 + 2}s`
          }} />
        ))}
      </div>

      <div className="login-glow glow-1" />
      <div className="login-glow glow-2" />

      <div className="login-container">
        <div className="cyber-card login-card">
          <div className="login-header-bar" />
          
          <div className="login-header">
            <div className="login-icon">
              <span>🎮</span>
            </div>
            <h1 className="cyber-text">Discord Bot Admin</h1>
            <p>Yönetim paneline giriş yapın</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="input-group">
              <label>E-posta</label>
              <div className="input-wrapper">
                <span className="input-icon">📧</span>
                <input
                  type="email"
                  className="cyber-input"
                  placeholder="admin@discord.bot"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label>Şifre</label>
              <div className="input-wrapper">
                <span className="input-icon">🔒</span>
                <input
                  type="password"
                  className="cyber-input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="cyber-button login-button" disabled={isLoading}>
              {isLoading ? (
                <div className="spinner" />
              ) : (
                <>
                  <span>🚀</span>
                  Giriş Yap
                </>
              )}
            </button>
          </form>

          <div className="login-footer">
            <p>Hesabınız yok mu? <a href="#">Yönetici ile iletişime geçin</a></p>
          </div>
        </div>

        <div className="login-copyright">
          © 2024 Discord Bot Admin Panel
        </div>
      </div>
    </div>
  );
}
