import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const AUDIT_LOGS = [
  { time:'14:32:01', user:'admin',    action:'Created user s.kim@corp.com',            level:'INFO'  },
  { time:'14:28:44', user:'j.torres', action:'Resolved INC-2024-0893',                 level:'INFO'  },
  { time:'14:21:10', user:'admin',    action:'Disabled user account blee@corp.com',    level:'WARN'  },
  { time:'14:15:55', user:'a.patel',  action:'Escalated INC-2024-0899 to CRITICAL',    level:'WARN'  },
  { time:'14:10:30', user:'admin',    action:'Changed role of m.chen to senior_analyst',level:'WARN' },
  { time:'14:05:12', user:'s.kim',    action:'Failed login attempt — bad password',    level:'ERROR' },
  { time:'13:58:00', user:'admin',    action:'Bulk alert export — 200 records',        level:'INFO'  },
  { time:'13:45:22', user:'r.okonkwo',action:'Assigned INC-2024-0897 to self',        level:'INFO'  },
  { time:'13:30:11', user:'admin',    action:'Deleted alert ALT-0044 (false positive)',level:'WARN'  },
  { time:'13:15:04', user:'m.chen',   action:'Contained INC-2024-0898',               level:'INFO'  },
  { time:'13:00:00', user:'admin',    action:'System backup initiated',               level:'INFO'  },
  { time:'12:50:18', user:'l.nguyen', action:'Resolved INC-2024-0893 (phishing)',     level:'INFO'  },
];

const SYSTEM_STATUS = [
  { name:'SOC Platform API',      status:'ONLINE',  uptime:'99.98%', latency:'12ms'  },
  { name:'MongoDB Database',      status:'ONLINE',  uptime:'99.95%', latency:'3ms'   },
  { name:'Socket.IO Real-Time',   status:'ONLINE',  uptime:'100%',   latency:'8ms'   },
  { name:'IDS/IPS Sensor Grid',   status:'ONLINE',  uptime:'99.87%', latency:'—'     },
  { name:'SIEM Integration',      status:'ONLINE',  uptime:'99.72%', latency:'45ms'  },
  { name:'Threat Intel Feed',     status:'DEGRADED',uptime:'97.10%', latency:'320ms' },
  { name:'EDR Agent Manager',     status:'ONLINE',  uptime:'99.91%', latency:'22ms'  },
  { name:'Email Security Gateway',status:'ONLINE',  uptime:'99.99%', latency:'15ms'  },
  { name:'Vulnerability Scanner', status:'OFFLINE', uptime:'88.40%', latency:'—'     },
];

