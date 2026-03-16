import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const INIT_USERS = [
  { id:'1', username:'admin',    email:'admin@corp.com',   role:'admin',           status:'ACTIVE',   lastLogin:'2024-03-15 14:30', createdAt:'2024-01-10' },
  { id:'2', username:'analyst1', email:'analyst@corp.com', role:'analyst',         status:'ACTIVE',   lastLogin:'2024-03-15 13:55', createdAt:'2024-01-12' },
  { id:'3', username:'senior1',  email:'senior@corp.com',  role:'senior_analyst',  status:'ACTIVE',   lastLogin:'2024-03-15 12:10', createdAt:'2024-01-15' },
  { id:'4', username:'j.torres', email:'j.torres@corp.com',role:'analyst',         status:'ACTIVE',   lastLogin:'2024-03-15 11:40', createdAt:'2024-01-20' },
  { id:'5', username:'a.patel',  email:'a.patel@corp.com', role:'analyst',         status:'ACTIVE',   lastLogin:'2024-03-14 17:22', createdAt:'2024-01-22' },
  { id:'6', username:'m.chen',   email:'m.chen@corp.com',  role:'senior_analyst',  status:'ACTIVE',   lastLogin:'2024-03-14 16:05', createdAt:'2024-02-01' },
  { id:'7', username:'r.okonkwo',email:'r.ok@corp.com',    role:'analyst',         status:'ACTIVE',   lastLogin:'2024-03-13 09:30', createdAt:'2024-02-05' },
  { id:'8', username:'s.kim',    email:'s.kim@corp.com',   role:'analyst',         status:'INACTIVE', lastLogin:'2024-03-10 14:00', createdAt:'2024-02-10' },
];

const ROLE_COLORS  = { admin:'var(--accent2)', senior_analyst:'var(--accent4)', analyst:'var(--accent)' };
const ROLE_LABELS  = { admin:'ADMIN', senior_analyst:'SENIOR ANALYST', analyst:'ANALYST' };
const STATUS_COLORS = { ACTIVE:'var(--accent3)', INACTIVE:'var(--muted)' };

