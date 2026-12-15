# Database Architecture & Data Synchronization Workflow

HospitalRun utilizes a **hybrid PouchDB (client) + Apache CouchDB (server)** database architecture. This design enables a seamless offline-first experience where all reads and writes are performed locally on the user's device, while background replication synchronizes data with the central hospital server in real time.

---

## 📊 Entity Relationship Schema (`relational-pouch`)

HospitalRun models clinical entities using the `relational-pouch` plugin, which adds relational modeling capabilities on top of a NoSQL document database. The schema is defined centrally in [`src/shared/config/pouchdb.ts`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/shared/config/pouchdb.ts#L32-L71).

```mermaid
erDiagram
    PATIENT ||--o{ APPOINTMENT : hasMany
    PATIENT ||--o{ LAB : hasMany
    PATIENT ||--o{ MEDICATION : hasMany
    PATIENT ||--o{ IMAGING : hasMany
    PATIENT ||--o{ DIAGNOSIS : contains
    PATIENT ||--o{ ALLERGY : contains
    PATIENT ||--o{ VISIT : contains
    PATIENT ||--o{ CARE_PLAN : contains
    PATIENT ||--o{ CARE_GOAL : contains

    INCIDENT ||--o{ INCIDENT_DOCUMENT : tracks

    PATIENT {
        string id PK
        string code "e.g. P00001"
        string givenName
        string familyName
        string fullName
        string sex
        string dateOfBirth
        string bloodType
        string occupation
        string preferredLanguage
    }

    APPOINTMENT {
        string id PK
        string patient FK
        string startDateTime
        string endDateTime
        string location
        string reason
        string type
        string status
    }

    LAB {
        string id PK
        string patient FK
        string type
        string status "requested | completed | canceled"
        string requestedOn
        string completedOn
        string result
        string notes
    }

    MEDICATION {
        string id PK
        string patient FK
        string medication
        string status "draft | active | completed | canceled"
        string priority
        string quantity
        string requestedOn
    }

    IMAGING {
        string id PK
        string patient FK
        string type
        string status "requested | completed | canceled"
        string requestedOn
        string completedOn
        string notes
    }

    INCIDENT {
        string id PK
        string code
        string date
        string department
        string category
        string description
        string status "reported | resolved"
    }
```

---

## 📄 Document Storage Format & ID Conventions

In standard CouchDB, every document has a top-level `_id` and `_rev`. When using `relational-pouch`, documents stored in the database follow a structured prefix notation:

```
[schema_version]_[entity_type]_[uuid]
```

### Example: Stored Patient Document
```json
{
  "_id": "2_patient_8e5b4f23-3b1a-4d32-9c1e-bfae0918c502",
  "_rev": "1-9a74c2e6481023bc65a1e2f9d8a3b5c7",
  "data": {
    "code": "P00001",
    "givenName": "Jane",
    "familyName": "Doe",
    "fullName": "Jane Doe",
    "sex": "female",
    "dateOfBirth": "1990-05-14T00:00:00.000Z",
    "bloodType": "O+",
    "createdAt": "2026-10-15T04:48:36.000Z",
    "updatedAt": "2026-10-15T04:48:36.000Z"
  }
}
```

### Example: Stored Child Appointment Document
```json
{
  "_id": "2_appointment_5c3d2e1a-8f4b-4a72-b891-cb23490184ef",
  "_rev": "1-0e83b4a56c2d1e0f9b8a7c6d5e4f3a2b",
  "data": {
    "patient": "8e5b4f23-3b1a-4d32-9c1e-bfae0918c502",
    "startDateTime": "2026-10-16T10:00:00.000Z",
    "endDateTime": "2026-10-16T10:30:00.000Z",
    "location": "Consultation Room 3",
    "reason": "Routine Checkup",
    "type": "General",
    "status": "scheduled",
    "createdAt": "2026-10-15T04:50:00.000Z",
    "updatedAt": "2026-10-15T04:50:00.000Z"
  }
}
```

---

## 🔄 Two-Way Live Replication Pipeline

Replication between client and server is initialized in [`pouchdb.ts`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/shared/config/pouchdb.ts#L28-L29):
```typescript
localDb = new PouchDB('local_hospitalrun', { skip_setup: true })
localDb.sync(serverDb, { live: true, retry: true })
```

```mermaid
sequenceDiagram
    autonumber
    participant UI as Frontend View
    participant LocalDB as Local PouchDB (IndexedDB)
    participant Sync as PouchDB Sync Engine
    participant RemoteDB as Remote CouchDB (Port 5984)

    Note over UI,RemoteDB: Phase 1: Local Write (Instant Latency)
    UI->>LocalDB: patientRepo.save(newPatient)
    LocalDB->>LocalDB: Insert doc ("2_patient_...", _rev: "1-xxx")
    LocalDB-->>UI: Return saved patient (UI updates instantly)

    Note over UI,RemoteDB: Phase 2: Upstream Push Replication
    LocalDB->>Sync: Emit change event (_changes stream)
    Sync->>RemoteDB: POST /hospitalrun/_revs_diff (check missing revisions)
    RemoteDB-->>Sync: Missing revision "1-xxx"
    Sync->>RemoteDB: POST /hospitalrun/_bulk_docs (upload doc data)
    RemoteDB->>RemoteDB: Commit to append-only file
    RemoteDB-->>Sync: 201 Created

    Note over UI,RemoteDB: Phase 3: Downstream Pull Replication
    RemoteDB->>Sync: Stream remote changes (/hospitalrun/_changes?feed=continuous)
    Sync->>LocalDB: POST /_bulk_docs (apply remote changes to IndexedDB)
    LocalDB-->>UI: PouchDB change listener triggers React Query cache invalidation
```

---

## 🔀 Multi-Version Concurrency Control (MVCC) & Conflicts

CouchDB and PouchDB operate without distributed locking. Instead, they use **Multi-Version Concurrency Control (MVCC)** with revision numbers (`_rev`):

1. **Revision Structure**: A revision tag consists of a generation counter and an MD5 digest (e.g. `1-abc...`, `2-def...`).
2. **Conflict Detection**: If two offline clients modify the same document independently, both generate a generation-2 revision (`2-alpha` and `2-beta`).
3. **Deterministic Winner**: When both revisions sync to CouchDB, CouchDB retains both in a revision tree but deterministically picks a "winner" based on internal hashing so that all nodes display the exact same active version.
4. **Resolution**: The losing branch is stored in the `_conflicts` metadata array until an application or administrator merges the differences and deletes the conflicting branch.

---

## 🔍 Database Querying & Indexes (`pouchdb-find`)

To ensure high performance across thousands of medical records, HospitalRun utilizes declarative indexes:

1. **Patient Search Index**:
   ```typescript
   relationalDb.createIndex({
     index: { fields: ['_id', 'data.fullName', 'data.code'] }
   })
   ```
   Enables fast prefix and substring lookups for patient full names and codes without full table scans.

2. **Appointment Filter Index**:
   ```typescript
   this.db.createIndex({
     index: { fields: ['data.patient', '_id'] }
   })
   ```
   Optimizes relational traversal when retrieving all appointments scheduled for a specific patient.

3. **Dynamic Sort Indexing**:
   [`Repository.findAll()`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/shared/db/Repository.ts#L43-L52) automatically creates indexes for requested sort fields on the fly if they do not yet exist, preventing Mango query planner exceptions.
