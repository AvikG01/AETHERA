# HospitalRun Architecture & System Workflows

Welcome to the comprehensive architecture and workflow documentation for the HospitalRun ecosystem. This documentation provides a deep technical breakdown of the **Frontend**, **Backend**, and **Database** subsystems, along with end-to-end clinical and operational lifecycles.

---

## 🏗️ System Architecture Overview

HospitalRun is built upon an **offline-first, multi-master replication architecture**. Rather than having the browser directly issue transactional SQL queries over a persistent network connection, the application persists all data locally in the client and continuously synchronizes with a centralized database over HTTP.

```mermaid
flowchart TB
    subgraph Client["Frontend Client (Browser - Port 3000)"]
        UI["React 17 UI & HospitalRun Shell\n(React Router + React Bootstrap)"]
        Store["Redux Toolkit Store\n(State, Permissions, Slices)"]
        Query["React Query Cache\n(Async Data Fetching)"]
        Repo["Repository Layer\n(PatientRepo, AppointmentRepo, etc.)"]
        LocalPouch["Local PouchDB Database\n('local_hospitalrun' in IndexedDB)"]
        RelPouch["Relational-Pouch Adapter\n(Schema & Document Modeling)"]
        NetStatus["Network Status Watcher\n(Online / Offline Detection)"]

        UI --> Store
        UI --> Query
        UI --> NetStatus
        Query --> Repo
        Repo --> RelPouch
        RelPouch --> LocalPouch
    end

    subgraph SyncEngine["Data Sync Pipeline"]
        SyncTask["Continuous Live Replication\n(localDb.sync(serverDb, {live: true, retry: true}))"]
    end

    subgraph BackendServer["Backend Database Server (CouchDB - Port 5984)"]
        Chttpd["CouchDB HTTP / REST Engine\n(chttpd, Port 5984)"]
        AuthModule["Authentication & Session Engine\n(_session & _users DB)"]
        QueryServer["SpiderMonkey Query Server\n(couchjs.exe JavaScript Engine)"]
        DBStore["Document Storage Engines\n(hospitalrun, _users, _replicator)"]
        FauxtonUI["Fauxton Administration Dashboard\n(/_utils/)"]

        Chttpd --> AuthModule
        Chttpd --> QueryServer
        Chttpd --> DBStore
        Chttpd --> FauxtonUI
    end

    LocalPouch <-->|HTTP / JSON Continuous Sync| SyncTask
    SyncTask <-->|Bi-directional Sync /_changes| Chttpd
    UI -.->|Session Auth POST /_session| AuthModule
```

---

## 📂 Documentation Directory

| Document | Focus & Scope | Key Topics Covered |
| :--- | :--- | :--- |
| **[Frontend Architecture & Workflow](file:///D:/PROJECT_S/HospitalRun/workflows/frontend-workflow.md)** | Browser application tier | React component tree, Redux Toolkit slices, React Query cache, Repository pattern, i18next internationalization, UI toaster alerts, offline detection. |
| **[Backend Architecture & Workflow](file:///D:/PROJECT_S/HospitalRun/workflows/backend-workflow.md)** | Server & HTTP tier | Apache CouchDB 3.3.0 architecture, Erlang OTP supervisor tree, `chttpd` endpoint routing, PBKDF2 user authentication, SpiderMonkey `couchjs.exe` validation, CORS. |
| **[Database Architecture & Schema](file:///D:/PROJECT_S/HospitalRun/workflows/database-workflow.md)** | Storage & synchronization tier | `relational-pouch` schema definition, PouchDB/CouchDB revision trees (`_rev`), two-way continuous live sync protocol, conflict resolution, indexing (`pouchdb-find`). |
| **[Clinical & Operational Workflows](file:///D:/PROJECT_S/HospitalRun/workflows/clinical-and-user-workflows.md)** | Business logic & sequences | Authentication sequence, patient onboarding & fuzzy search, appointment booking, clinical encounters/visits, laboratory & medication fulfillment, incident tracking. |

---

## 🧩 Key System Components & Links

### Frontend Codebase (`hospitalrun-frontend/src`)
- **Application Shell**: [`HospitalRun`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/HospitalRun.tsx#L23-L67) | [`App`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/App.tsx#L14-L66)
- **Database Configuration & Plugins**: [`relationalDb`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/shared/config/pouchdb.ts#L72) | [`remoteDb`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/shared/config/pouchdb.ts#L73) | [`schema`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/shared/config/pouchdb.ts#L32-L71)
- **Base Data Access**: [`Repository`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/shared/db/Repository.ts#L7-L128)
- **Entity Repositories**:
  - [`PatientRepository`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/shared/db/PatientRepository.ts#L11-L64)
  - [`AppointmentRepository`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/shared/db/AppointmentRepository.ts#L7-L49)
  - [`LabRepository`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/shared/db/LabRepository.ts#L7-L40)
  - [`MedicationRepository`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/shared/db/MedicationRepository.ts#L7-L38)
  - [`ImagingRepository`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/shared/db/ImagingRepository.ts#L7-L34)
  - [`IncidentRepository`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/shared/db/IncidentRepository.ts#L5-L21)
- **Global State & Session**: [`store`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/shared/store/index.ts#L20-L29) | [`login`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/user/user-slice.ts#L102-L133) | [`useNetworkStatus`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/shared/components/network-status/useNetworkStatus.ts#L5-L28)

### Backend & Database Runtime (`couchdb_app`)
- **Server Configuration**: [`couchdb_app/etc/local.ini`](file:///D:/PROJECT_S/HospitalRun/couchdb_app/etc/local.ini)
- **VM & Clustering Configuration**: [`couchdb_app/etc/vm.args`](file:///D:/PROJECT_S/HospitalRun/couchdb_app/etc/vm.args)
- **Runtime Startup Script**: [`couchdb_app/bin/couchdb.cmd`](file:///D:/PROJECT_S/HospitalRun/couchdb_app/bin/couchdb.cmd)

---

## ⚙️ Runtime Ports & Endpoints

| Service | Protocol / Port | Target Address | Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend Web App** | HTTP / 3000 | `http://localhost:3000` | HospitalRun single-page application interface |
| **Backend REST API** | HTTP / 5984 | `http://localhost:5984` | Apache CouchDB document database & replication target |
| **Fauxton Admin Web**| HTTP / 5984 | `http://localhost:5984/_utils/` | CouchDB administrative dashboard & database visualizer |
| **Authentication**   | HTTP / 5984 | `http://localhost:5984/_session` | Cookie-based session creation and user verification |
