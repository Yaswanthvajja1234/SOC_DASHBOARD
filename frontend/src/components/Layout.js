import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getSocket } from '../utils/socket';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [time, setTime]           = useState('');
  const [liveAlerts, setLiveAlerts] = useState(0);
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    const tick = () => setTime(new Date().toUTCString().split(' ')[4] + ' UTC');
    tick(); const id = setInterval(tick, 1000); return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const socket = getSocket(); if (!socket) return;
    const handler = () => setLiveAlerts(n => n + 1);
    socket.on('new-alert', handler);
    return () => socket.off('new-alert', handler);
  }, []);

  const handleLogout = () => { logout(); navigate('/login'); };

  const navStyle = ({ isActive }) => ({
    display: 'block', padding: '10px 20px',
    fontFamily: 'var(--mono)', fontSize: '11px',
    letterSpacing: '2px', textTransform: 'uppercase',
    textDecoration: 'none',
    color: isActive ? 'var(--accent)' : 'var(--muted)',
    borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent',
    background: isActive ? 'rgba(0,229,255,.05)' : 'transparent',
    transition: 'all .2s',
  });

  const adminNavStyle = ({ isActive }) => ({
    ...navStyle({ isActive }),
    color: isActive ? 'var(--accent2)' : 'var(--muted)',
    borderLeft: isActive ? '2px solid var(--accent2)' : '2px solid transparent',
    background: isActive ? 'rgba(255,59,107,.05)' : 'transparent',
  });

  return (
    <div style={{ display:'flex', flexDirection:'column', minHeight:'100vh' }}>
      {/* TOPBAR */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 20px', height:'52px', background:'var(--bg2)', borderBottom:'1px solid var(--border)', flexShrink:0 }}>
        <div style={{ fontFamily:'var(--mono)', fontSize:'13px', color:'var(--accent)', letterSpacing:'3px', display:'flex', alignItems:'center', gap:'10px' }}>
          <span style={{ width:'8px', height:'8px', background:'var(--accent3)', borderRadius:'50%', display:'inline-block', animation:'pulse 2s infinite' }}></span>
          SENTINEL-SOC <span style={{ color:'var(--muted)' }}>// LIVE</span>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:'16px' }}>
          <span style={{ fontFamily:'var(--mono)', fontSize:'12px', color:'var(--muted)' }}>{time}</span>
          {liveAlerts > 0 && (
            <span style={{ fontFamily:'var(--mono)', fontSize:'10px', padding:'3px 10px', border:'1px solid var(--accent2)', color:'var(--accent2)', background:'rgba(255,59,107,.07)', cursor:'pointer', animation:'blink 1s infinite' }}
              onClick={() => { setLiveAlerts(0); navigate('/alerts'); }}>
              ⚠ {liveAlerts} NEW ALERT{liveAlerts > 1 ? 'S' : ''}
            </span>
          )}
          <span style={{ fontFamily:'var(--mono)', fontSize:'11px', padding:'4px 10px', border:'1px solid var(--accent2)', color:'var(--accent2)', background:'rgba(255,59,107,.07)' }}>
            THREAT: ELEVATED
          </span>
          <span style={{ fontFamily:'var(--mono)', fontSize:'11px', color:'var(--muted)' }}>
            {user?.username?.toUpperCase()}
            <span style={{ marginLeft:'6px', color: isAdmin ? 'var(--accent2)' : 'var(--accent4)', fontSize:'9px', border:`1px solid ${isAdmin?'var(--accent2)':'var(--accent4)'}`, padding:'1px 5px' }}>
              {user?.role?.replace('_',' ').toUpperCase()}
            </span>
          </span>
          <button onClick={handleLogout} className="btn btn-muted" style={{ fontSize:'10px' }}>LOGOUT</button>
        </div>
      </div>

      <div style={{ display:'flex', flex:1 }}>
        {/* SIDEBAR */}
        <div style={{ width:'190px', background:'var(--bg2)', borderRight:'1px solid var(--border)', flexShrink:0, paddingTop:'16px', display:'flex', flexDirection:'column' }}>
          <div style={{ padding:'0 20px 10px', fontFamily:'var(--mono)', fontSize:'9px', color:'var(--muted)', letterSpacing:'3px' }}>OPERATIONS</div>
          <NavLink to="/"         end style={navStyle}>Overview</NavLink>
          <NavLink to="/alerts"       style={navStyle}>Alerts</NavLink>
          <NavLink to="/incidents"    style={navStyle}>Incidents</NavLink>
          <NavLink to="/logs"         style={navStyle}>Log Monitor</NavLink>
          <NavLink to="/analytics"    style={navStyle}>Analytics</NavLink>

          <div style={{ padding:'14px 20px 8px', fontFamily:'var(--mono)', fontSize:'9px', color:'var(--muted)', letterSpacing:'3px', marginTop:'8px', borderTop:'1px solid var(--border)' }}>MANAGEMENT</div>
          <NavLink to="/users"    style={navStyle}>User Accounts</NavLink>
          {isAdmin && <NavLink to="/admin" style={adminNavStyle}>Admin Panel</NavLink>}

          <div style={{ marginTop:'auto', padding:'16px 20px', borderTop:'1px solid var(--border)' }}>
            <div style={{ fontFamily:'var(--mono)', fontSize:'9px', color:'var(--muted)', letterSpacing:'2px', marginBottom:'4px' }}>LOGGED IN AS</div>
            <div style={{ fontFamily:'var(--mono)', fontSize:'10px', color:'var(--accent)', letterSpacing:'1px' }}>{user?.username}</div>
            <div style={{ fontFamily:'var(--mono)', fontSize:'9px', color: isAdmin?'var(--accent2)':'var(--accent4)', letterSpacing:'1px', marginTop:'2px' }}>
              {user?.role?.replace('_',' ').toUpperCase()}
            </div>
          </div>
        </div>

        {/* CONTENT */}
        <div style={{ flex:1, padding:'16px', overflow:'auto' }}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
