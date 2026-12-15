import React, { useState, useRef, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useHistory } from 'react-router-dom'

import { logout } from '../../../user/user-slice'
import useTranslator from '../../hooks/useTranslator'
import { RootState } from '../../store'
import pageMap from './pageMap'

const Navbar: React.FC = () => {
  const dispatch = useDispatch()
  const history = useHistory()
  const { t } = useTranslator()
  const { permissions, user } = useSelector((state: RootState) => state.user)

  const [addMenuOpen, setAddMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  const addMenuRef = useRef<HTMLDivElement>(null)
  const userMenuRef = useRef<HTMLDivElement>(null)

  // Click outside to close dropdowns
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (addMenuRef.current && !addMenuRef.current.contains(event.target as Node)) {
        setAddMenuOpen(false)
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const navigateTo = (path: string) => {
    history.push(path)
    setAddMenuOpen(false)
    setUserMenuOpen(false)
  }

  const authorizedPages = Object.values(pageMap).filter(
    (page) => !page.permission || permissions.includes(page.permission),
  )

  return (
    <header className="aethera-hud-header">
      {/* Brand & UNESCO Identity */}
      <div className="d-flex align-items-center" style={{ gap: '1.25rem' }}>
        <div
          className="aethera-brand-mark"
          onClick={() => navigateTo('/')}
          style={{ cursor: 'pointer' }}
        >
          <div className="aethera-brand-logo">▲</div>
          <div>
            <div className="d-flex align-items-center" style={{ gap: '0.5rem' }}>
              <span className="aethera-brand-text">AETHERA</span>
              <span className="aethera-unesco-badge">UNESCO DPG</span>
            </div>
            <div style={{ fontSize: '0.62rem', color: '#64748b', letterSpacing: '0.04em' }}>
              HospitalRun Global Tele-Health Architecture
            </div>
          </div>
        </div>
      </div>

      {/* Center Telemetry & Sync Pulse */}
      <div className="d-none d-lg-flex align-items-center" style={{ gap: '1rem' }}>
        <div className="aethera-sync-indicator">
          <div className="aethera-pulse-dot" />
          <span>COUCHDB :5984 // LOCAL POUCHDB SYNC ACTIVE</span>
        </div>
      </div>

      {/* Right Controls: Quick Add & User HUD */}
      <div className="aethera-telemetry-cluster">
        {/* Navigation Action Dropdown Button */}
        <div ref={addMenuRef} style={{ position: 'relative' }}>
          <button
            className="aethera-btn aethera-btn-accent aethera-dispatch-trigger"
            onClick={() => setAddMenuOpen(!addMenuOpen)}
            style={{
              fontSize: '0.8rem',
              padding: '0.45rem 0.9rem',
              minHeight: '34px',
              minWidth: '40px',
              display: 'flex',
              alignItems: 'center',
            }}
            aria-label="Clinical Dispatch"
          />

          {addMenuOpen && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                right: 0,
                width: '260px',
                background: 'rgba(12, 20, 39, 0.96)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                border: '1px solid rgba(0, 229, 255, 0.3)',
                borderRadius: '10px',
                boxShadow: '0 12px 35px rgba(0,0,0,0.7)',
                padding: '0.4rem',
                zIndex: 1100,
                maxHeight: '400px',
                overflowY: 'auto',
              }}
            >
              <div
                style={{
                  fontSize: '0.68rem',
                  padding: '0.5rem 0.75rem 0.25rem',
                  color: '#64748b',
                  textTransform: 'uppercase',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                }}
              >
                Clinical Action Dispatch
              </div>
              {authorizedPages.map((page) => (
                <button
                  key={page.path + page.label}
                  type="button"
                  onClick={() => navigateTo(page.path)}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    background: 'transparent',
                    border: 'none',
                    padding: '0.55rem 0.85rem',
                    borderRadius: '6px',
                    fontSize: '0.82rem',
                    color: '#f1f5f9',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.6rem',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(79, 70, 229, 0.25)'
                    e.currentTarget.style.color = '#00e5ff'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent'
                    e.currentTarget.style.color = '#f1f5f9'
                  }}
                >
                  {page.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* User Account HUD Container */}
        <div className="nav-account" ref={userMenuRef} style={{ position: 'relative' }}>
          <div
            className="aethera-user-pill"
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            style={{ cursor: 'pointer' }}
          >
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #4f46e5, #00e5ff)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.78rem',
                color: '#fff',
              }}
            >
              {user?.givenName ? user.givenName[0].toUpperCase() : 'U'}
            </div>
            <div className="d-none d-sm-block text-left">
              <div style={{ fontWeight: 600, color: '#f1f5f9', lineHeight: 1.1 }}>
                {user?.givenName ? `${user.givenName} ${user.familyName || ''}` : 'UNESCO Officer'}
              </div>
              <div style={{ fontSize: '0.68rem', color: '#00e676', letterSpacing: '0.04em' }}>
                ONLINE // VERIFIED
              </div>
            </div>
            <span style={{ fontSize: '0.6rem', opacity: 0.6, marginLeft: '0.2rem' }}>▼</span>
          </div>

          {userMenuOpen && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                right: 0,
                width: '240px',
                background: 'rgba(12, 20, 39, 0.95)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                border: '1px solid rgba(79, 70, 229, 0.35)',
                borderRadius: '10px',
                boxShadow: '0 12px 35px rgba(0,0,0,0.7)',
                padding: '0.5rem',
                zIndex: 1100,
              }}
            >
              <div
                style={{
                  padding: '0.6rem 0.85rem',
                  borderBottom: '1px solid rgba(79, 70, 229, 0.2)',
                  marginBottom: '0.35rem',
                }}
              >
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fff' }}>
                  {user?.givenName} {user?.familyName}
                </div>
                <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                  {t('user.login.currentlySignedInAs')} {user?.givenName} {user?.familyName}
                </div>
              </div>

              <div
                onClick={() => navigateTo('/settings')}
                style={{
                  padding: '0.6rem 0.85rem',
                  borderRadius: '6px',
                  fontSize: '0.83rem',
                  color: '#f1f5f9',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(79, 70, 229, 0.2)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent'
                }}
              >
                <span>⚙️</span>
                <span>settings.label</span>
              </div>

              <div
                onClick={() => {
                  dispatch(logout())
                  navigateTo('/login')
                }}
                style={{
                  padding: '0.6rem 0.85rem',
                  borderRadius: '6px',
                  fontSize: '0.83rem',
                  color: '#ff80ab',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 23, 68, 0.15)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent'
                }}
              >
                <span>🚪</span>
                <span>{t('actions.logout') || 'Sign Out'}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default Navbar
