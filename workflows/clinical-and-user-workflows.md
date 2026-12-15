# Clinical & Operational Lifecycles

This document details the core clinical and administrative operational workflows implemented in HospitalRun, illustrating the interaction between the healthcare provider, the frontend interface, the local PouchDB instance, and the backend CouchDB database.

---

## 🔐 1. Authentication & Session Lifecycle

The authentication workflow governs how clinical staff log in, verify credentials, obtain permissions, and terminate active sessions.

```mermaid
sequenceDiagram
    autonumber
    actor Staff as Healthcare Staff
    participant UI as Login Page (/login)
    participant Thunk as login() Thunk
    participant DB as remoteDb (PouchDB Auth)
    participant Couch as CouchDB (/_session)
    participant Redux as Redux (userSlice)
    participant Router as React Router

    Staff->>UI: Inputs username ("username") & password ("password")
    UI->>Thunk: dispatch(login(username, password))
    Thunk->>DB: remoteDb.logIn(username, password)
    DB->>Couch: POST /_session {"name": "username", "password": "password"}
    alt Valid Credentials
        Couch-->>DB: Set-Cookie: AuthSession=...; 200 OK
        DB-->>Thunk: Login successful (name: "username")
        Thunk->>DB: remoteDb.getUser("username")
        DB->>Couch: GET /_users/org.couchdb.user:username
        Couch-->>DB: User document (givenName, familyName, metadata)
        DB-->>Thunk: Hydrated user data
        Thunk->>Redux: dispatch(loginSuccess({user, permissions}))
        Redux-->>UI: State updated: authenticated
        UI->>Router: Redirect to Dashboard ("/")
    else Invalid Credentials
        Couch-->>DB: 401 Unauthorized
        DB-->>Thunk: Error response
        Thunk->>Redux: dispatch(loginError({message: "user.login.error.message.incorrect"}))
        Redux-->>UI: Render error alert banner
    end
```

---

## 🏥 2. Patient Onboarding & Registration Lifecycle

The patient onboarding flow ensures that duplicate entries are avoided and assigns a unique medical record number (MRN) to every registered patient.

```mermaid
flowchart TD
    Start([Healthcare Staff Opens /patients]) --> SearchStep["Search Patient by Name or Code\n(PatientRepository.search)"]
    SearchStep --> ExistsCheck{Patient Found?}

    ExistsCheck -- Yes --> OpenProfile["Open Existing Patient View\n(/patients/:id)"]
    ExistsCheck -- No --> NewBtn["Click 'New Patient'\n(/patients/new)"]

    NewBtn --> InputData["Enter Demographics\n(Name, DOB, Sex, Blood Type, Contact)"]
    InputData --> Validate["Client-side Validation\n(Required fields, valid dates)"]

    Validate --> SaveAction["Click 'Save Patient'"]
    SaveAction --> GenCode["generateCode('P') assigns code e.g. P00001\n(PatientRepository.save)"]
    GenCode --> LocalSave["Persist to local PouchDB\n('2_patient_<uuid>')"]
    LocalSave --> TriggerSync["Trigger Live Replication to CouchDB"]
    LocalSave --> SuccessToast["Display Success Notification\n(Toaster: successfullyCreated)"]
    SuccessToast --> NavPatient["Navigate to /patients/:newId"]
```

---

## 📅 3. Appointment Scheduling Lifecycle

Appointments schedule clinic consultations, linking patients, clinicians, and hospital resources.

```mermaid
stateDiagram-v2
    [*] --> Scheduled: Clinician / Receptionist books appointment
    Scheduled --> InProgress: Patient arrives & check-in confirmed
    Scheduled --> Canceled: Patient or clinic cancels
    InProgress --> Completed: Consultation finished & notes recorded
    Canceled --> [*]
    Completed --> [*]
```

### Scheduling Sequence:
1. Staff navigates to `/appointments` or clicks **"Add Appointment"** on a patient record.
2. Form captures: `patientId`, `startDateTime`, `endDateTime`, `location`, `type`, and `reason`.
3. [`AppointmentRepository.save()`](file:///D:/PROJECT_S/HospitalRun/hospitalrun-frontend/src/shared/db/AppointmentRepository.ts#L7-L49) stores the record with a `belongsTo: 'patient'` relationship.
4. The appointment immediately appears in the hospital calendar and in the patient's individual appointment timeline.

---

## 🧪 4. Laboratory Request & Fulfillment Lifecycle

HospitalRun manages laboratory requests through a structured four-stage status progression:

```mermaid
sequenceDiagram
    autonumber
    actor Doctor as Doctor / Clinician
    participant UI as Patient Lab Tab
    participant LabRepo as LabRepository
    participant LocalDB as Local Database
    actor LabTech as Laboratory Technician

    Doctor->>UI: Selects "New Lab Request"
    Doctor->>UI: Enters Type (e.g. "Complete Blood Count") & Notes
    Doctor->>UI: Clicks "Save Lab Request"
    UI->>LabRepo: save({ patient, type, status: 'requested', requestedOn: now })
    LabRepo->>LocalDB: Persist document ("2_lab_...")
    LocalDB-->>UI: Lab request saved

    Note over UI,LabTech: Specimen Collection & Analysis
    LabTech->>UI: Opens /labs request queue
    LabTech->>UI: Selects pending lab order
    LabTech->>UI: Enters Lab Results & Notes
    LabTech->>UI: Clicks "Complete Lab"
    UI->>LabRepo: saveOrUpdate({ ...lab, status: 'completed', completedOn: now, result })
    LabRepo->>LocalDB: Update revision in database
    LocalDB-->>UI: Status updated to 'completed'
    UI-->>Doctor: Lab results visible in patient record
```

---

## 💊 5. Medication Prescription & Dispensing Lifecycle

Medication management tracks medications from initial physician prescription to pharmacy fulfillment:

```mermaid
stateDiagram-v2
    [*] --> Draft: Doctor starts prescription
    Draft --> Active: Doctor authorizes prescription
    Active --> Completed: Pharmacist dispenses medication
    Active --> Canceled: Doctor discontinues medication
    Completed --> [*]
    Canceled --> [*]
```

### Key Data Fields Tracked:
- **Medication Name & Dosage**: Standard pharmacological identification.
- **Priority**: Routine, Urgent, Emergency.
- **Quantity & Refills**: Number of doses to be dispensed.
- **Prescribing Clinician**: Identity of authorizing physician.
- **Patient Linkage**: Child relationship linked to primary patient document.

---

## ⚠️ 6. Hospital Incident Management Lifecycle

Incident management tracks quality, safety, and security occurrences across hospital departments (e.g. equipment malfunction, medication administration errors, patient falls).

```mermaid
flowchart LR
    Report["1. Report Incident\n(/incidents/new)\nCategory, Department, Date, Details"] --> Assign["2. Investigation\nIncident assigned to Department Head"]
    Assign --> Review["3. Corrective Action\nResolution notes entered"]
    Review --> Resolve["4. Incident Resolved\nStatus updated to 'resolved'"]
    Resolve --> Archive["5. Quality Audit Log\nRetained in CouchDB for compliance"]
```
