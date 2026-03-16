import React, { useEffect, useRef } from 'react';
import { Line, Bar, Radar } from 'react-chartjs-2';
import { Chart as ChartJS, RadialLinearScale } from 'chart.js';
ChartJS.register(RadialLinearScale);

const CRIT='#ff3b6b', HIGH='#ffa500', MED='#00e5ff', LOW='#39ff6a', MUTED='#5a7a96', TEXT='#c8d8e8';

export default function Analytics() {
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

  const weeklyData = {
    labels: days,
    datasets: [
      { label:'Critical', data:[3,7,5,8,6,2,7], borderColor:CRIT, backgroundColor:'rgba(255,59,107,.07)', fill:true, tension:.4, pointRadius:3, borderWidth:2 },
      { label:'High',     data:[8,12,10,15,11,5,14], borderColor:HIGH, backgroundColor:'rgba(255,165,0,.05)', fill:true, tension:.4, pointRadius:3, borderWidth:2 },
    ]
  };
  const weeklyOpts = {
    responsive:true, maintainAspectRatio:false,
    plugins:{ legend:{ display:false } },
    scales:{ x:{ ticks:{color:MUTED,font:{size:10}}, grid:{color:'rgba(30,42,56,.8)'} }, y:{ ticks:{color:MUTED,font:{size:9}}, grid:{color:'rgba(30,42,56,.8)'} } }
  };

  const actorsData = {
    labels:['APT29','Lazarus','FIN7','Cozy Bear','Sandworm'],
    datasets:[{ data:[47,33,28,19,14], backgroundColor:[CRIT,HIGH,MED,HIGH,LOW], borderRadius:3, borderWidth:0 }]
  };
  const actorsOpts = {
    responsive:true, maintainAspectRatio:false,
    plugins:{ legend:{ display:false } },
    scales:{ x:{ ticks:{color:TEXT,font:{size:10}}, grid:{display:false} }, y:{ ticks:{color:MUTED,font:{size:9}}, grid:{color:'rgba(30,42,56,.8)'} } }
  };

  const radarData = {
    labels:['Recon','Weaponize','Deliver','Exploit','Install','C2','Exfil'],
    datasets:[{ label:'Coverage %', data:[92,78,85,70,88,65,72], backgroundColor:'rgba(0,229,255,.1)', borderColor:MED, pointBackgroundColor:MED, borderWidth:1.5, pointRadius:3 }]
  };
  const radarOpts = {
    responsive:true, maintainAspectRatio:false,
    plugins:{ legend:{ display:false } },
    scales:{ r:{ ticks:{color:MUTED,font:{size:9},backdropColor:'transparent'}, grid:{color:'rgba(30,42,56,.8)'}, pointLabels:{color:TEXT,font:{size:10}}, suggestedMin:0, suggestedMax:100 } }
  };

  const MITRE = [
    { tactic:'Initial Access',     count:23, top:'T1566 Phishing' },
    { tactic:'Execution',          count:18, top:'T1059 Command Line' },
    { tactic:'Persistence',        count:11, top:'T1053 Scheduled Task' },
    { tactic:'Privilege Escalation',count:9, top:'T1068 Exploitation' },
    { tactic:'Defense Evasion',    count:15, top:'T1027 Obfuscation' },
    { tactic:'Exfiltration',       count:6,  top:'T1041 C2 Channel' },
  ];

  return (
    <div>
      {/* KPI METRICS */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'12px', marginBottom:'16px' }}>
        {[
          { label:'MTTD (minutes)', value:'4.2', delta:'▼ improved 18%', deltaColor:LOW, color:MED },
          { label:'MTTR (minutes)', value:'34',  delta:'▸ +2 vs last week', deltaColor:HIGH, color:HIGH },
          { label:'False Positive Rate', value:'8.3%', delta:'▼ down 2.1%', deltaColor:LOW, color:LOW },
        ].map((m,i) => (
          <div key={i} className="metric-card" style={{ '--accent-color':m.color }}>
            <div className="metric-label">{m.label}</div>
            <div className="metric-value">{m.value}</div>
            <div className="metric-delta" style={{ color:m.deltaColor }}>{m.delta}</div>
          </div>
        ))}
      </div>

      {/* CHARTS */}
      <div className="grid-2" style={{ marginBottom:'12px' }}>
        <div className="box">
          <div className="box-title">Weekly Alert Trend</div>
          <div style={{ display:'flex', gap:'16px', marginBottom:'8px', fontFamily:'var(--mono)', fontSize:'10px' }}>
            <span><span style={{ color:CRIT }}>■</span> Critical</span>
            <span><span style={{ color:HIGH }}>■</span> High</span>
          </div>
          <div style={{ position:'relative', height:'220px' }}><Line data={weeklyData} options={weeklyOpts} /></div>
        </div>
        <div className="box">
          <div className="box-title">Top Threat Actors</div>
          <div style={{ position:'relative', height:'240px' }}><Bar data={actorsData} options={actorsOpts} /></div>
        </div>
      </div>

      <div className="grid-2">
        <div className="box">
          <div className="box-title">Attack Kill Chain Coverage</div>
          <div style={{ position:'relative', height:'220px' }}><Radar data={radarData} options={radarOpts} /></div>
        </div>
        <div className="box">
          <div className="box-title">MITRE ATT&CK Coverage</div>
          {MITRE.map((m,i) => (
            <div key={i} style={{ marginBottom:'10px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'3px', fontFamily:'var(--mono)', fontSize:'11px' }}>
                <span style={{ color:TEXT }}>{m.tactic}</span>
                <span style={{ color:MED }}>{m.count} detections</span>
              </div>
              <div style={{ height:'3px', background:'#1e2a38', borderRadius:'2px' }}>
                <div style={{ height:'3px', background:MED, width:`${(m.count/23)*100}%`, borderRadius:'2px', transition:'width .5s' }}></div>
              </div>
              <div style={{ fontFamily:'var(--mono)', fontSize:'9px', color:MUTED, marginTop:'2px' }}>{m.top}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
