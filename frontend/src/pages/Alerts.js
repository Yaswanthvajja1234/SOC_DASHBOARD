import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { getSocket } from '../utils/socket';

const SEV_CLASS = { CRITICAL:'sev-crit', HIGH:'sev-high', MEDIUM:'sev-med', LOW:'sev-low' };
const STATUS_CLASS = { NEW:'st-new', INVESTIGATING:'st-inv', RESOLVED:'st-res', CONTAINED:'st-con', FALSE_POSITIVE:'st-res' };

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  const fetchAlerts = async (sev = filter) => {
    setLoading(true);
    try {
      const params = sev !== 'ALL' ? { severity: sev } : {};
      const { data } = await axios.get('/api/alerts', { params: { ...params, limit: 100 } });
      setAlerts(data.alerts || []);
      setTotal(data.total || 0);
    } catch {
      // fallback to static data if backend not connected
      setAlerts(STATIC_ALERTS);
      setTotal(STATIC_ALERTS.length);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchAlerts(); }, []);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    const handler = (alert) => setAlerts(prev => [alert, ...prev]);
    socket.on('new-alert', handler);
    return () => socket.off('new-alert', handler);
  }, []);

  const handleFilter = (sev) => { setFilter(sev); fetchAlerts(sev); };

  const updateStatus = async (id, status) => {
    try {
      await axios.patch(`/api/alerts/${id}`, { status });
      setAlerts(prev => prev.map(a => a._id === id ? { ...a, status } : a));
    } catch { alert('Update failed — check backend connection'); }
  };

  const displayed = filter === 'ALL' ? alerts : alerts.filter(a => a.severity === filter);

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'12px' }}>
        <span className="section-title">Active Alerts</span>
        <span style={{ fontFamily:'var(--mono)', fontSize:'10px', color:'var(--muted)' }}>{displayed.length} results</span>
      </div>

      <div className="filter-row">
        {['ALL','CRITICAL','HIGH','MEDIUM','LOW'].map(sev => (
          <button key={sev} className={`filter-btn ${filter === sev ? 'active' : ''}`} onClick={() => handleFilter(sev)}>{sev}</button>
        ))}
      </div>

      {loading ? (
        <div style={{ fontFamily:'var(--mono)', fontSize:'11px', color:'var(--muted)', padding:'20px' }}>LOADING ALERTS...</div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>TIME</th><th>SEVERITY</th><th>TYPE</th><th>SOURCE IP</th>
              <th>DESTINATION</th><th>STATUS</th><th>ACTION</th>
            </tr>
          </thead>
          <tbody>
            {displayed.map((a, i) => (
              <tr key={a._id || i}>
                <td style={{ fontFamily:'var(--mono)', fontSize:'11px', color:'var(--muted)' }}>
                  {new Date(a.createdAt || Date.now()).toLocaleTimeString()}
                </td>
                <td><span className={`sev ${SEV_CLASS[a.severity] || 'sev-low'}`}>{a.severity}</span></td>
                <td>{a.type}</td>
                <td style={{ fontFamily:'var(--mono)', fontSize:'11px', color:'var(--accent)' }}>{a.sourceIP}</td>
                <td style={{ fontFamily:'var(--mono)', fontSize:'11px' }}>{a.destination}</td>
                <td><span className={`status-badge ${STATUS_CLASS[a.status] || 'st-new'}`}>{a.status}</span></td>
                <td style={{ display:'flex', gap:'6px' }}>
                  {a.status === 'NEW' && (
                    <button className="btn btn-accent" onClick={() => updateStatus(a._id, 'INVESTIGATING')}>INVESTIGATE</button>
                  )}
                  {a.status === 'INVESTIGATING' && (
                    <button className="btn btn-success" onClick={() => updateStatus(a._id, 'RESOLVED')}>RESOLVE</button>
                  )}
                  {a.status === 'RESOLVED' && (
                    <span style={{ fontFamily:'var(--mono)', fontSize:'10px', color:'var(--muted)' }}>CLOSED</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

// Static fallback when backend not connected
const STATIC_ALERTS = [
  { _id:'1', severity:'CRITICAL', type:'Ransomware Detected',    sourceIP:'185.220.101.47', destination:'WKSTN-042',   status:'NEW',          createdAt: new Date() },
  { _id:'2', severity:'CRITICAL', type:'Brute Force — SSH',      sourceIP:'45.33.32.156',   destination:'SRV-AUTH-01', status:'INVESTIGATING', createdAt: new Date() },
  { _id:'3', severity:'HIGH',     type:'SQL Injection Attempt',  sourceIP:'192.168.4.22',   destination:'DB-PROD-03',  status:'NEW',          createdAt: new Date() },
  { _id:'4', severity:'HIGH',     type:'Lateral Movement',       sourceIP:'10.0.3.15',      destination:'DC-PRIMARY',  status:'INVESTIGATING', createdAt: new Date() },
  { _id:'5', severity:'HIGH',     type:'Phishing URL Clicked',   sourceIP:'10.1.2.88',      destination:'PROXY-01',    status:'NEW',          createdAt: new Date() },
  { _id:'6', severity:'MEDIUM',   type:'Port Scan Detected',     sourceIP:'203.0.113.45',   destination:'Perimeter FW',status:'NEW',          createdAt: new Date() },
  { _id:'7', severity:'MEDIUM',   type:'DLP Violation',          sourceIP:'10.0.1.77',      destination:'EGRESS',      status:'INVESTIGATING', createdAt: new Date() },
  { _id:'8', severity:'LOW',      type:'Failed Login x5',        sourceIP:'10.3.2.11',      destination:'VPN-GW',      status:'RESOLVED',     createdAt: new Date() },
];
