# Backend Architecture & Workflow

The HospitalRun backend is powered by **Apache CouchDB 3.3.0**, an Erlang OTP-based document database designed for high availability, fault tolerance, and bidirectional replication. In HospitalRun, CouchDB acts as both the persistent backend storage and the synchronization hub for all client instances.

---

## 🏛️ Backend Subsystem Architecture

Unlike traditional backend architectures that rely on custom REST controllers and ORMs (e.g. Express, Spring, Django), HospitalRun leverages CouchDB’s native HTTP REST API, built-in session authentication, and Javascript validation engine.

```mermaid
flowchart TB
    subgraph ClientLayer["Frontend Clients"]
        BrowserApp["React SPA / PouchDB Sync\n(Port 3000)"]
        AdminBrowser["Fauxton Admin Dashboard\n(Browser UI)"]
    end

    subgraph CouchDBNode["Apache CouchDB Node (Port 5984)"]
        subgraph Chttpd["HTTP / REST Gateway (chttpd)"]
            Listener["MochiWeb HTTP Listener\n(0.0.0.0:5984)"]
            CORSFilter["CORS Validation Layer\n(credentials=true, origins=*)"]
            AuthHandler["Cookie & Basic Auth Handler\n(chttpd_auth)"]
        end

        subgraph CoreEngine["CouchDB Core (Erlang OTP)"]
            CouchSup["couch_sup (Supervisor)"]
            ProcMgr["couch_proc_manager"]
            Fabric["fabric (Distributed Query Routing)"]
            Mem3["mem3 (Shard & Node Topology)"]
        end

        subgraph QueryServer["SpiderMonkey Query Server"]
            CouchJS["couchjs.exe Process\n(bin/couchjs.exe)"]
            ServerScript["main.js Runner\n(share/server/main.js)"]
            CouchJS --- ServerScript
        end

        subgraph StorageLayer["Data Storage Engines"]
            D1[("hospitalrun\n(Clinical Data DB)")]
            D2[("_users\n(Credentials & Security DB)")]
            D3[("_replicator\n(Replication Tasks DB)")]
            D4[("_global_changes\n(Event Log DB)")]
        end
    end

    BrowserApp -->|HTTP REST / Continuous Sync| Listener
    AdminBrowser -->|HTTP GET /_utils/| Listener

    Listener --> CORSFilter
    CORSFilter --> AuthHandler
    AuthHandler --> Fabric
    Fabric --> Mem3
    Mem3 --> StorageLayer

    CoreEngine <-->|STDIO JSON Protocol| CouchJS
```

---

## 🔐 Authentication & Session Engine (`/_session` & `/_users`)

CouchDB handles user authentication natively through its `chttpd_auth` module, avoiding the need for a separate custom auth microservice.

### Authentication Process:
1. **User Credentials Storage**: User credentials reside in the `_users` database in documents formatted as `org.couchdb.user:<username>`.
2. **PBKDF2 Password Hashing**: CouchDB automatically computes a PBKDF2 hash with a random salt upon document creation:
   ```json
   {
     "_id": "org.couchdb.user:username",
     "name": "username",
     "type": "user",
     "roles": [],
     "password_scheme": "pbkdf2",
     "iterations": 10,
     "derived_key": "...",
     "salt": "..."
   }
   ```
3. **Session Cookies**: Upon a successful `POST /_session` request, CouchDB issues an encrypted `AuthSession` HTTP cookie.

```mermaid
sequenceDiagram
    autonumber
    actor Client as Frontend Client
    participant HTTP as chttpd HTTP Handler
    participant Auth as chttpd_auth Module
    participant UsersDB as _users Database
    participant ProcMgr as couch_proc_manager
    participant CouchJS as couchjs.exe (SpiderMonkey)

    Client->>HTTP: POST /_session {"name": "username", "password": "password"}
    HTTP->>Auth: Verify credentials
    Auth->>UsersDB: Fetch doc "org.couchdb.user:username"
    UsersDB-->>Auth: Salt, PBKDF2 iterations & derived key
    Auth->>Auth: Compute PBKDF2 hash and compare
    alt Credentials Valid
        Auth->>HTTP: Issue AuthSession Cookie & UserContext
        HTTP-->>Client: 200 OK {"ok": true, "name": "username", "roles": []}
    else Credentials Invalid
        HTTP-->>Client: 401 Unauthorized {"error": "unauthorized"}
    end

    Note over Client,CouchJS: User Registration / Document Update Flow
    Client->>HTTP: PUT /_users/org.couchdb.user:newuser (Admin auth)
    HTTP->>UsersDB: Prepare write
    UsersDB->>ProcMgr: Request validation for _design/_auth
    ProcMgr->>CouchJS: Execute validate_doc_update(newDoc, oldDoc, userCtx, secObj)
    CouchJS-->>ProcMgr: Return OK (or throw forbidden)
    ProcMgr-->>UsersDB: Validation succeeded
    UsersDB-->>HTTP: Document persisted
    HTTP-->>Client: 201 Created
```

---

## ⚙️ Configuration & Environment Settings

The backend configuration is managed through INI files in [`couchdb_app/etc/`](file:///D:/PROJECT_S/HospitalRun/couchdb_app/etc/):

### 1. [`local.ini`](file:///D:/PROJECT_S/HospitalRun/couchdb_app/etc/local.ini)
- **Single Node Mode**: `single_node = true` simplifies clustering for standalone clinic installations.
- **CORS Configuration**:
  ```ini
  [httpd]
  enable_cors = true
  WWW-Authenticate = Other realm="app"

  [cors]
  origins = *
  credentials = true
  ```
  *Note: Replacing `Basic realm` with `Other realm` prevents the browser from prompting its native HTTP Basic Auth popup on 401 errors.*
- **Network Interface**:
  ```ini
  [chttpd]
  bind_address = 0.0.0.0
  port = 5984
  ```
- **Admin Security**: The `[admins]` section stores the root server administrator:
  ```ini
  [admins]
  admin = password
  ```
  *(CouchDB automatically encrypts this into a PBKDF2 hash on first startup).*

### 2. [`vm.args`](file:///D:/PROJECT_S/HospitalRun/couchdb_app/etc/vm.args)
- Sets the Erlang node identity: `-name couchdb@127.0.0.1`
- Sets the Erlang cluster magic cookie: `-setcookie hr_secret_cookie_98234`
- Binds distributed Erlang only to localhost: `-kernel inet_dist_use_interface {127,0,0,1}`

---

## 🖥️ Fauxton Administrative Dashboard

CouchDB includes **Fauxton**, an administrative single-page application hosted directly from CouchDB at:
👉 **[http://localhost:5984/_utils/](http://localhost:5984/_utils/)**

Administrators can use Fauxton to:
- Inspect and query documents in `hospitalrun`, `_users`, and `_replicator`.
- Create and debug Mango (`pouchdb-find`) indexes.
- Monitor active replication tasks and system status.
- Manage user permissions and database security configurations.