export default function UserManagement() {
  const { user: currentUser } = useAuth();
  const isAdmin = currentUser?.role === 'admin';

  const [users, setUsers]       = useState(INIT_USERS);
  const [showForm, setShowForm] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [search, setSearch]     = useState('');
  const [newUser, setNewUser]   = useState({ username:'', email:'', password:'', role:'analyst' });
  const [pwdErr, setPwdErr]     = useState('');
  const [saved, setSaved]       = useState('');

  const displayed = users.filter(u =>
    u.username.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const createUser = () => {
    if (!newUser.username || !newUser.email || !newUser.password) { setPwdErr('All fields required.'); return; }
    if (newUser.password.length < 6) { setPwdErr('Password must be at least 6 characters.'); return; }
    if (users.find(u => u.email === newUser.email)) { setPwdErr('Email already exists.'); return; }
    const fresh = { id: Date.now().toString(), ...newUser, status:'ACTIVE', lastLogin:'Never', createdAt: new Date().toISOString().split('T')[0] };
    setUsers(prev => [fresh, ...prev]);
    setNewUser({ username:'', email:'', password:'', role:'analyst' });
    setPwdErr(''); setShowForm(false);
    flash('User created successfully');
  };

  const toggleStatus = (id) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, status: u.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' } : u));
    flash('User status updated');
  };

  const deleteUser = (id) => {
    if (!window.confirm('Delete this user account?')) return;
    setUsers(prev => prev.filter(u => u.id !== id));
    flash('User deleted');
  };

  const saveEdit = () => {
    setUsers(prev => prev.map(u => u.id === editUser.id ? { ...u, role: editUser.role, username: editUser.username } : u));
    setEditUser(null);
    flash('User updated successfully');
  };

  const flash = (msg) => { setSaved(msg); setTimeout(() => setSaved(''), 3000); };

  const inp = { width:'100%', background:'#080b10', border:'1px solid var(--border)', color:'var(--text)', fontFamily:'var(--mono)', fontSize:'12px', padding:'8px 10px', outline:'none', marginBottom:'12px' };
  const lbl = { display:'block', fontFamily:'var(--mono)', fontSize:'10px', color:'var(--accent)', letterSpacing:'2px', marginBottom:'4px' };

  const roleCounts = { admin: users.filter(u=>u.role==='admin').length, senior_analyst: users.filter(u=>u.role==='senior_analyst').length, analyst: users.filter(u=>u.role==='analyst').length };
  const activeCnt  = users.filter(u=>u.status==='ACTIVE').length;

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'12px' }}>
        <span className="section-title">👤 User Management</span>
        {isAdmin && <button className="btn btn-accent" onClick={() => setShowForm(v=>!v)}>+ CREATE USER</button>}
      </div>

      {/* STATS */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'12px', marginBottom:'16px' }}>
        {[
          { label:'Total Users',     value: users.length,            color:'var(--accent)'  },
          { label:'Active',          value: activeCnt,               color:'var(--accent3)' },
          { label:'Admins',          value: roleCounts.admin,        color:'var(--accent2)' },
          { label:'Senior Analysts', value: roleCounts.senior_analyst,color:'var(--accent4)'},
        ].map((m,i) => (
          <div key={i} className="metric-card" style={{ '--accent-color': m.color }}>
            <div className="metric-label">{m.label}</div>
            <div className="metric-value" style={{ fontSize:'24px' }}>{m.value}</div>
          </div>
        ))}
      </div>

      {/* FLASH MESSAGE */}
      {saved && (
        <div style={{ background:'rgba(57,255,106,.1)', border:'1px solid var(--accent3)', padding:'8px 14px', fontFamily:'var(--mono)', fontSize:'11px', color:'var(--accent3)', marginBottom:'12px' }}>
          ✓ {saved}
        </div>
      )}

      {/* CREATE USER FORM */}
      {showForm && (
        <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderLeft:'3px solid var(--accent)', padding:'18px', marginBottom:'16px' }}>
          <div className="box-title" style={{ marginBottom:'14px' }}>CREATE NEW USER ACCOUNT</div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' }}>
            <div>
              <label style={lbl}>USERNAME</label>
              <input style={inp} value={newUser.username} onChange={e=>setNewUser({...newUser,username:e.target.value})} placeholder="e.g. j.smith" />
            </div>
            <div>
              <label style={lbl}>EMAIL</label>
              <input style={inp} type="email" value={newUser.email} onChange={e=>setNewUser({...newUser,email:e.target.value})} placeholder="j.smith@corp.com" />
            </div>
            <div>
              <label style={lbl}>PASSWORD</label>
              <input style={inp} type="password" value={newUser.password} onChange={e=>setNewUser({...newUser,password:e.target.value})} placeholder="Min 6 characters" />
            </div>
            <div>
              <label style={lbl}>ROLE</label>
              <select style={{...inp,cursor:'pointer'}} value={newUser.role} onChange={e=>setNewUser({...newUser,role:e.target.value})}>
                <option value="analyst">Analyst</option>
                <option value="senior_analyst">Senior Analyst</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
          </div>
          {pwdErr && <div style={{ fontFamily:'var(--mono)', fontSize:'11px', color:'var(--accent2)', marginBottom:'10px' }}>⚠ {pwdErr}</div>}
          <div style={{ display:'flex', gap:'8px' }}>
            <button className="btn btn-accent" onClick={createUser}>CREATE ACCOUNT</button>
            <button className="btn btn-muted" onClick={() => { setShowForm(false); setPwdErr(''); }}>CANCEL</button>
          </div>
        </div>
      )}

      {/* EDIT USER MODAL */}
      {editUser && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.75)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000 }}>
          <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderTop:'2px solid var(--accent4)', padding:'28px', width:'400px' }}>
            <div style={{ fontFamily:'var(--mono)', fontSize:'11px', color:'var(--accent4)', letterSpacing:'3px', marginBottom:'20px' }}>EDIT USER — {editUser.email}</div>
            <label style={lbl}>USERNAME</label>
            <input style={inp} value={editUser.username} onChange={e=>setEditUser({...editUser,username:e.target.value})} />
            <label style={lbl}>ROLE</label>
            <select style={{...inp,cursor:'pointer'}} value={editUser.role} onChange={e=>setEditUser({...editUser,role:e.target.value})}>
              <option value="analyst">Analyst</option>
              <option value="senior_analyst">Senior Analyst</option>
              <option value="admin">Administrator</option>
            </select>
            <div style={{ display:'flex', gap:'8px' }}>
              <button className="btn btn-accent" onClick={saveEdit}>SAVE CHANGES</button>
              <button className="btn btn-muted" onClick={() => setEditUser(null)}>CANCEL</button>
            </div>
          </div>
        </div>
      )}

      {/* SEARCH */}
      <div style={{ marginBottom:'12px' }}>
        <input style={{ ...inp, marginBottom:0, width:'320px' }} value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by username or email..." />
      </div>

      {/* USERS TABLE */}
      <table>
        <thead>
          <tr><th>USERNAME</th><th>EMAIL</th><th>ROLE</th><th>STATUS</th><th>LAST LOGIN</th><th>CREATED</th><th>ACTIONS</th></tr>
        </thead>
        <tbody>
          {displayed.map(u => (
            <tr key={u.id}>
              <td style={{ fontWeight:600, color:'#eaf6ff' }}>{u.username}</td>
              <td style={{ fontFamily:'var(--mono)', fontSize:'11px', color:'var(--accent)' }}>{u.email}</td>
              <td>
                <span style={{ fontFamily:'var(--mono)', fontSize:'10px', padding:'2px 8px', border:`1px solid ${ROLE_COLORS[u.role]}`, color:ROLE_COLORS[u.role], background:`${ROLE_COLORS[u.role]}15` }}>
                  {ROLE_LABELS[u.role]}
                </span>
              </td>
              <td>
                <span style={{ fontFamily:'var(--mono)', fontSize:'10px', color:STATUS_COLORS[u.status] }}>
                  {u.status === 'ACTIVE' ? '● ACTIVE' : '○ INACTIVE'}
                </span>
              </td>
              <td style={{ fontFamily:'var(--mono)', fontSize:'11px', color:'var(--muted)' }}>{u.lastLogin}</td>
              <td style={{ fontFamily:'var(--mono)', fontSize:'11px', color:'var(--muted)' }}>{u.createdAt}</td>
              <td>
                {isAdmin ? (
                  <div style={{ display:'flex', gap:'6px' }}>
                    <button className="btn btn-muted" style={{ fontSize:'9px', padding:'2px 8px' }} onClick={() => setEditUser(u)}>EDIT</button>
                    <button className={`btn ${u.status==='ACTIVE'?'btn-danger':'btn-success'}`} style={{ fontSize:'9px', padding:'2px 8px' }} onClick={() => toggleStatus(u.id)}>
                      {u.status==='ACTIVE'?'DISABLE':'ENABLE'}
                    </button>
                    {u.id !== '1' && (
                      <button className="btn btn-danger" style={{ fontSize:'9px', padding:'2px 8px' }} onClick={() => deleteUser(u.id)}>DELETE</button>
                    )}
                  </div>
                ) : (
                  <span style={{ fontFamily:'var(--mono)', fontSize:'10px', color:'var(--muted)' }}>READ ONLY</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {!isAdmin && (
        <div style={{ fontFamily:'var(--mono)', fontSize:'10px', color:'var(--muted)', marginTop:'14px', padding:'10px', border:'1px solid var(--border)', background:'var(--bg2)' }}>
          ⚠ You need Administrator role to create or modify user accounts.
        </div>
      )}
    </div>
  );
}
