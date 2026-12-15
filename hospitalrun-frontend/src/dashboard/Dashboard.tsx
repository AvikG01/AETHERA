import React, { useEffect } from 'react'
import { useQuery } from 'react-query'
import { useHistory } from 'react-router-dom'

import { useUpdateTitle } from '../page-header/title/TitleContext'
import appointmentRepository from '../shared/db/AppointmentRepository'
import incidentRepository from '../shared/db/IncidentRepository'
import labRepository from '../shared/db/LabRepository'
import medicationRepository from '../shared/db/MedicationRepository'
import patientRepository from '../shared/db/PatientRepository'
import useTranslator from '../shared/hooks/useTranslator'
import Appointment from '../shared/model/Appointment'

interface DashboardData {
  patientCount: number
  appointmentCount: number
  labCount: number
  medCount: number
  incidentCount: number
  recentAppointments: Appointment[]
}

const fetchDashboardMetrics = async (): Promise<DashboardData> => {
  const [patients, appointments, labs, meds, incidents, apptList] = await Promise.all([
    patientRepository.count().catch(() => 0),
    appointmentRepository.count().catch(() => 0),
    labRepository.count().catch(() => 0),
    medicationRepository.count().catch(() => 0),
    incidentRepository.count().catch(() => 0),
    appointmentRepository.findAll().catch(() => []),
  ])

  return {
    patientCount: patients,
    appointmentCount: appointments,
    labCount: labs,
    medCount: meds,
    incidentCount: incidents,
    recentAppointments: (apptList || []).slice(0, 5),
  }
}

