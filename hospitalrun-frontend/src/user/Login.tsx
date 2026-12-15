import React, { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useHistory, useLocation } from 'react-router-dom'

import useTranslator from '../shared/hooks/useTranslator'
import { RootState } from '../shared/store'
import { login, clearLoginError } from './user-slice'

interface LocationState {
  from?: {
    pathname: string
  }
}

const Login: React.FC = () => {
  const { t } = useTranslator()
  const dispatch = useDispatch()
  const history = useHistory()
  const location = useLocation<LocationState>()

  const user = useSelector((state: RootState) => state.user.user)
  const loginError = useSelector((state: RootState) => state.user.loginError)

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)

  // Redirect if already authenticated
  useEffect(() => {
    if (user && user.id) {
      const destination = location.state?.from?.pathname || '/'
      history.replace(destination)
    }
  }, [user, history, location])

  // Clear submission spinner when error arrives
  useEffect(() => {
    if (loginError) {
      setIsSubmitting(false)
    }
  }, [loginError])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setValidationError(null)

    if (!username.trim() || !password) {
      setValidationError('Please enter both clinical ID and passkey to authenticate.')
      return
    }

    setIsSubmitting(true)
    dispatch(clearLoginError())
    dispatch(login(username.trim(), password))
  }

  const handleQuickLogin = (demoUser: string, demoPass: string) => {
    setUsername(demoUser)
    setPassword(demoPass)
    setValidationError(null)
    dispatch(clearLoginError())
    setIsSubmitting(true)
    dispatch(login(demoUser, demoPass))
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100vw',
        background: 'radial-gradient(ellipse at 50% 20%, #0f1c3f 0%, #060b18 70%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        position: 'relative',
        overflow: 'hidden',
        color: '#f8fafc',
      }}
    >
      {/* Ambient background glow elements */}
      <div
        style={{
          position: 'absolute',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0, 229, 255, 0.08) 0%, transparent 70%)',
          top: '5%',
          left: '10%',
          filter: 'blur(40px)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: '600px',
          height: '600px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(79, 70, 229, 0.1) 0%, transparent 70%)',
          bottom: '5%',
          right: '10%',
          filter: 'blur(50px)',
          pointerEvents: 'none',
        }}
      />

      {/* Main Glassmorphic Access Terminal */}
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          background: 'rgba(12, 20, 39, 0.88)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(0, 229, 255, 0.28)',
          borderRadius: '16px',
          padding: '2.5rem 2rem',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6), 0 0 40px rgba(0, 229, 255, 0.12)',
          position: 'relative',
          zIndex: 10,
        }}
      >
        {/* UNESCO Global Health Mission Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.35rem 0.85rem',
              borderRadius: '20px',
              background: 'rgba(255, 179, 0, 0.12)',
              border: '1px solid rgba(255, 179, 0, 0.35)',
              color: '#ffb300',
              fontSize: '0.72rem',
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              marginBottom: '1rem',
            }}
          >
            <span>🌐</span> UNESCO DIGITAL PUBLIC GOOD
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.75rem',
              marginBottom: '0.5rem',
            }}
          >
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #00e5ff 0%, #4f46e5 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 16px rgba(0, 229, 255, 0.45)',
                fontSize: '1.25rem',
              }}
            >
              ✚
            </div>
            <h1
              style={{
                margin: 0,
                fontSize: '1.6rem',
                fontWeight: 800,
                letterSpacing: '-0.02em',
                background: 'linear-gradient(135deg, #ffffff 40%, #00e5ff 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              AETHERA
            </h1>
          </div>

          <p
            style={{
              margin: 0,
              fontSize: '0.82rem',
              color: '#94a3b8',
              letterSpacing: '0.02em',
            }}
          >
            Global Tele-Health & Epidemiological Relief Architecture
          </p>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              marginTop: '0.75rem',
              fontSize: '0.72rem',
              color: '#00e676',
              fontFamily: 'var(--aethera-font-mono, monospace)',
            }}
          >
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: '#00e676',
                boxShadow: '0 0 8px #00e676',
                display: 'inline-block',
              }}
            />
            COUCHDB :5984 PBKDF2 SECURITY ENCLAVE
          </div>
        </div>

        {/* Error Alert Display */}
        {(validationError || loginError) && (
          <div
            style={{
              padding: '0.85rem 1rem',
              borderRadius: '8px',
              background: 'rgba(255, 23, 68, 0.12)',
              border: '1px solid rgba(255, 23, 68, 0.35)',
              color: '#ff80ab',
              fontSize: '0.82rem',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.6rem',
              lineHeight: 1.4,
            }}
          >
            <span style={{ fontSize: '1rem', flexShrink: 0 }}>⚠️</span>
            <div>
              <div style={{ fontWeight: 700, color: '#ff1744', textTransform: 'uppercase' }}>
                ACCESS RESTRICTED
              </div>
              {validationError ||
                (loginError?.message ? t(loginError.message) : 'Invalid operator credentials.')}
            </div>
          </div>
        )}

        {/* Authentication Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label
              htmlFor="username"
              style={{
                display: 'block',
                fontSize: '0.78rem',
                fontWeight: 600,
                color: '#cbd5e1',
                marginBottom: '0.5rem',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                cursor: 'pointer',
              }}
            >
              Operator Identity / Username
            </label>
            <div style={{ position: 'relative' }}>
              <span
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#64748b',
                  fontSize: '0.95rem',
                  pointerEvents: 'none',
                  zIndex: 2,
                  userSelect: 'none',
                }}
              >
                👤
              </span>
              <input
                id="username"
                name="username"
                type="text"
                className="aethera-login-input"
                value={username}
                autoFocus
                onChange={(e) => {
                  setUsername(e.target.value)
                  if (loginError) dispatch(clearLoginError())
                }}
                placeholder="Enter operator username..."
                autoComplete="username"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              style={{
                display: 'block',
                fontSize: '0.78rem',
                fontWeight: 600,
                color: '#cbd5e1',
                marginBottom: '0.5rem',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                cursor: 'pointer',
              }}
            >
              Cryptographic Passkey
            </label>
            <div style={{ position: 'relative' }}>
              <span
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#64748b',
                  fontSize: '0.95rem',
                  pointerEvents: 'none',
                  zIndex: 2,
                  userSelect: 'none',
                }}
              >
                🔒
              </span>
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                className="aethera-login-input aethera-login-input-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (loginError) dispatch(clearLoginError())
                }}
                placeholder="Enter cryptographic key..."
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  padding: '0.25rem',
                  zIndex: 2,
                }}
                aria-label={showPassword ? 'Hide passkey' : 'Show passkey'}
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              marginTop: '0.5rem',
              padding: '0.85rem 1.5rem',
              borderRadius: '8px',
              border: 'none',
              background: 'linear-gradient(135deg, #00e5ff 0%, #4f46e5 100%)',
              color: '#ffffff',
              fontSize: '0.92rem',
              fontWeight: 700,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
              boxShadow: '0 4px 18px rgba(0, 229, 255, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              transition: 'all 0.2s ease',
              opacity: isSubmitting ? 0.75 : 1,
            }}
          >
            {isSubmitting ? (
              <>
                <span
                  style={{
                    display: 'inline-block',
                    width: '14px',
                    height: '14px',
                    border: '2px solid rgba(255,255,255,0.3)',
                    borderTopColor: '#fff',
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite',
                  }}
                />
                VERIFYING PBKDF2 HASH...
              </>
            ) : (
              <>
                <span>🛡️</span> AUTHENTICATE & ENTER CLINICAL HUD
              </>
            )}
          </button>
        </form>

        {/* Rapid One-Click Demonstration Credentials */}
        <div
          style={{
            marginTop: '2rem',
            paddingTop: '1.25rem',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          <div
            style={{
              fontSize: '0.72rem',
              color: '#64748b',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              fontWeight: 700,
              marginBottom: '0.75rem',
              textAlign: 'center',
            }}
          >
            Instant Evaluation Credentials (CouchDB 3.3.0)
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            <button
              type="button"
              onClick={() => handleQuickLogin('username', 'password')}
              style={{
                padding: '0.5rem 0.6rem',
                borderRadius: '6px',
                background: 'rgba(0, 229, 255, 0.06)',
                border: '1px solid rgba(0, 229, 255, 0.22)',
                color: '#e2e8f0',
                fontSize: '0.75rem',
                cursor: 'pointer',
                textAlign: 'center',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(0, 229, 255, 0.14)'
                e.currentTarget.style.borderColor = '#00e5ff'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(0, 229, 255, 0.06)'
                e.currentTarget.style.borderColor = 'rgba(0, 229, 255, 0.22)'
              }}
            >
              <div style={{ color: '#00e5ff', fontWeight: 600 }}>Clinician John Doe</div>
              <div style={{ fontSize: '0.68rem', color: '#94a3b8' }}>username / password</div>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('admin', 'password')}
              style={{
                padding: '0.5rem 0.6rem',
                borderRadius: '6px',
                background: 'rgba(79, 70, 229, 0.08)',
                border: '1px solid rgba(79, 70, 229, 0.3)',
                color: '#e2e8f0',
                fontSize: '0.75rem',
                cursor: 'pointer',
                textAlign: 'center',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(79, 70, 229, 0.2)'
                e.currentTarget.style.borderColor = '#4f46e5'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(79, 70, 229, 0.08)'
                e.currentTarget.style.borderColor = 'rgba(79, 70, 229, 0.3)'
              }}
            >
              <div style={{ color: '#818cf8', fontWeight: 600 }}>System Admin</div>
              <div style={{ fontSize: '0.68rem', color: '#94a3b8' }}>admin / password</div>
            </button>
          </div>
        </div>

        {/* Security & Cryptography Telemetry Footnote */}
        <div
          style={{
            marginTop: '1.5rem',
            textAlign: 'center',
            fontSize: '0.68rem',
            color: '#64748b',
            display: 'flex',
            justifyContent: 'center',
            gap: '1rem',
            fontFamily: 'var(--aethera-font-mono, monospace)',
          }}
        >
          <span>LOCK: PBKDF2</span>
          <span>•</span>
          <span>SYNC: HTTP COOKIE</span>
          <span>•</span>
          <span>OFFLINE: INDEXEDDB</span>
        </div>
      </div>
    </div>
  )
}

export default Login
