import React, { useState, useEffect, useRef } from 'react';
import { Bar } from 'react-chartjs-2';
import { getSocket } from '../utils/socket';

const LOG_COLORS = { ERROR: 'err', WARN: 'warn', INFO: 'ok', DEBUG: '' };
const MUTED = '#5a7a96', MED = '#00e5ff';

const STATIC_LOGS = [
  { level:'ERROR', source:'AUTH',     host:'SRV-AUTH-01', message:'Failed SSH login from 45.33.32.156 - attempt 42' },
  { level:'ERROR', source:'IDS',      host:'WKSTN-042',   message:'Ransomware IOC detected — file: shadow_copy_delete.bat' },
  { level:'WARN',  source:'FIREWALL', host:'FW-EDGE-01',  message:'GeoBlock triggered — inbound from RU:185.220.101.47' },
  { level:'WARN',  source:'APP',      host:'PROXY-01',    message:'Malicious URL blocked — user: jsmith@corp.com' },
  { level:'INFO',  source:'IDS',      host:'IDS-SENSOR-3',message:'Signature match — ET SCAN PortScan alert suppressed' },
  { level:'INFO',  source:'AUTH',     host:'DC-PRIMARY',  message:'Kerberos TGS request — svc_backup@corp.com' },
  { level:'WARN',  source:'APP',      host:'MAIL-SRV',    message:'Phishing email quarantined — spoofed hr@corp-onboarding.biz' },
  { level:'INFO',  source:'IDS',      host:'EDR-MGR',     message:'Threat contained — quarantine successful on WKSTN-019' },
  { level:'ERROR', source:'AUTH',     host:'DB-PROD-03',  message:"SQL injection attempt blocked — payload: ' OR 1=1--" },
  { level:'INFO',  source:'AUTH',     host:'VPN-GW',      message:'New VPN session — user: mchen — IP: 102.88.34.55' },
];

export default function LogMonitor() {
  const [logs, setLogs] = useState([]);
  const [live, setLive] = useState(true);
  const [sources, setSources] = useState(['AUTH','FIREWALL','IDS','ENDPOINT','SYSLOG','APP']);
  const streamRef = useRef(null);
  const liveRef = useRef(true);

  // Seed with static logs
  useEffect(() => {
    const initial = STATIC_LOGS.map(l => ({ ...l, timestamp: new Date() }));
    setLogs(initial);
  }, []);

  // Socket real-time logs
  useEffect(() => {
    const socket = getSocket();
    if (!socket) {
      // Simulate logs if no backend
      const id = setInterval(() => {
        if (!liveRef.current) return;
        const l = STATIC_LOGS[Math.floor(Math.random() * STATIC_LOGS.length)];
        setLogs(prev => [...prev.slice(-199), { ...l, timestamp: new Date() }]);
      }, 1800);
      return () => clearInterval(id);
    }
    const handler = (log) => {
      if (!liveRef.current) return;
      setLogs(prev => [...prev.slice(-199), log]);
    };
    socket.on('new-log', handler);
    return () => socket.off('new-log', handler);
  }, []);

  useEffect(() => {
    liveRef.current = live;
  }, [live]);

  // Auto scroll
  useEffect(() => {
    if (live && streamRef.current) {
      streamRef.current.scrollTop = streamRef.current.scrollHeight;
    }
  }, [logs, live]);

  const toggleSource = (src) => {
    setSources(prev => prev.includes(src) ? prev.filter(s => s !== src) : [...prev, src]);
  };

  const filtered = logs.filter(l => sources.includes(l.source));

  const volData = Array.from({ length: 12 }, () => Math.floor(Math.random() * 300 + 50));
  const barData = {
    labels: Array.from({ length: 12 }, (_, i) => `${i * 5}m`),
    datasets: [{ data: volData, backgroundColor: 'rgba(0,229,255,.3)', borderColor: MED, borderWidth: 1, borderRadius: 2 }]
  };
  const barOpts = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: MUTED, font: { size: 9 } }, grid: { display: false } }, y: { ticks: { color: MUTED, font: { size: 9 } }, grid: { color: 'rgba(30,42,56,.8)' } } } };

  return (
    <div>
      <div className="grid-2" style={{ marginBottom: '12px' }}>
        {/* LOG STREAM */}
        <div className="box">
          <div className="box-title">Live Log Stream</div>
          <div style={{ display:'flex', gap:'8px', marginBottom:'8px' }}>
            <button className={`filter-btn ${live ? 'active' : ''}`} onClick={() => setLive(v => !v)}>
              {live ? '■ LIVE' : '▶ PAUSED'}
            </button>
            <button className="filter-btn" onClick={() => setLogs([])}>CLEAR</button>
            <span style={{ fontFamily:'var(--mono)', fontSize:'10px', color:'var(--muted)', marginLeft:'auto', alignSelf:'center' }}>
              {filtered.length} lines
            </span>
          </div>
          <div ref={streamRef} style={{ background:'#080b10', border:'1px solid var(--border)', padding:'10px', height:'280px', overflowY:'auto', fontFamily:'var(--mono)', fontSize:'11px', lineHeight:1.8 }}>
            {filtered.map((log, i) => (
              <div key={i} className={`log-line ${LOG_COLORS[log.level] || ''}`}>
                <span className="ts">{new Date(log.timestamp).toLocaleTimeString()}</span>
                <span className="host">{log.host}</span>
                <span className="msg"> {log.message}</span>
              </div>
            ))}
            {filtered.length === 0 && (
              <div style={{ color:'var(--muted)' }}>No logs. Check source filters.</div>
            )}
          </div>
        </div>

        {/* LOG VOLUME CHART */}
        <div className="box">
          <div className="box-title">Log Volume — Last Hour</div>
          <div style={{ position:'relative', height:'200px' }}>
            <Bar data={barData} options={barOpts} />
          </div>
          <div style={{ marginTop:'16px' }}>
            <div className="box-title">Log Breakdown</div>
            {['ERROR','WARN','INFO','DEBUG'].map(level => {
              const count = logs.filter(l => l.level === level).length;
              const colors = { ERROR:'var(--accent2)', WARN:'var(--accent4)', INFO:'var(--accent3)', DEBUG:'var(--muted)' };
              return (
                <div key={level} style={{ display:'flex', justifyContent:'space-between', marginBottom:'6px', fontFamily:'var(--mono)', fontSize:'11px' }}>
                  <span style={{ color: colors[level] }}>{level}</span>
                  <span style={{ color:'var(--muted)' }}>{count} events</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* SOURCE FILTERS */}
      <div className="box">
        <div className="box-title">Log Sources</div>
        <div className="filter-row">
          {['AUTH','FIREWALL','IDS','ENDPOINT','SYSLOG','APP'].map(src => (
            <button key={src} className={`filter-btn ${sources.includes(src) ? 'active' : ''}`} onClick={() => toggleSource(src)}>
              {src}
            </button>
          ))}
        </div>
        <div style={{ fontFamily:'var(--mono)', fontSize:'10px', color:'var(--muted)' }}>
          Toggle sources above to filter the log stream. Real-time updates via Socket.IO.
        </div>
      </div>
    </div>
  );
}
