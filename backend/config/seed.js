require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Alert = require('../models/Alert');
const Incident = require('../models/Incident');

const ALERT_TYPES = ['Ransomware Detected','Brute Force - SSH','SQL Injection','Lateral Movement','Phishing URL','Port Scan','DLP Violation','DNS Tunneling','Malware C2','Credential Stuffing'];
const HOSTS = ['WKSTN-042','SRV-AUTH-01','DB-PROD-03','DC-PRIMARY','MAIL-SRV','VPN-GW','PROXY-01'];
const IPS = ['185.220.101.47','45.33.32.156','192.168.4.22','203.0.113.45','10.0.3.15','172.16.8.99'];
const SEVERITIES = ['CRITICAL','HIGH','MEDIUM','LOW'];
const STATUSES = ['NEW','INVESTIGATING','RESOLVED'];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/soc-dashboard');
  console.log('Connected to MongoDB');

  await Promise.all([User.deleteMany(), Alert.deleteMany(), Incident.deleteMany()]);
  console.log('Cleared existing data');

  // Create users
  const users = await User.create([
    { username: 'admin', email: 'admin@corp.com', password: 'admin123', role: 'admin' },
    { username: 'analyst1', email: 'analyst@corp.com', password: 'soc123', role: 'analyst' },
    { username: 'senior1', email: 'senior@corp.com', password: 'soc456', role: 'senior_analyst' },
  ]);
  console.log(`Created ${users.length} users`);

  // Create 50 alerts spread over last 7 days
  const alertDocs = Array.from({ length: 50 }, (_, i) => {
    const daysAgo = Math.floor(Math.random() * 7);
    const hoursAgo = Math.floor(Math.random() * 24);
    const createdAt = new Date(Date.now() - daysAgo * 86400000 - hoursAgo * 3600000);
    const status = STATUSES[Math.floor(Math.random() * STATUSES.length)];
    return {
      severity: SEVERITIES[Math.floor(Math.random() * SEVERITIES.length)],
      type: ALERT_TYPES[Math.floor(Math.random() * ALERT_TYPES.length)],
      sourceIP: IPS[Math.floor(Math.random() * IPS.length)],
      destination: HOSTS[Math.floor(Math.random() * HOSTS.length)],
      description: `Automated detection alert #${i + 1}`,
      status,
      resolvedAt: status === 'RESOLVED' ? new Date() : undefined,
      createdAt,
    };
  });
  const alerts = await Alert.insertMany(alertDocs);
  console.log(`Created ${alerts.length} alerts`);

  // Create 5 incidents
  const incidents = await Incident.create([
    {
      title: 'Ransomware Campaign — Finance Dept',
      description: 'Multiple endpoints in finance dept showing ransomware behavior.',
      severity: 'CRITICAL', status: 'INVESTIGATING',
      assignedTo: users[1]._id, affectedAssets: ['WKSTN-042','WKSTN-019'],
      attackVector: 'Phishing Email → Macro → Ransomware',
      timeline: [{ action: 'Incident created', performedBy: users[0]._id }, { action: 'Assigned to analyst1', performedBy: users[0]._id }]
    },
    {
      title: 'Credential Stuffing — Customer Portal',
      description: 'High volume of failed logins against customer portal.',
      severity: 'HIGH', status: 'INVESTIGATING',
      assignedTo: users[2]._id, affectedAssets: ['WEBAPP-01'],
      attackVector: 'Leaked credentials database',
    },
    {
      title: 'Insider Threat — Unusual Data Exfil',
      description: 'Employee account transferring large files to personal cloud.',
      severity: 'HIGH', status: 'CONTAINED',
      assignedTo: users[1]._id, affectedAssets: ['WKSTN-077'],
    },
    {
      title: 'Misconfigured S3 Bucket Exposed',
      description: 'Public S3 bucket discovered with non-sensitive config files.',
      severity: 'MEDIUM', status: 'RESOLVED',
      assignedTo: users[2]._id, resolvedAt: new Date(),
    },
    {
      title: 'SSH Brute Force — Auth Server',
      description: '42+ failed SSH attempts from single IP.',
      severity: 'HIGH', status: 'NEW',
      affectedAssets: ['SRV-AUTH-01'],
    },
  ]);
  console.log(`Created ${incidents.length} incidents`);

  console.log('\n=== SEED COMPLETE ===');
  console.log('Login credentials:');
  console.log('  Admin:   admin@corp.com     / admin123');
  console.log('  Analyst: analyst@corp.com   / soc123');
  console.log('  Senior:  senior@corp.com    / soc456');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