export default function AdminDashboard() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [activeTab, setActiveTab] = useState('overview');

  if (!isAdmin) {
    return (
      <div style={{ padding:'40px', textAlign:'center', fontFamily:'var(--mono)', color:'var(--accent2)', fontSize:'13px', letterSpacing:'2px' }}>
        ⛔ ACCESS DENIED — ADMINISTRATOR ROLE REQUIRED
      </div>
    );
  }

  const statColors = { ONLINE:'var(--accent3)', DEGRADED:'var(--accent4)', OFFLINE:'var(--accent2)' };

  const tabs = ['overview','audit-log','system-health','settings'];

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'12px' }}>
        <span className="section-title">⚙ Administrator Dashboard</span>
        <span style={{ fontFamily:'var(--mono)', fontSize:'10px', padding:'4px 12px', border:'1px solid var(--accent2)', color:'var(--accent2)', background:'rgba(255,59,107,.07)' }}>
          ADMIN — {user?.username?.toUpperCase()}
        </span>
      </div>

      {/* TAB NAV */}
      <div style={{ display:'flex', gap:'2px', marginBottom:'16px', borderBottom:'1px solid var(--border)' }}>
        {tabs.map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            style={{ fontFamily:'var(--mono)', fontSize:'10px', letterSpacing:'2px', padding:'8px 16px', background:'transparent', border:'none', borderBottom: activeTab===t ? '2px solid var(--accent)' : '2px solid transparent', color: activeTab===t ? 'var(--accent)' : 'var(--muted)', cursor:'pointer', textTransform:'uppercase' }}>
            {t.replace('-',' ')}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'12px', marginBottom:'16px' }}>
            {[
              { label:'Platform Uptime',    value:'99.94%',  color:'var(--accent3)' },
              { label:'Active Sessions',    value:'8',       color:'var(--accent)'  },
              { label:'API Requests Today', value:'24,831',  color:'var(--accent4)' },
              { label:'System Alerts',      value:'2',       color:'var(--accent2)' },
            ].map((m,i) => (
              <div key={i} className="metric-card" style={{ '--accent-color':m.color }}>
                <div className="metric-label">{m.label}</div>
                <div className="metric-value" style={{ fontSize:'22px' }}>{m.value}</div>
              </div>
            ))}
          </div>

          <div className="grid-2">
            <div className="box">
              <div className="box-title">Recent Admin Actions</div>
              {AUDIT_LOGS.slice(0,6).map((l,i) => (
                <div key={i} style={{ display:'flex', gap:'10px', padding:'6px 0', borderBottom:'1px solid rgba(30,42,56,.5)', fontFamily:'var(--mono)', fontSize:'11px' }}>
                  <span style={{ color:'var(--muted)', minWidth:'55px' }}>{l.time}</span>
                  <span style={{ color:'var(--accent)', minWidth:'80px' }}>{l.user}</span>
                  <span style={{ color: l.level==='ERROR'?'var(--accent2)':l.level==='WARN'?'var(--accent4)':'var(--text)' }}>{l.action}</span>
                </div>
              ))}
            </div>
            <div className="box">
              <div className="box-title">System Health Summary</div>
              {SYSTEM_STATUS.map((s,i) => (
                <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'5px 0', borderBottom:'1px solid rgba(30,42,56,.4)', fontFamily:'var(--mono)', fontSize:'11px' }}>
                  <span style={{ color:'var(--text)' }}>{s.name}</span>
                  <span style={{ color:statColors[s.status], fontSize:'10px' }}>● {s.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* AUDIT LOG */}
      {activeTab === 'audit-log' && (
        <div>
          <div className="box">
            <div className="box-title">Full Audit Log</div>
            <table>
              <thead>
                <tr><th>TIME</th><th>USER</th><th>ACTION</th><th>LEVEL</th></tr>
              </thead>
              <tbody>
                {AUDIT_LOGS.map((l,i) => (
                  <tr key={i}>
                    <td style={{ fontFamily:'var(--mono)', fontSize:'11px', color:'var(--muted)' }}>{l.time}</td>
                    <td style={{ fontFamily:'var(--mono)', fontSize:'11px', color:'var(--accent)' }}>{l.user}</td>
                    <td style={{ fontSize:'12px' }}>{l.action}</td>
                    <td>
                      <span style={{ fontFamily:'var(--mono)', fontSize:'10px', color: l.level==='ERROR'?'var(--accent2)':l.level==='WARN'?'var(--accent4)':'var(--accent3)' }}>
                        {l.level}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SYSTEM HEALTH */}
      {activeTab === 'system-health' && (
        <div>
          <div className="box">
            <div className="box-title">Service Status Monitor</div>
            <table>
              <thead>
                <tr><th>SERVICE</th><th>STATUS</th><th>UPTIME</th><th>LATENCY</th></tr>
              </thead>
              <tbody>
                {SYSTEM_STATUS.map((s,i) => (
                  <tr key={i}>
                    <td style={{ fontWeight:600, color:'#eaf6ff' }}>{s.name}</td>
                    <td>
                      <span style={{ fontFamily:'var(--mono)', fontSize:'10px', padding:'2px 10px', border:`1px solid ${statColors[s.status]}`, color:statColors[s.status], background:`${statColors[s.status]}15` }}>
                        {s.status}
                      </span>
                    </td>
                    <td style={{ fontFamily:'var(--mono)', fontSize:'11px', color: parseFloat(s.uptime) > 99 ? 'var(--accent3)' : 'var(--accent4)' }}>{s.uptime}</td>
                    <td style={{ fontFamily:'var(--mono)', fontSize:'11px', color:'var(--muted)' }}>{s.latency}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SETTINGS */}
      {activeTab === 'settings' && (
        <div className="grid-2">
          <div className="box">
            <div className="box-title">Platform Settings</div>
            {[
              { label:'Auto-assign new alerts', value:true },
              { label:'Email on CRITICAL alerts', value:true },
              { label:'Slack notifications', value:false },
              { label:'Log retention (90 days)', value:true },
              { label:'Two-factor auth (2FA)', value:false },
              { label:'Dark mode enforced', value:true },
            ].map((s,i) => (
              <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 0', borderBottom:'1px solid rgba(30,42,56,.5)' }}>
                <span style={{ fontFamily:'var(--mono)', fontSize:'11px', color:'var(--text)' }}>{s.label}</span>
                <span style={{ fontFamily:'var(--mono)', fontSize:'10px', color: s.value?'var(--accent3)':'var(--muted)', cursor:'pointer', padding:'3px 10px', border:`1px solid ${s.value?'var(--accent3)':'var(--border)'}` }}>
                  {s.value ? 'ENABLED' : 'DISABLED'}
                </span>
              </div>
            ))}
          </div>
          <div className="box">
            <div className="box-title">Alert Thresholds</div>
            {[
              { label:'CRITICAL auto-escalate (min)', value:'5' },
              { label:'HIGH response SLA (min)', value:'30' },
              { label:'MEDIUM response SLA (hr)', value:'4' },
              { label:'Max alerts per page', value:'50' },
              { label:'Log stream rate (sec)', value:'2' },
            ].map((s,i) => (
              <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 0', borderBottom:'1px solid rgba(30,42,56,.5)' }}>
                <span style={{ fontFamily:'var(--mono)', fontSize:'11px', color:'var(--text)' }}>{s.label}</span>
                <span style={{ fontFamily:'var(--mono)', fontSize:'12px', color:'var(--accent)', fontWeight:600 }}>{s.value}</span>
              </div>
            ))}
            <button className="btn btn-accent" style={{ marginTop:'14px' }}>SAVE SETTINGS</button>
          </div>
        </div>
      )}
    </div>
  );
}
