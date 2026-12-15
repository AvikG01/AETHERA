import React, { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useLocation, useHistory } from 'react-router-dom'

import useTranslator from '../hooks/useTranslator'
import Permissions from '../model/Permissions'
import { RootState } from '../store'
import { updateSidebar } from './component-slice'

const Sidebar: React.FC = () => {
  const dispatch = useDispatch()
  const { sidebarCollapsed } = useSelector((state: RootState) => state.components)
  const permissions = useSelector((state: RootState) => state.user.permissions)

  const { t } = useTranslator()
  const location = useLocation()
  const history = useHistory()
  const { pathname } = location

  const [expandedSection, setExpandedSection] = useState<string | null>(() => {
    if (pathname.includes('/patients')) return 'patients'
    if (pathname.includes('/appointments')) return 'appointments'
    if (pathname.includes('/labs')) return 'labs'
    if (pathname.includes('/medications')) return 'medications'
    if (pathname.includes('/imaging')) return 'imaging'
    if (pathname.includes('/incidents')) return 'incidents'
    return null
  })

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section)
  }

  const navigateTo = (path: string) => {
    history.push(path)
  }

  const navCategories = [
    {
      id: 'dashboard',
      label: t('dashboard.label') || 'Telemetry Hub',
      path: '/',
      icon: '📊',
      permission: null,
      subItems: [],
    },
    {
      id: 'patients',
      label: t('patients.label') || 'Patient Registry',
      path: '/patients',
      icon: '👥',
      permission: Permissions.ReadPatients,
      subItems: [
        {
          label: t('patients.patientsList') || 'Active Directory',
          path: '/patients',
          permission: Permissions.ReadPatients,
        },
        {
          label: t('patients.newPatient') || '+ Register Patient',
          path: '/patients/new',
          permission: Permissions.WritePatients,
        },
      ],
    },
    {
      id: 'appointments',
      label: t('scheduling.label') || 'Appointments',
      path: '/appointments',
      icon: '📅',
      permission: Permissions.ReadAppointments,
      subItems: [
        {
          label: t('scheduling.appointments.schedule') || 'Master Calendar',
          path: '/appointments',
          permission: Permissions.ReadAppointments,
        },
        {
          label: t('scheduling.appointments.new') || '+ Book Consultation',
          path: '/appointments/new',
          permission: Permissions.WriteAppointments,
        },
      ],
    },
    {
      id: 'medications',
      label: t('medications.label') || 'Medications',
      path: '/medications',
      icon: '💊',
      permission: Permissions.ViewMedications,
      subItems: [
        {
          label: t('medications.requests.label') || 'Prescription Queue',
          path: '/medications',
          permission: Permissions.ViewMedications,
        },
        {
          label: t('medications.requests.new') || '+ Order Medication',
          path: '/medications/new',
          permission: Permissions.RequestMedication,
        },
      ],
    },
    {
      id: 'labs',
      label: t('labs.label') || 'Laboratory',
      path: '/labs',
      icon: '🧪',
      permission: Permissions.ViewLabs,
      subItems: [
        {
          label: t('labs.requests.label') || 'Diagnostic Worklist',
          path: '/labs',
          permission: Permissions.ViewLabs,
        },
        {
          label: t('labs.requests.new') || '+ Request Lab Test',
          path: '/labs/new',
          permission: Permissions.RequestLab,
        },
      ],
    },
    {
      id: 'imaging',
      label: t('imagings.label') || 'Radiology & Imaging',
      path: '/imaging',
      icon: '🩻',
      permission: Permissions.ViewImagings,
      subItems: [
        {
          label: t('imagings.requests.label') || 'Scan Requests',
          path: '/imaging',
          permission: Permissions.ViewImagings,
        },
        {
          label: t('imagings.requests.new') || '+ Order Scan',
          path: '/imaging/new',
          permission: Permissions.RequestImaging,
        },
      ],
    },
    {
      id: 'incidents',
      label: t('incidents.label') || 'Safety Incidents',
      path: '/incidents',
      icon: '⚠️',
      permission: Permissions.ViewIncidents,
      subItems: [
        {
          label: t('incidents.reports.label') || 'Incident Register',
          path: '/incidents',
          permission: Permissions.ViewIncidents,
        },
        {
          label: t('incidents.reports.new') || '+ Report Occurrence',
          path: '/incidents/new',
          permission: Permissions.ReportIncident,
        },
        {
          label: t('incidents.visualize.label') || 'Incident Analytics',
          path: '/incidents/visualize',
          permission: Permissions.ViewIncidentWidgets,
        },
      ],
    },
  ]

  return (
    <aside
      className={`aethera-nav-rail d-none d-md-flex ${sidebarCollapsed ? 'collapsed' : ''}`}
      aria-label="Clinical Navigation Rail"
    >
      {/* Rail Collapse Toggle */}
      <div className="aethera-rail-header">
        {!sidebarCollapsed && (
          <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#64748b', letterSpacing: '0.08em' }}>
            CLINICAL MODULES
          </span>
        )}
        <button
          onClick={() => dispatch(updateSidebar())}
          style={{
            background: 'rgba(79, 70, 229, 0.15)',
            border: '1px solid rgba(79, 70, 229, 0.3)',
            borderRadius: '6px',
            color: '#00e5ff',
            width: '28px',
            height: '28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            marginLeft: sidebarCollapsed ? 'auto' : '0',
            marginRight: sidebarCollapsed ? 'auto' : '0',
          }}
          title={sidebarCollapsed ? 'Expand Navigation Rail' : 'Collapse Navigation Rail'}
        >
          <span style={{ fontSize: '0.75rem' }}>{sidebarCollapsed ? '▶' : '◀'}</span>
        </button>
      </div>

      {/* Nav Items List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0.5rem 0' }}>
        {navCategories.map((cat) => {
          if (cat.permission && !permissions.includes(cat.permission)) {
            return null
          }

          const isCurrentActive =
            cat.path === '/'
              ? pathname === '/'
              : pathname.startsWith(cat.path) ||
                (cat.id === 'imaging' && pathname.startsWith('/imagings'))
          const isExpanded =
            !sidebarCollapsed && (expandedSection === cat.id || isCurrentActive)

          return (
            <div key={cat.id} style={{ marginBottom: '0.2rem' }}>
              <div
                className={`aethera-rail-item ${isCurrentActive ? 'active' : ''}`}
                onClick={() => {
                  navigateTo(cat.path)
                  if (cat.subItems.length > 0 && !sidebarCollapsed) {
                    toggleSection(cat.id)
                  }
                }}
                title={sidebarCollapsed ? cat.label : undefined}
              >
                <div className="aethera-rail-icon">{cat.icon}</div>
                {!sidebarCollapsed && (
                  <div
                    style={{
                      display: 'flex',
                      flex: 1,
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span className={isCurrentActive ? 'active' : ''}>{cat.label}</span>
                    {cat.subItems.length > 0 && (
                      <span style={{ fontSize: '0.65rem', opacity: 0.6 }}>
                        {isExpanded ? '▲' : '▼'}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Sub-items Accordion */}
              {!sidebarCollapsed && isExpanded && cat.subItems.length > 0 && (
                <div
                  style={{
                    marginLeft: '2rem',
                    marginRight: '0.75rem',
                    paddingLeft: '0.75rem',
                    borderLeft: '1px solid rgba(79, 70, 229, 0.3)',
                    marginTop: '0.25rem',
                    marginBottom: '0.5rem',
                  }}
                >
                  {cat.subItems.map((sub) => {
                    if (sub.permission && !permissions.includes(sub.permission)) {
                      return null
                    }
                    const isSubActive =
                      pathname === sub.path ||
                      (cat.id === 'imaging' &&
                        ((pathname === '/imagings' && sub.path === '/imaging') ||
                          (pathname === '/imagings/new' && sub.path === '/imaging/new')))

                    return (
                      <div
                        key={sub.path}
                        className={`aethera-rail-sub-item ${isSubActive ? 'active' : ''}`}
                        onClick={() => navigateTo(sub.path)}
                        style={{
                          padding: '0.45rem 0.65rem',
                          borderRadius: '6px',
                          fontSize: '0.8rem',
                          color: isSubActive ? '#00e5ff' : '#94a3b8',
                          background: isSubActive ? 'rgba(0, 229, 255, 0.1)' : 'transparent',
                          fontWeight: isSubActive ? 600 : 400,
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                          marginBottom: '0.15rem',
                        }}
                        onMouseEnter={(e) => {
                          if (!isSubActive) {
                            e.currentTarget.style.color = '#fff'
                            e.currentTarget.style.background = 'rgba(79, 70, 229, 0.12)'
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isSubActive) {
                            e.currentTarget.style.color = '#94a3b8'
                            e.currentTarget.style.background = 'transparent'
                          }
                        }}
                      >
                        <span className={isSubActive ? 'active' : ''}>{sub.label}</span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Footer System Telemetry Status */}
      {!sidebarCollapsed && (
        <div
          style={{
            padding: '1rem 1.25rem',
            borderTop: '1px solid rgba(79, 70, 229, 0.2)',
            background: 'rgba(6, 11, 24, 0.6)',
          }}
        >
          <div style={{ fontSize: '0.68rem', color: '#64748b', fontWeight: 600 }}>
            FIELD NODE V2.0 // OFFLINE MESH
          </div>
          <div style={{ fontSize: '0.72rem', color: '#00e676', marginTop: '0.2rem' }}>
            ● Zero-Latency Local I/O
          </div>
        </div>
      )}
    </aside>
  )
}

export default Sidebar
