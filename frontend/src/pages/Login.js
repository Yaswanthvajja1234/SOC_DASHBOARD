import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('analyst@corp.com');
  const [password, setPassword] = useState('soc123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'100vh', background:'var(--bg)' }}>
      <div style={{ width:'380px', border:'1px solid var(--border)', background:'var(--bg2)', padding:'40px', position:'relative' }}>
        {/* Top accent line */}
        <div style={{ position:'absolute', top:0, left:0, right:0, height:'2px', background:'linear-gradient(90deg, transparent, var(--accent), transparent)' }}></div>

        <div style={{ fontFamily:'var(--mono)', fontSize:'11px', color:'var(--accent)', letterSpacing:'3px', marginBottom:'8px' }}>▶ SENTINEL-SOC v3.1</div>
        <div style={{ fontSize:'26px', fontWeight:600, letterSpacing:'2px', marginBottom:'4px', color:'#eaf6ff' }}>SECURE ACCESS</div>
        <div style={{ fontFamily:'var(--mono)', fontSize:'12px', color:'var(--muted)', marginBottom:'32px' }}>
          // AUTHORIZED PERSONNEL ONLY <span className="blink">_</span>
        </div>

        <form onSubmit={handleSubmit}>
          <label style={{ display:'block', fontFamily:'var(--mono)', fontSize:'11px', color:'var(--accent)', letterSpacing:'2px', marginBottom:'6px' }}>USERNAME</label>
          <input
            type="email" value={email} onChange={e => setEmail(e.target.value)}
            style={{ width:'100%', background:'#080b10', border:'1px solid var(--border)', color:'var(--text)', fontFamily:'var(--mono)', fontSize:'13px', padding:'10px 12px', marginBottom:'18px', outline:'none' }}
          />
          <label style={{ display:'block', fontFamily:'var(--mono)', fontSize:'11px', color:'var(--accent)', letterSpacing:'2px', marginBottom:'6px' }}>PASSWORD</label>
          <input
            type="password" value={password} onChange={e => setPassword(e.target.value)}
            style={{ width:'100%', background:'#080b10', border:'1px solid var(--border)', color:'var(--text)', fontFamily:'var(--mono)', fontSize:'13px', padding:'10px 12px', marginBottom:'24px', outline:'none' }}
          />
          {error && <div style={{ fontFamily:'var(--mono)', fontSize:'11px', color:'var(--accent2)', marginBottom:'12px' }}>⚠ {error}</div>}
          <button type="submit" disabled={loading}
            style={{ width:'100%', background:'transparent', border:'1px solid var(--accent)', color:'var(--accent)', fontFamily:'var(--font)', fontSize:'15px', fontWeight:600, letterSpacing:'3px', padding:'12px', cursor:'pointer', textTransform:'uppercase' }}>
            {loading ? 'AUTHENTICATING...' : 'AUTHENTICATE →'}
          </button>
        </form>

        <div style={{ fontFamily:'var(--mono)', fontSize:'10px', color:'var(--muted)', marginTop:'20px' }}>
          HINT: analyst@corp.com / soc123
        </div>
      </div>
    </div>
  );
}
