# SENTINEL-SOC Dashboard

A full-stack Security Operations Center (SOC) dashboard built with React, Node.js, MongoDB, and Socket.IO.

---

## Project Structure

```
soc-dashboard/
├── backend/
│   ├── models/          # MongoDB schemas (User, Alert, Incident, Log)
│   ├── routes/          # REST API routes
│   ├── middleware/       # JWT authentication
│   ├── utils/           # Log simulator (Socket.IO)
│   ├── config/          # Seed script
│   ├── server.js        # Express + Socket.IO entry
│   └── .env.example     # Environment variables template
└── frontend/
    ├── public/
    └── src/
        ├── pages/       # Dashboard, Alerts, Incidents, LogMonitor, Analytics
        ├── components/  # Layout (topbar + sidebar)
        ├── context/     # AuthContext (JWT)
        ├── utils/       # Socket.IO client
        └── styles/      # globals.css
```

---

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or MongoDB Atlas)

---

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env — set your MONGO_URI and JWT_SECRET
npm run seed        # Creates test users + sample data
npm run dev         # Starts on http://localhost:5000
```

**Default login credentials (after seed):**
| Role           | Email                | Password  |
|----------------|----------------------|-----------|
| Admin          | admin@corp.com       | admin123  |
| Analyst        | analyst@corp.com     | soc123    |
| Senior Analyst | senior@corp.com      | soc456    |

---

### 2. Frontend Setup

```bash
cd frontend
npm install
npm start           # Starts on http://localhost:3000
```

The frontend proxies API calls to `http://localhost:5000` automatically (set in package.json).

---

## API Endpoints

### Auth
| Method | Route              | Description          |
|--------|--------------------|----------------------|
| POST   | /api/auth/login    | Login, returns JWT   |
| GET    | /api/auth/me       | Get current user     |
| POST   | /api/auth/logout   | Logout               |

### Alerts
| Method | Route              | Description          |
|--------|--------------------|----------------------|
| GET    | /api/alerts        | List alerts (filter: severity, status) |
| GET    | /api/alerts/summary| Count by severity/status |
| POST   | /api/alerts        | Create alert         |
| PATCH  | /api/alerts/:id    | Update status/assign |
| DELETE | /api/alerts/:id    | Delete (admin only)  |

### Incidents
| Method | Route              | Description          |
|--------|--------------------|----------------------|
| GET    | /api/incidents     | List incidents       |
| POST   | /api/incidents     | Create incident      |
| PATCH  | /api/incidents/:id | Update / add timeline note |
| DELETE | /api/incidents/:id | Delete               |

### Logs
| Method | Route              | Description          |
|--------|--------------------|----------------------|
| GET    | /api/logs          | Paginated logs       |
| GET    | /api/logs/volume   | Hourly log counts    |

### Analytics
| Method | Route                      | Description      |
|--------|----------------------------|------------------|
| GET    | /api/analytics/overview    | Dashboard KPIs   |
| GET    | /api/analytics/weekly      | 7-day alert trend|
| GET    | /api/analytics/mttd-mttr   | Response times   |

---

## Real-Time (Socket.IO Events)

| Event           | Direction       | Description             |
|-----------------|-----------------|-------------------------|
| `new-alert`     | server → client | New alert created       |
| `alert-updated` | server → client | Alert status changed    |
| `new-incident`  | server → client | New incident created    |
| `incident-updated` | server → client | Incident updated     |
| `new-log`       | server → client | Live log line           |

---

## Tech Stack

| Layer     | Technology                    |
|-----------|-------------------------------|
| Frontend  | React 18, React Router v6     |
| Charts    | Chart.js + react-chartjs-2    |
| Backend   | Node.js, Express              |
| Database  | MongoDB + Mongoose            |
| Auth      | JWT + bcryptjs                |
| Real-time | Socket.IO                     |

---

## Next Steps / Extensions

- Add Wazuh or Elasticsearch integration for real log ingestion
- Add email/Slack alerting on CRITICAL events
- Build PDF incident report export
- Add 2FA for analyst logins
- Deploy with Docker Compose (included below)

---

## Docker Compose (optional)

```yaml
version: '3.8'
services:
  mongo:
    image: mongo:7
    volumes: [mongo_data:/data/db]
    ports: ["27017:27017"]

  backend:
    build: ./backend
    ports: ["5000:5000"]
    environment:
      MONGO_URI: mongodb://mongo:27017/soc-dashboard
      JWT_SECRET: change_me_in_production
    depends_on: [mongo]

  frontend:
    build: ./frontend
    ports: ["3000:80"]
    depends_on: [backend]

volumes:
  mongo_data:
```