const Dashboard: React.FC = () => {
  const { t } = useTranslator()
  const history = useHistory()
  const updateTitle = useUpdateTitle()

  useEffect(() => {
    updateTitle(t('dashboard.label') || 'Telemetry Dashboard')
  }, [updateTitle, t])

  // Live dynamic telemetry query hooked directly to PouchDB / CouchDB sync invalidations
  const { data: metrics, isLoading: loading } = useQuery(
    'dashboardMetrics',
    fetchDashboardMetrics,
    {
      refetchInterval: 10000,
      staleTime: 5000,
    },
  )

  const patientCount = metrics ? metrics.patientCount : null
  const appointmentCount = metrics ? metrics.appointmentCount : null
  const labCount = metrics ? metrics.labCount : null
  const medCount = metrics ? metrics.medCount : null
  const incidentCount = metrics ? metrics.incidentCount : null
  const recentAppointments = metrics ? metrics.recentAppointments : []

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* UNESCO Mission & Node Header Banner */}
      <div
        className="aethera-card"
        style={{
          background:
            'linear-gradient(135deg, rgba(17, 28, 53, 0.95) 0%, rgba(12, 20, 39, 0.98) 100%)',
          border: '1px solid rgba(0, 229, 255, 0.3)',
          position: 'relative',
          overflow: 'hidden',
          padding: '2rem',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '-50px',
            right: '-50px',
            width: '200px',
            height: '200px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(0, 229, 255, 0.15), transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.5rem' }}>
              <span className="aethera-unesco-badge">UNESCO DPG INITIATIVE</span>
              <span style={{ fontSize: '0.72rem', color: '#00e676', fontFamily: 'var(--aethera-font-mono)' }}>
                ● FIELD NODE 04 // ACTIVE
              </span>
            </div>
            <h2
              style={{
                fontSize: '1.75rem',
                fontWeight: 800,
                color: '#ffffff',
                margin: '0 0 0.5rem',
                letterSpacing: '-0.02em',
              }}
            >
              AETHERA Global Health Operations
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem', maxWidth: '780px', margin: 0, lineHeight: 1.5 }}>
              Autonomous digital healthcare station designed for universal clinical equity and field resilience.
              Operating in seamless offline-first mode with peer-to-peer data sovereignty and automated upstream
              replication to central repositories.
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
              gap: '0.35rem',
              fontFamily: 'var(--aethera-font-mono)',
              fontSize: '0.75rem',
              color: '#64748b',
            }}
          >
            <div>STORAGE ENGINE: POUCHDB (INDEXEDDB)</div>
            <div>UPSTREAM GATEWAY: COUCHDB 3.3.0 (:5984)</div>
            <div style={{ color: '#00e5ff' }}>REPLICATION: TWO-WAY CONTINUOUS</div>
          </div>
        </div>
      </div>

      {/* Telemetry Metrics Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1.25rem',
        }}
      >
        {/* Patients Metric */}
        <div
          className="aethera-card"
          onClick={() => history.push('/patients')}
          style={{ cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="aethera-stat-label">Registered Patients</span>
            <span style={{ fontSize: '1.25rem' }}>👥</span>
          </div>
          <div className="aethera-stat-metric" style={{ color: '#00e5ff' }}>
            {loading ? '...' : patientCount ?? 0}
          </div>
          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Primary clinical beneficiaries</div>
        </div>

        {/* Appointments Metric */}
        <div
          className="aethera-card"
          onClick={() => history.push('/appointments')}
          style={{ cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="aethera-stat-label">Scheduled Visits</span>
            <span style={{ fontSize: '1.25rem' }}>📅</span>
          </div>
          <div className="aethera-stat-metric" style={{ color: '#4f46e5' }}>
            {loading ? '...' : appointmentCount ?? 0}
          </div>
          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Consultations & follow-ups</div>
        </div>

        {/* Labs Metric */}
        <div
          className="aethera-card"
          onClick={() => history.push('/labs')}
          style={{ cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="aethera-stat-label">Diagnostic Labs</span>
            <span style={{ fontSize: '1.25rem' }}>🧪</span>
          </div>
          <div className="aethera-stat-metric" style={{ color: '#00e676' }}>
            {loading ? '...' : labCount ?? 0}
          </div>
          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Specimens & test orders</div>
        </div>

        {/* Medications Metric */}
        <div
          className="aethera-card"
          onClick={() => history.push('/medications')}
          style={{ cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="aethera-stat-label">Medications</span>
            <span style={{ fontSize: '1.25rem' }}>💊</span>
          </div>
          <div className="aethera-stat-metric" style={{ color: '#ffb300' }}>
            {loading ? '...' : medCount ?? 0}
          </div>
          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Prescriptions & dispensing</div>
        </div>

        {/* Incidents Metric */}
        <div
          className="aethera-card"
          onClick={() => history.push('/incidents')}
          style={{ cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="aethera-stat-label">Safety Incidents</span>
            <span style={{ fontSize: '1.25rem' }}>⚠️</span>
          </div>
          <div className="aethera-stat-metric" style={{ color: '#ff1744' }}>
            {loading ? '...' : incidentCount ?? 0}
          </div>
          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Quality reports & logs</div>
        </div>
      </div>

      {/* Quick Launchpad & Workflows */}
      <div className="aethera-card">
        <div
          style={{
            fontSize: '0.85rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: '#00e5ff',
            marginBottom: '1rem',
          }}
        >
          🚀 Rapid Clinical Dispatch
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
          <button
            className="aethera-btn aethera-btn-primary"
            onClick={() => history.push('/patients/new')}
          >
            <span>+</span> Register New Patient
          </button>
          <button
            className="aethera-btn aethera-btn-accent"
            onClick={() => history.push('/appointments/new')}
          >
            <span>+</span> Book Consultation
          </button>
          <button
            className="aethera-btn aethera-btn-accent"
            onClick={() => history.push('/labs/new')}
          >
            <span>+</span> Order Diagnostic Lab
          </button>
          <button
            className="aethera-btn aethera-btn-accent"
            onClick={() => history.push('/medications/new')}
          >
            <span>+</span> Request Medication
          </button>
          <button
            className="aethera-btn aethera-btn-accent"
            onClick={() => history.push('/imaging/new')}
          >
            <span>+</span> Request Radiology Scan
          </button>
          <button
            className="aethera-btn aethera-btn-accent"
            onClick={() => history.push('/incidents/new')}
          >
            <span>+</span> Report Incident
          </button>
        </div>
      </div>

      {/* Recent Appointments & System Status Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '1.5rem',
        }}
      >
        {/* Appointments Queue */}
        <div className="aethera-card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1rem',
              borderBottom: '1px solid rgba(79, 70, 229, 0.2)',
              paddingBottom: '0.75rem',
            }}
          >
            <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#fff' }}>
              📅 Clinical Schedule Worklist
            </div>
            <button
              onClick={() => history.push('/appointments')}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#00e5ff',
                fontSize: '0.78rem',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              View Full Calendar →
            </button>
          </div>

          {loading ? (
            <div style={{ color: '#64748b', fontSize: '0.85rem' }}>Loading appointments...</div>
          ) : recentAppointments.length === 0 ? (
            <div style={{ color: '#94a3b8', fontSize: '0.85rem', padding: '1rem 0' }}>
              No appointments currently scheduled. Click <strong>Book Consultation</strong> to add one.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {recentAppointments.map((appt) => (
                <div
                  key={appt.id}
                  onClick={() => history.push(`/appointments/${appt.id}`)}
                  style={{
                    padding: '0.75rem 1rem',
                    borderRadius: '8px',
                    background: 'rgba(17, 28, 53, 0.6)',
                    border: '1px solid rgba(79, 70, 229, 0.18)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(0, 229, 255, 0.4)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(79, 70, 229, 0.18)'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, color: '#f1f5f9', fontSize: '0.88rem' }}>
                      {appt.reason || 'General Consultation'}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      📍 {appt.location || 'Clinic Ward'} • Type: {appt.type || 'Standard'}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        padding: '0.2rem 0.5rem',
                        borderRadius: '4px',
                        background: 'rgba(0, 230, 118, 0.15)',
                        color: '#00e676',
                        fontFamily: 'var(--aethera-font-mono)',
                      }}
                    >
                      SCHEDULED
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Offline Mesh Telemetry & Data Sovereignty Details */}
        <div className="aethera-card">
          <div
            style={{
              marginBottom: '1rem',
              borderBottom: '1px solid rgba(79, 70, 229, 0.2)',
              paddingBottom: '0.75rem',
              fontWeight: 700,
              fontSize: '0.95rem',
              color: '#fff',
            }}
          >
            🛡️ Architecture & Mesh Integrity
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '0.6rem 0.85rem',
                borderRadius: '6px',
                background: 'rgba(6, 11, 24, 0.5)',
                fontSize: '0.8rem',
              }}
            >
              <span style={{ color: '#94a3b8' }}>Client Persistence Tier:</span>
              <span style={{ color: '#00e5ff', fontFamily: 'var(--aethera-font-mono)' }}>
                IndexedDB (local_hospitalrun)
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '0.6rem 0.85rem',
                borderRadius: '6px',
                background: 'rgba(6, 11, 24, 0.5)',
                fontSize: '0.8rem',
              }}
            >
              <span style={{ color: '#94a3b8' }}>Server Storage Tier:</span>
              <span style={{ color: '#00e5ff', fontFamily: 'var(--aethera-font-mono)' }}>
                Apache CouchDB 3.3.0 (:5984)
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '0.6rem 0.85rem',
                borderRadius: '6px',
                background: 'rgba(6, 11, 24, 0.5)',
                fontSize: '0.8rem',
              }}
            >
              <span style={{ color: '#94a3b8' }}>Replication Protocol:</span>
              <span style={{ color: '#00e676', fontFamily: 'var(--aethera-font-mono)' }}>
                Continuous / Auto-Retry Live Sync
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '0.6rem 0.85rem',
                borderRadius: '6px',
                background: 'rgba(6, 11, 24, 0.5)',
                fontSize: '0.8rem',
              }}
            >
              <span style={{ color: '#94a3b8' }}>Data Schema Standard:</span>
              <span style={{ color: '#f1f5f9', fontFamily: 'var(--aethera-font-mono)' }}>
                relational-pouch v4.0.0
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '0.6rem 0.85rem',
                borderRadius: '6px',
                background: 'rgba(6, 11, 24, 0.5)',
                fontSize: '0.8rem',
              }}
            >
              <span style={{ color: '#94a3b8' }}>Internationalization:</span>
              <span style={{ color: '#f1f5f9', fontFamily: 'var(--aethera-font-mono)' }}>
                i18next Multi-Locale
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
