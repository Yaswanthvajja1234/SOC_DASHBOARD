const Log = require('../models/Log');

const LOG_TEMPLATES = [
  { level:'ERROR', source:'AUTH', host:'SRV-AUTH-01', messages:['Failed SSH login from {ip} - attempt {n}','Multiple failed auth attempts detected from {ip}','Account lockout triggered for user {user}'] },
  { level:'WARN', source:'FIREWALL', host:'FW-EDGE-01', messages:['GeoBlock triggered - inbound from {ip}','Suspicious traffic blocked on port {port}','Rate limit exceeded from {ip}'] },
  { level:'ERROR', source:'IDS', host:'IDS-SENSOR-3', messages:['ET SCAN PortScan detected from {ip}','SQL Injection signature matched - source {ip}','Malware C2 beacon detected - host {host}'] },
  { level:'WARN', source:'ENDPOINT', host:'WKSTN-{n}', messages:['Unusual process execution: powershell -enc {hash}','USB device inserted - unrecognized vendor','Suspicious scheduled task created by {user}'] },
  { level:'INFO', source:'AUTH', host:'DC-PRIMARY', messages:['Kerberos TGS request - {user}@corp.com','Successful login - {user} from {ip}','Password change for {user}@corp.com'] },
  { level:'WARN', source:'APP', host:'PROXY-01', messages:['Malicious URL blocked - user: {user}@corp.com','Data exfil attempt blocked - 2.3GB to {ip}','Phishing link clicked - redirected to sandbox'] },
];

const USERS = ['jsmith','alee','mchen','rjones','bwilson'];
const IPS = ['185.220.101.47','45.33.32.156','192.168.4.22','203.0.113.45','172.16.8.99'];
const PORTS = ['22','3389','1433','3306','8080'];
const HOSTS = ['042','019','101','077','055'];

function randomItem(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function buildMessage(tpl) {
  return tpl
    .replace('{ip}', randomItem(IPS))
    .replace('{user}', randomItem(USERS))
    .replace('{n}', Math.floor(Math.random() * 50 + 1))
    .replace('{port}', randomItem(PORTS))
    .replace('{host}', 'WKSTN-' + randomItem(HOSTS))
    .replace('{hash}', Math.random().toString(36).slice(2, 12).toUpperCase());
}

function startLogSimulator(io) {
  console.log('Log simulator started');
  setInterval(async () => {
    try {
      const template = randomItem(LOG_TEMPLATES);
      const msgTemplate = randomItem(template.messages);
      const host = template.host.replace('{n}', randomItem(HOSTS));

      const logData = {
        level: template.level,
        source: template.source,
        host,
        message: buildMessage(msgTemplate),
        ip: randomItem(IPS),
        timestamp: new Date(),
      };

      const log = new Log(logData);
      await log.save();

      io.to('soc-room').emit('new-log', log);
    } catch (err) {
      // Silently continue if DB not ready
    }
  }, 2000);
}

module.exports = { startLogSimulator };
