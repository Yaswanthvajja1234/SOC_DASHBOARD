import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const SEV_COLORS = { CRITICAL:'#ff3b6b', HIGH:'#ffa500', MEDIUM:'#00e5ff', LOW:'#39ff6a' };
const SEV_CLASS  = { CRITICAL:'sev-crit', HIGH:'sev-high', MEDIUM:'sev-med', LOW:'sev-low' };

const DEMO_ANALYSTS = [
  'J. Torres', 'A. Patel', 'M. Chen', 'R. Okonkwo', 'S. Kim',
  'D. Rivera', 'L. Nguyen', 'B. Wilson', 'F. Hassan', 'C. Martins'
];

const BASE_INCIDENTS = [
  { _id:'1',  incidentId:'INC-2024-0901', title:'Ransomware Outbreak — Finance Department',        severity:'CRITICAL', status:'NEW',          assignedTo:null,         description:'Multiple endpoints in finance showing ransomware behavior. Files being encrypted. Possible LockBit 3.0 variant detected by EDR sensor.', affectedAssets:['WKSTN-042','WKSTN-019','WKSTN-055'], attackVector:'Phishing Email → Malicious Macro → LockBit Loader', createdAt:'2024-03-15T14:32:00' },
  { _id:'2',  incidentId:'INC-2024-0900', title:'APT29 Lateral Movement Detected',                 severity:'CRITICAL', status:'INVESTIGATING', assignedTo:'J. Torres',  description:'Indicators consistent with APT29. Lateral movement observed across 3 segments using stolen Kerberos tickets (Pass-the-Ticket).', affectedAssets:['DC-PRIMARY','SRV-AUTH-01','WKSTN-101'], attackVector:'Spear Phishing → Credential Dump → Pass-the-Ticket', createdAt:'2024-03-15T13:10:00' },
  { _id:'3',  incidentId:'INC-2024-0899', title:'Credential Stuffing — Customer Portal',           severity:'HIGH',     status:'ASSIGNED',     assignedTo:'A. Patel',   description:'23 source IPs launching coordinated login attempts. ~4,200 accounts targeted. 37 successful logins from leaked credential database.', affectedAssets:['WEBAPP-PORTAL-01','AUTH-DB-02'], attackVector:'Leaked credential database — combo list attack', createdAt:'2024-03-15T12:45:00' },
  { _id:'4',  incidentId:'INC-2024-0898', title:'Insider Threat — Mass Data Exfiltration',         severity:'HIGH',     status:'CONTAINED',    assignedTo:'M. Chen',    description:'Employee jsmith transferred 4.2GB of sensitive customer PII to personal Google Drive. DLP triggered. Account suspended.', affectedAssets:['WKSTN-077','DLP-SENSOR-02'], attackVector:'Authorized access abuse — cloud upload via browser', createdAt:'2024-03-15T11:20:00' },
  { _id:'5',  incidentId:'INC-2024-0897', title:'Zero-Day Exploit — Apache Web Server',            severity:'CRITICAL', status:'ESCALATED',    assignedTo:'R. Okonkwo', description:'Active exploitation of CVE-2024-XXXX on public-facing Apache server. Remote code execution confirmed. Attacker dropped webshell.', affectedAssets:['WEB-SRV-PROD-01','NGINX-LB-01'], attackVector:'CVE-2024-XXXX Apache HTTP Server RCE', createdAt:'2024-03-15T10:55:00' },
  { _id:'6',  incidentId:'INC-2024-0896', title:'SSH Brute Force — Authentication Server',         severity:'HIGH',     status:'NEW',          assignedTo:null,         description:'Over 8,000 SSH login attempts from IP 45.33.32.156 over 2 hours. Geolocation: Russia. Automated Hydra signature detected.', affectedAssets:['SRV-AUTH-01'], attackVector:'Automated brute force — Hydra tool', createdAt:'2024-03-15T10:30:00' },
  { _id:'7',  incidentId:'INC-2024-0895', title:'SQL Injection — Production Database',             severity:'HIGH',     status:'ASSIGNED',     assignedTo:'S. Kim',     description:"WAF detected SQL injection attempts against /api/users endpoint. Payload: ' OR 1=1 UNION SELECT. 142 requests from same source.", affectedAssets:['DB-PROD-03','API-GW-01'], attackVector:'SQL Injection via REST API endpoint', createdAt:'2024-03-15T09:44:00' },
  { _id:'8',  incidentId:'INC-2024-0894', title:'DNS Tunneling — C2 Communication',                severity:'HIGH',     status:'CONTAINED',    assignedTo:'D. Rivera',  description:'Endpoint WKSTN-088 making high-frequency DNS queries to suspicious domain. Pattern consistent with DNS tunneling for C2. Host quarantined.', affectedAssets:['WKSTN-088','DNS-SRV-01'], attackVector:'Malware C2 over DNS tunneling protocol', createdAt:'2024-03-15T09:10:00' },
  { _id:'9',  incidentId:'INC-2024-0893', title:'Phishing Campaign — HR Department',               severity:'MEDIUM',   status:'RESOLVED',     assignedTo:'L. Nguyen',  description:'Targeted spear-phishing emails sent to 14 HR employees impersonating CEO. 2 users clicked malicious link. Credentials reset.', affectedAssets:['MAIL-SRV','WKSTN-031','WKSTN-044'], attackVector:'CEO impersonation spear-phishing via email', createdAt:'2024-03-15T08:30:00' },
  { _id:'10', incidentId:'INC-2024-0892', title:'Misconfigured AWS S3 Bucket — PII Exposed',       severity:'HIGH',     status:'RESOLVED',     assignedTo:'B. Wilson',  description:'Public S3 bucket containing employee PII (names, SSNs, salary) discovered. Bucket locked. Breach notification team alerted.', affectedAssets:['AWS-S3-HR-BACKUP'], attackVector:'Cloud misconfiguration — public bucket ACL', createdAt:'2024-03-14T16:00:00' },
  { _id:'11', incidentId:'INC-2024-0891', title:'Privilege Escalation — Domain Admin Takeover',    severity:'CRITICAL', status:'ESCALATED',    assignedTo:'J. Torres',  description:'Non-privileged service account granted Domain Admin rights at 02:14 AM. No change ticket found. Possible Kerberoasting attack.', affectedAssets:['DC-PRIMARY','SRV-MGMT-01'], attackVector:'Kerberoasting → weak service account password crack', createdAt:'2024-03-14T14:14:00' },
  { _id:'12', incidentId:'INC-2024-0890', title:'Emotet Banking Trojan — Workstation Infection',   severity:'HIGH',     status:'CONTAINED',    assignedTo:'F. Hassan',  description:'Emotet banking trojan detected on WKSTN-099 with TrickBot secondary payload. Host quarantined, memory dump acquired for forensics.', affectedAssets:['WKSTN-099'], attackVector:'Malspam attachment — Excel macro dropper', createdAt:'2024-03-14T11:30:00' },
  { _id:'13', incidentId:'INC-2024-0889', title:'DDoS Attack — External Web Services',             severity:'HIGH',     status:'RESOLVED',     assignedTo:'C. Martins', description:'SYN flood attack targeting port 443 of external load balancer. Peak 42Gbps. ISP null-routed attacker IPs. Services restored in 34 min.', affectedAssets:['LB-EXTERNAL-01','CDN-EDGE-03'], attackVector:'SYN flood DDoS — botnet origin', createdAt:'2024-03-14T09:00:00' },
  { _id:'14', incidentId:'INC-2024-0888', title:'Unauthorized VPN Access — Impossible Travel',     severity:'MEDIUM',   status:'RESOLVED',     assignedTo:'A. Patel',   description:'User mlee logged into VPN from Romania at 3:22 AM. Last login was New York 4 hours prior. Account locked pending investigation.', affectedAssets:['VPN-GW-01'], attackVector:'Compromised credentials — impossible travel detected', createdAt:'2024-03-14T03:22:00' },
  { _id:'15', incidentId:'INC-2024-0887', title:'Log4Shell Exploitation Attempt',                  severity:'HIGH',     status:'RESOLVED',     assignedTo:'R. Okonkwo', description:'IDS detected Log4Shell exploitation string in HTTP headers against internal Java application. Patched. No successful exploitation confirmed.', affectedAssets:['APP-SRV-JAVA-02'], attackVector:'CVE-2021-44228 Log4Shell via HTTP header injection', createdAt:'2024-03-13T15:40:00' },
  { _id:'16', incidentId:'INC-2024-0886', title:'Supply Chain Attack — Malicious NPM Package',    severity:'CRITICAL', status:'ASSIGNED',     assignedTo:'S. Kim',     description:'NPM dependency found to contain obfuscated backdoor in v2.3.1. Package used in 3 internal apps. Code audit and incident containment initiated.', affectedAssets:['WEBAPP-PORTAL-01','API-GW-01','MICROSERVICE-AUTH'], attackVector:'Malicious NPM package — supply chain compromise', createdAt:'2024-03-13T12:00:00' },
  { _id:'17', incidentId:'INC-2024-0885', title:'Certificate Spoofing — Internal PKI Compromise',  severity:'MEDIUM',   status:'CONTAINED',    assignedTo:'D. Rivera',  description:'Rogue certificate issued by compromised intermediate CA used in MitM attack on internal API traffic. CA revoked, CRL updated.', affectedAssets:['PKI-CA-02','API-INTERNAL-01'], attackVector:'Compromised intermediate CA — certificate spoofing', createdAt:'2024-03-13T09:15:00' },
  { _id:'18', incidentId:'INC-2024-0884', title:'Cryptominer Deployed — Cloud Infrastructure',     severity:'MEDIUM',   status:'RESOLVED',     assignedTo:'L. Nguyen',  description:'XMRig cryptominer on 4 AWS EC2 instances after IAM key leaked via GitHub. Instances terminated, IAM rotated, billing spike $4,200.', affectedAssets:['AWS-EC2-PROD-07','AWS-EC2-PROD-08','AWS-EC2-DEV-02'], attackVector:'Leaked IAM credentials via public GitHub commit', createdAt:'2024-03-12T17:30:00' },
  { _id:'19', incidentId:'INC-2024-0883', title:'WAF Bypass — XSS Session Hijacking',              severity:'MEDIUM',   status:'ASSIGNED',     assignedTo:'B. Wilson',  description:'Attacker bypassed WAF using Unicode encoding to exploit XSS in search field. Session tokens potentially harvested. Patch deployed.', affectedAssets:['WEBAPP-PORTAL-01','WAF-01'], attackVector:'XSS via Unicode WAF bypass — session hijacking', createdAt:'2024-03-12T14:00:00' },
  { _id:'20', incidentId:'INC-2024-0882', title:'Rogue Access Point — Evil Twin WiFi Attack',      severity:'MEDIUM',   status:'RESOLVED',     assignedTo:'F. Hassan',  description:'Unauthorized WiFi AP broadcasting corporate SSID on Floor 3. Evil twin attack confirmed. Rogue device located and physically removed.', affectedAssets:['WIRELESS-INFRA-FLOOR3'], attackVector:'Evil twin rogue access point — WiFi credential harvest', createdAt:'2024-03-12T10:45:00' },
  { _id:'21', incidentId:'INC-2024-0881', title:'Active Directory Password Spray Attack',          severity:'HIGH',     status:'NEW',          assignedTo:null,         description:'Low-and-slow password spray detected — 1 attempt per account per 30 min from rotating IPs. 12 accounts compromised. Forced password reset.', affectedAssets:['DC-PRIMARY','DC-SECONDARY'], attackVector:'Password spraying — rotating IP evasion technique', createdAt:'2024-03-12T08:00:00' },
  { _id:'22', incidentId:'INC-2024-0880', title:'Privileged Access Abuse — Payroll Data',         severity:'MEDIUM',   status:'CONTAINED',    assignedTo:'C. Martins', description:'IT support user accessed 1,400 payroll records outside job role. UEBA flagged anomaly. Privilege audit initiated across IT department.', affectedAssets:['FILE-SRV-HR-01','PAYROLL-DB-01'], attackVector:'Insider access abuse — privilege misuse', createdAt:'2024-03-11T13:30:00' },
];

