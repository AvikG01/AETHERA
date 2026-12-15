# Frontend Architecture & Workflow

The HospitalRun frontend is an offline-capable, single-page application (SPA) built using **React 17**, **Redux Toolkit**, **React Query**, and **PouchDB**. It provides clinical and administrative staff with tools to manage patient records, appointments, labs, medications, imaging, and hospital incidents.

---

## 🏗️ Frontend Component & Runtime Tree

The application initializes at [`index.tsx`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/index.tsx#L1-L24), sets up the Redux store provider, loads localization bundles, and mounts [`App.tsx`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/App.tsx#L14-L66).

```mermaid
flowchart TD
    Index["index.tsx\n(ReactDOM.render, Provider store, Locales)"] --> App["App.tsx\n(Session check, Router, QueryDevtools)"]
    App --> TitleCtx["TitleProvider\n(page-header/title/TitleContext)"]
    TitleCtx --> HR["HospitalRun.tsx\n(Main Layout Shell)"]

    HR --> NetMsg["NetworkStatusMessage.tsx\n(Online / Offline indicator)"]
    HR --> Nav["Navbar.tsx\n(Branding, User profile, Logout)"]
    HR --> Side["Sidebar.tsx\n(Collapsible module navigation)"]
    HR --> Main["main.col-md-* / Dashboard Area"]

    Main --> Hdr["Page Header\n(Title & ButtonToolBar)"]
    Main --> BC["Breadcrumbs.tsx\n(Navigation trail)"]
    Main --> Routes["Switch / Route Outlet"]
    Main --> Toast["Toaster\n(Notifications & Alert banners)"]

    Routes --> R1["/ -> Dashboard.tsx"]
    Routes --> R2["/patients -> Patients.tsx"]
    Routes --> R3["/appointments -> Appointments.tsx"]
    Routes --> R4["/labs -> Labs.tsx"]
    Routes --> R5["/medications -> Medications.tsx"]
    Routes --> R6["/incidents -> Incidents.tsx"]
    Routes --> R7["/imaging -> Imagings.tsx"]
    Routes --> R8["/settings -> Settings.tsx"]
```

---

## ⚡ Application Bootstrapping & Session Lifecycle

When the browser loads the app, [`App.tsx`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/App.tsx#L18-L43) performs an initial session verification before revealing the primary user interface.

```mermaid
sequenceDiagram
    autonumber
    actor User as Client Browser
    participant App as App.tsx
    participant RemoteDB as remoteDb (PouchDB Auth)
    participant CouchDB as CouchDB (_session API)
    participant Redux as Redux (userSlice)
    participant Shell as HospitalRun.tsx

    User->>App: Opens http://localhost:3000
    App->>App: Set loading = true
    App->>RemoteDB: remoteDb.getSession()
    RemoteDB->>CouchDB: GET http://localhost:5984/_session
    alt Session Valid (Cookie exists)
        CouchDB-->>RemoteDB: 200 OK (userCtx: {name: 'username'})
        RemoteDB-->>App: Session resolved
        App->>Redux: dispatch(getCurrentSession('username'))
        Redux->>RemoteDB: remoteDb.getUser('username')
        RemoteDB->>CouchDB: GET /_users/org.couchdb.user:username
        CouchDB-->>RemoteDB: User profile data
        RemoteDB-->>Redux: Populated user metadata & permissions
        Redux-->>App: State updated
    else No Active Session
        CouchDB-->>RemoteDB: 200 OK (userCtx: {name: null})
        RemoteDB-->>App: Anonymous context
    end
    App->>App: Set loading = false
    App->>Shell: Mount HospitalRun Layout Shell
```

---

## 🗄️ State Management Architecture (Redux Toolkit)

Global client state is configured centrally in [`src/shared/store/index.ts`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/shared/store/index.ts#L11-L24) using Redux Toolkit and Redux Thunk middleware.

### Active Redux Slices:
1. **[`user`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/user/user-slice.ts#L62-L84)**: Tracks authenticated user details, permissions list, login errors, and session status.
2. **[`patient`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/patients/patient-slice.ts)**: Stores the currently active/selected patient profile, related records, and tabs.
3. **[`patients`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/patients/patients-slice.ts)**: Manages search query filters, pagination state, and patient list caches.
4. **[`breadcrumbs`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/page-header/breadcrumbs/breadcrumbs-slice.ts)**: Dynamic breadcrumb trail dynamically populated by route hooks.
5. **[`components`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/shared/components/component-slice.ts)**: UI state including sidebar collapsed/expanded status.
6. **[`medication`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/medications/medication-slice.ts)**: Active medication request and dispensing workflows.

```mermaid
flowchart LR
    subgraph UIComponents["UI Components"]
        LoginForm["Login Form"]
        PatientView["Patient Detail View"]
        NavLinks["Sidebar / Navbar"]
    end

    subgraph Actions["Thunks & Actions"]
        A1["login(username, password)"]
        A2["fetchPatient(patientId)"]
        A3["toggleSidebar()"]
    end

    subgraph Slices["Redux Store Slices"]
        S1["userSlice\n(user, permissions, error)"]
        S2["patientSlice\n(currentPatient, status)"]
        S3["componentSlice\n(sidebarCollapsed)"]
    end

    LoginForm -->|Triggers| A1
    PatientView -->|Triggers| A2
    NavLinks -->|Triggers| A3

    A1 -->|Dispatches| S1
    A2 -->|Dispatches| S2
    A3 -->|Dispatches| S3

    S1 -.->|useSelector| NavLinks
    S2 -.->|useSelector| PatientView
```

---

## 🔄 Data Access & Repository Pattern

HospitalRun abstracts database read/write operations through domain repositories inheriting from [`Repository<T>`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/shared/db/Repository.ts#L7-L128). This decouples UI components from PouchDB/CouchDB internals.

```mermaid
classDiagram
    class AbstractDBModel {
        +string id
        +string rev
        +string createdAt
        +string updatedAt
    }

    class Repository~T~ {
        +RelDatabase db
        +string type
        +string pluralType
        +find(id) Promise~T~
        +findAll(sort) Promise~T[]~
        +search(criteria) Promise~T[]~
        +save(entity) Promise~T~
        +saveOrUpdate(entity) Promise~T~
        +delete(entity) Promise~T~
        +count() Promise~number~
    }

    class PatientRepository {
        +search(text) Promise~Patient[]~
        +save(patient) Promise~Patient~
        +getAppointments(patientId) Promise~Appointment[]~
        +getLabs(patientId) Promise~Lab[]~
        +getMedications(patientId) Promise~Medication[]~
    }

    class AppointmentRepository {
        +searchPatientAppointments(patientId, text) Promise~Appointment[]~
    }

    class LabRepository {
        +search(text) Promise~Lab[]~
    }

    class MedicationRepository {
        +search(text) Promise~Medication[]~
    }

    Repository <|-- PatientRepository
    Repository <|-- AppointmentRepository
    Repository <|-- LabRepository
    Repository <|-- MedicationRepository
    AbstractDBModel <|-- Repository
```

### Key Repository Features:
- **Automatic UUID Generation**: When a record is new (`!entity.id`), [`uuidv4()`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/shared/db/Repository.ts#L92) generates an ID.
- **Timestamp Auditing**: Automatically populates `createdAt` and `updatedAt` ISO strings on saves and updates.
- **Dynamic Index Creation**: Automatically invokes `db.createIndex()` on fields required for sorting or searching to prevent query errors.
- **Relational Parsing**: Uses `relational-pouch`'s `parseRelDocs` to unpack document relationships (e.g. patients with related appointments or labs).

---

## 📡 Offline-First & Network Status Handling

HospitalRun was architected specifically for low-connectivity hospital and clinic environments. 

1. **Local Reads & Writes**: All entity repositories interact directly with the local browser IndexedDB (`local_hospitalrun`) via [`relationalDb`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/shared/config/pouchdb.ts#L72). Actions succeed immediately even if the internet is disconnected.
2. **Real-time Status Detection**: [`useNetworkStatus`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/shared/components/network-status/useNetworkStatus.ts#L5-L28) monitors `window.online` and `window.offline` browser events.
3. **Visual Alert**: [`NetworkStatusMessage.tsx`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/shared/components/network-status/NetworkStatusMessage.tsx) displays a non-intrusive banner indicating whether the application is currently running offline or re-syncing online.
4. **Background Resumption**: When connectivity returns, PouchDB's background sync listener (`retry: true`) automatically resumes pushing locally written documents to the CouchDB server.
