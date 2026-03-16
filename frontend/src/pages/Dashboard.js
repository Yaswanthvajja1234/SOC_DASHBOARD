import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, RadialLinearScale, Filler, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, RadialLinearScale, Filler, Tooltip, Legend);

const CRIT='#ff3b6b', HIGH='#ffa500', MED='#00e5ff', LOW='#39ff6a', MUTED='#5a7a96', TEXT='#c8d8e8';

const ACTIVITY = [
  { dot: CRIT, msg: 'Ransomware detected on WKSTN-042', t: '14:32' },
  { dot: HIGH, msg: 'Brute force SSH — 42 attempts',    t: '14:31' },
  { dot: HIGH, msg: 'SQL injection blocked on DB-03',   t: '14:30' },
  { dot: MED,  msg: 'Port scan from 203.0.113.45',      t: '14:27' },
  { dot: LOW,  msg: 'USB inserted on WKSTN-019',        t: '14:22' },
];

const GEO = [
  { c: 'Russia',      n: 142, pct: '30%' },
  { c: 'China',       n: 98,  pct: '21%' },
  { c: 'USA',         n: 76,  pct: '16%' },
  { c: 'Brazil',      n: 55,  pct: '12%' },
  { c: 'Netherlands', n: 44,  pct: '9%'  },
];

export default function Dashboard() {
  const [summary, setSummary] = useState({ criticalCount: 7, openIncidents: 23, resolvedToday: 41 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/analytics/overview')
      .then(res => { setSummary(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const hours = Array.from({ length: 24 }, (_, i) => `${i}:00`);
  const attackData = Array.from({ length: 24 }, () => Math.floor(Math.random() * 80 + 5));

  const lineData = {
    labels: hours,
    datasets: [{ label: 'Attacks', data: attackData, borderColor: CRIT, backgroundColor: 'rgba(255,59,107,.08)', fill: true, tension: 0.4, pointRadius: 0, borderWidth: 1.5 }]
  };
  const lineOpts = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: MUTED, font: { size: 9 }, maxTicksLimit: 8 }, grid: { color: 'rgba(30,42,56,.8)' } }, y: { ticks: { color: MUTED, font: { size: 9 } }, grid: { color: 'rgba(30,42,56,.8)' } } } };

  const doughnutData = { labels: ['Critical','High','Medium','Low'], datasets: [{ data: [7,14,28,52], backgroundColor: [CRIT, HIGH, MED, LOW], borderWidth: 0, hoverOffset: 4 }] };
  const doughnutOpts = { responsive: true, maintainAspectRatio: false, cutout: '65%', plugins: { legend: { display: false } } };

  const barData = { labels: ['Brute Force','Malware','Phishing','SQLi','Port Scan','Lateral Mov'], datasets: [{ data: [38,24,19,15,10,8], backgroundColor: [CRIT,HIGH,MED,LOW,MED,HIGH], borderRadius: 2, borderWidth: 0 }] };
  const barOpts = { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: MUTED, font: { size: 9 } }, grid: { color: 'rgba(30,42,56,.8)' } }, y: { ticks: { color: TEXT, font: { size: 10 } }, grid: { display: false } } } };

  return (
    <div>
      {/* METRICS */}
      <div className="grid-4" style={{ marginBottom: '16px' }}>
        {[
          { label: 'Critical Alerts', value: summary.criticalCount ?? 7, delta: '▲ +3 last hour', deltaColor: CRIT, color: CRIT },
          { label: 'Open Incidents', value: summary.openIncidents ?? 23, delta: '▲ +5 today', deltaColor: HIGH, color: HIGH },
          { label: 'Monitored Assets', value: '1,248', delta: '▸ stable', deltaColor: MUTED, color: MED },
          { label: 'Resolved Today', value: summary.resolvedToday ?? 41, delta: '▲ +12 vs yesterday', deltaColor: LOW, color: LOW },
        ].map((m, i) => (
          <div key={i} className="metric-card" style={{ '--accent-color': m.color }}>
            <div className="metric-label">{m.label}</div>
            <div className="metric-value">{m.value}</div>
            <div className="metric-delta" style={{ color: m.deltaColor }}>{m.delta}</div>
          </div>
        ))}
      </div>

      {/* CHARTS ROW */}
      <div className="grid-2" style={{ marginBottom: '12px' }}>
        <div className="box">
          <div className="box-title">Attack Volume — 24h</div>
          <div style={{ position: 'relative', height: '200px' }}><Line data={lineData} options={lineOpts} /></div>
        </div>
        <div className="box">
          <div className="box-title">Alert Severity Distribution</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ position: 'relative', height: '180px', width: '180px', flexShrink: 0 }}>
              <Doughnut data={doughnutData} options={doughnutOpts} />
            </div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: '11px', lineHeight: 2 }}>
              {[['■', CRIT, 'Critical', 7],['■', HIGH, 'High', 14],['■', MED, 'Medium', 28],['■', LOW, 'Low', 52]].map(([s,c,l,n]) => (
                <div key={l}><span style={{ color: c }}>{s}</span> {l} &nbsp;{n}</div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM ROW */}
      <div className="grid-3">
        <div className="box">
          <div className="box-title">Top Attack Types</div>
          <div style={{ position: 'relative', height: '180px' }}><Bar data={barData} options={barOpts} /></div>
        </div>
        <div className="box">
          <div className="box-title">Recent Activity</div>
          {ACTIVITY.map((a, i) => (
            <div key={i} style={{ display:'flex', gap:'12px', padding:'6px 0', borderBottom:'1px solid rgba(30,42,56,.5)' }}>
              <span style={{ fontFamily:'var(--mono)', fontSize:'10px', color:'var(--muted)', minWidth:'40px' }}>{a.t}</span>
              <span style={{ width:'8px', height:'8px', borderRadius:'50%', background:a.dot, flexShrink:0, marginTop:'3px' }}></span>
              <span style={{ fontSize:'12px' }}>{a.msg}</span>
            </div>
          ))}
        </div>
        <div className="box">
          <div className="box-title">Source Countries</div>
          {GEO.map((g, i) => (
            <div key={i} style={{ marginBottom: '10px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'3px', fontFamily:'var(--mono)', fontSize:'11px' }}>
                <span>{g.c}</span><span style={{ color: CRIT }}>{g.n}</span>
              </div>
              <div style={{ height:'3px', background:'#1e2a38', borderRadius:'2px' }}>
                <div style={{ height:'3px', background:CRIT, width:g.pct, borderRadius:'2px' }}></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