const STATUS_FLOW = {
  NEW:       { next:'ASSIGNED',  nextLabel:'ASSIGN',        nextClass:'btn-accent'  },
  ASSIGNED:  { next:'ESCALATED', nextLabel:'ESCALATE',      nextClass:'btn-danger'  },
  ESCALATED: { next:'CONTAINED', nextLabel:'CONTAIN',       nextClass:'btn-accent'  },
  CONTAINED: { next:'RESOLVED',  nextLabel:'MARK RESOLVED', nextClass:'btn-success' },
  RESOLVED:  { next: null },
  CLOSED:    { next: null },
};

const STATUS_COLORS = {
  NEW:'st-new', ASSIGNED:'st-inv', ESCALATED:'st-new',
  CONTAINED:'st-con', RESOLVED:'st-res', CLOSED:'st-res',
};

export default function Incidents() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin' || user?.role === 'senior_analyst';

  const [incidents, setIncidents]     = useState([]);
  const [showForm, setShowForm]       = useState(false);
  const [filterSev, setFilterSev]     = useState('ALL');
  const [filterSt, setFilterSt]       = useState('ALL');
  const [assignModal, setAssignModal] = useState(null);
  const [assignName, setAssignName]   = useState('');
  const [newInc, setNewInc]           = useState({ title:'', severity:'HIGH', description:'', affectedAssets:'', attackVector:'' });

  useEffect(() => {
    axios.get('/api/incidents')
      .then(res => setIncidents(res.data?.length ? res.data : BASE_INCIDENTS))
      .catch(() => setIncidents(BASE_INCIDENTS));
  }, []);

  const advanceStatus = (id) => {
    const inc = incidents.find(i => i._id === id);
    if (!inc) return;
    const flow = STATUS_FLOW[inc.status];
    if (!flow?.next) return;
    if (flow.next === 'ASSIGNED') { setAssignModal(id); return; }
    setIncidents(prev => prev.map(i => i._id === id ? { ...i, status: flow.next } : i));
    axios.patch(`/api/incidents/${id}`, { status: flow.next }).catch(() => {});
  };

  const confirmAssign = (id) => {
    const name = assignName.trim() || DEMO_ANALYSTS[Math.floor(Math.random() * DEMO_ANALYSTS.length)];
    setIncidents(prev => prev.map(i => i._id === id ? { ...i, status:'ASSIGNED', assignedTo: name } : i));
    setAssignModal(null); setAssignName('');
  };

  const quickResolve = (id) => {
    setIncidents(prev => prev.map(i => i._id === id ? { ...i, status:'RESOLVED' } : i));
    axios.patch(`/api/incidents/${id}`, { status:'RESOLVED' }).catch(() => {});
  };

  const quickEscalate = (id) => {
    setIncidents(prev => prev.map(i => i._id === id ? { ...i, status:'ESCALATED' } : i));
    axios.patch(`/api/incidents/${id}`, { status:'ESCALATED' }).catch(() => {});
  };

  const createIncident = () => {
    if (!newInc.title.trim()) return;
    const num = String(incidents.length + 880).padStart(4,'0');
    const fresh = { _id: Date.now().toString(), incidentId:`INC-2024-${num}`, ...newInc,
      affectedAssets: newInc.affectedAssets.split(',').map(s=>s.trim()).filter(Boolean),
      status:'NEW', assignedTo:null, createdAt: new Date().toISOString() };
    setIncidents(prev => [fresh, ...prev]);
    setShowForm(false);
    setNewInc({ title:'', severity:'HIGH', description:'', affectedAssets:'', attackVector:'' });
    axios.post('/api/incidents', fresh).catch(() => {});
  };

  const displayed = incidents.filter(i =>
    (filterSev === 'ALL' || i.severity === filterSev) &&
    (filterSt  === 'ALL' || i.status   === filterSt)
  );

  const inp = { width:'100%', background:'#080b10', border:'1px solid var(--border)', color:'var(--text)', fontFamily:'var(--mono)', fontSize:'12px', padding:'8px 10px', outline:'none', marginBottom:'12px' };
  const lbl = { display:'block', fontFamily:'var(--mono)', fontSize:'10px', color:'var(--accent)', letterSpacing:'2px', marginBottom:'4px' };

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'12px' }}>
        <span className="section-title">🛡 Incident Response Center</span>
        <div style={{ display:'flex', gap:'8px', alignItems:'center' }}>
          <span style={{ fontFamily:'var(--mono)', fontSize:'10px', color:'var(--muted)' }}>{displayed.length} / {incidents.length} incidents</span>
          <button className="btn btn-danger" onClick={() => setShowForm(v => !v)}>+ NEW INCIDENT</button>
        </div>
      </div>

      {/* STATUS STAT BARS */}
      <div style={{ display:'flex', gap:'8px', marginBottom:'14px', flexWrap:'wrap' }}>
        {['NEW','ASSIGNED','ESCALATED','CONTAINED','RESOLVED'].map(s => {
          const count = incidents.filter(i => i.status === s).length;
          const colors = { NEW:'var(--accent2)', ASSIGNED:'var(--accent4)', ESCALATED:'#ff6b35', CONTAINED:'var(--accent)', RESOLVED:'var(--accent3)' };
          return (
            <div key={s} onClick={() => setFilterSt(prev => prev === s ? 'ALL' : s)}
              style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderTop:`2px solid ${colors[s]}`, padding:'8px 16px', cursor:'pointer', opacity: filterSt === s || filterSt === 'ALL' ? 1 : 0.4, transition:'opacity .2s', minWidth:'90px' }}>
              <div style={{ fontFamily:'var(--mono)', fontSize:'9px', color:'var(--muted)', letterSpacing:'2px' }}>{s}</div>
              <div style={{ fontSize:'22px', fontWeight:600, color:'#eaf6ff' }}>{count}</div>
            </div>
          );
        })}
      </div>

      {/* SEVERITY FILTERS */}
      <div className="filter-row">
        {['ALL','CRITICAL','HIGH','MEDIUM','LOW'].map(s => (
          <button key={s} className={`filter-btn ${filterSev===s?'active':''}`} onClick={() => setFilterSev(s)}>{s}</button>
        ))}
      </div>

      {/* NEW INCIDENT FORM */}
      {showForm && (
        <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderLeft:'3px solid var(--accent2)', padding:'18px', marginBottom:'16px' }}>
          <div className="box-title" style={{ marginBottom:'14px' }}>CREATE NEW INCIDENT</div>
          <label style={lbl}>INCIDENT TITLE</label>
          <input style={inp} value={newInc.title} onChange={e=>setNewInc({...newInc,title:e.target.value})} placeholder="e.g. Ransomware detected on endpoint cluster..." />
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' }}>
            <div>
              <label style={lbl}>SEVERITY</label>
              <select style={{...inp,cursor:'pointer'}} value={newInc.severity} onChange={e=>setNewInc({...newInc,severity:e.target.value})}>
                <option>CRITICAL</option><option>HIGH</option><option>MEDIUM</option><option>LOW</option>
              </select>
            </div>
            <div>
              <label style={lbl}>AFFECTED ASSETS</label>
              <input style={inp} value={newInc.affectedAssets} onChange={e=>setNewInc({...newInc,affectedAssets:e.target.value})} placeholder="WKSTN-042, SRV-01, DB-03" />
            </div>
          </div>
          <label style={lbl}>ATTACK VECTOR</label>
          <input style={inp} value={newInc.attackVector} onChange={e=>setNewInc({...newInc,attackVector:e.target.value})} placeholder="e.g. Phishing Email → Macro → Ransomware Dropper" />
          <label style={lbl}>DESCRIPTION</label>
          <textarea style={{...inp,height:'80px',resize:'vertical'}} value={newInc.description} onChange={e=>setNewInc({...newInc,description:e.target.value})} placeholder="Describe what happened, indicators of compromise, initial impact..." />
          <div style={{ display:'flex', gap:'8px' }}>
            <button className="btn btn-danger" onClick={createIncident}>CREATE INCIDENT</button>
            <button className="btn btn-muted" onClick={() => setShowForm(false)}>CANCEL</button>
          </div>
        </div>
      )}

      {/* ASSIGN MODAL */}
      {assignModal && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.75)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000 }}>
          <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderTop:'2px solid var(--accent)', padding:'28px', width:'380px' }}>
            <div style={{ fontFamily:'var(--mono)', fontSize:'11px', color:'var(--accent)', letterSpacing:'3px', marginBottom:'20px' }}>ASSIGN ANALYST TO INCIDENT</div>
            <label style={lbl}>SELECT OR TYPE ANALYST NAME</label>
            <input style={{...inp, marginBottom:'8px'}} value={assignName} onChange={e=>setAssignName(e.target.value)} placeholder="Type name or pick below..." list="analyst-datalist" autoFocus />
            <datalist id="analyst-datalist">
              {DEMO_ANALYSTS.map(a => <option key={a} value={a} />)}
            </datalist>
            <div style={{ display:'flex', gap:'8px', flexWrap:'wrap', marginBottom:'16px' }}>
              {DEMO_ANALYSTS.map(a => (
                <button key={a} className="filter-btn" style={{ fontSize:'10px', padding:'3px 8px' }} onClick={() => setAssignName(a)}>{a}</button>
              ))}
            </div>
            <div style={{ display:'flex', gap:'8px' }}>
              <button className="btn btn-accent" onClick={() => confirmAssign(assignModal)}>CONFIRM ASSIGN</button>
              <button className="btn btn-muted" onClick={() => { setAssignModal(null); setAssignName(''); }}>CANCEL</button>
            </div>
          </div>
        </div>
      )}

      {/* INCIDENT CARDS */}
      {displayed.map(inc => {
        const flow = STATUS_FLOW[inc.status] || {};
        return (
          <div key={inc._id} className="incident-card" style={{ '--sev-color': SEV_COLORS[inc.severity] }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'8px' }}>
              <div>
                <div style={{ fontFamily:'var(--mono)', fontSize:'10px', color:'var(--muted)', marginBottom:'3px' }}>{inc.incidentId}</div>
                <div style={{ fontSize:'15px', fontWeight:600, color:'#eaf6ff' }}>{inc.title}</div>
              </div>
              <div style={{ display:'flex', gap:'8px', flexShrink:0, alignItems:'center' }}>
                <span className={`status-badge ${STATUS_COLORS[inc.status] || 'st-new'}`}>{inc.status}</span>
                <span className={`sev ${SEV_CLASS[inc.severity]}`}>{inc.severity}</span>
              </div>
            </div>

            <div style={{ fontFamily:'var(--mono)', fontSize:'10px', color:'var(--muted)', marginBottom:'8px', display:'flex', gap:'16px', flexWrap:'wrap' }}>
              <span>⏱ {new Date(inc.createdAt).toLocaleString()}</span>
              {inc.assignedTo && <span>👤 {typeof inc.assignedTo === 'object' ? inc.assignedTo.username : inc.assignedTo}</span>}
              {inc.attackVector && <span style={{ color:'var(--accent4)' }}>⚡ {inc.attackVector}</span>}
            </div>

            {inc.description && (
              <div style={{ fontSize:'12px', color:'var(--muted)', marginBottom:'8px', lineHeight:1.6 }}>{inc.description}</div>
            )}

            {inc.affectedAssets?.length > 0 && (
              <div style={{ display:'flex', gap:'6px', flexWrap:'wrap', marginBottom:'10px' }}>
                {inc.affectedAssets.map(a => (
                  <span key={a} style={{ fontFamily:'var(--mono)', fontSize:'10px', padding:'2px 8px', border:'1px solid var(--border)', color:'var(--accent)' }}>{a}</span>
                ))}
              </div>
            )}

            {/* ACTION BUTTONS */}
            <div style={{ display:'flex', gap:'8px', flexWrap:'wrap', marginTop:'10px', paddingTop:'10px', borderTop:'1px solid rgba(30,42,56,.8)' }}>
              {flow.next ? (
                <>
                  {/* Primary next-step button */}
                  <button className={`btn ${flow.nextClass}`} onClick={() => advanceStatus(inc._id)}>
                    {flow.nextLabel}
                  </button>

                  {/* Always show Escalate when in NEW or ASSIGNED */}
                  {(inc.status === 'NEW' || inc.status === 'ASSIGNED') && (
                    <button className="btn btn-danger" onClick={() => quickEscalate(inc._id)}>ESCALATE</button>
                  )}

                  {/* Always show Mark Resolved on any open incident */}
                  {inc.status !== 'RESOLVED' && inc.status !== 'CLOSED' && (
                    <button className="btn btn-success" onClick={() => quickResolve(inc._id)}>MARK RESOLVED</button>
                  )}

                  {/* Admin force close */}
                  {isAdmin && (
                    <button className="btn btn-muted" onClick={() => setIncidents(prev => prev.map(i => i._id === inc._id ? {...i,status:'CLOSED'} : i))}>
                      CLOSE
                    </button>
                  )}
                </>
              ) : (
                <span style={{ fontFamily:'var(--mono)', fontSize:'10px', color:'var(--accent3)' }}>✓ INCIDENT CLOSED</span>
              )}
            </div>
          </div>
        );
      })}

      {displayed.length === 0 && (
        <div style={{ fontFamily:'var(--mono)', fontSize:'11px', color:'var(--muted)', padding:'40px', textAlign:'center', background:'var(--bg2)', border:'1px solid var(--border)' }}>
          NO INCIDENTS MATCH CURRENT FILTERS
        </div>
      )}
    </div>
  );
}
