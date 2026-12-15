/* eslint-disable no-console */

import { Spinner } from '@hospitalrun/components'
import React, { Suspense, useEffect, useState } from 'react'
import { ReactQueryDevtools } from 'react-query-devtools'
import { useDispatch } from 'react-redux'
import { BrowserRouter, Route, Switch } from 'react-router-dom'

import HospitalRun from './HospitalRun'
import { TitleProvider } from './page-header/title/TitleContext'
import { remoteDb } from './shared/config/pouchdb'
import Login from './user/Login'
import { getCurrentSession, logoutSuccess } from './user/user-slice'

const App: React.FC = () => {
  const dispatch = useDispatch()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    // Securely query CouchDB _session on mount
    remoteDb
      .getSession()
      .then((session) => {
        if (cancelled) {
          return
        }
        if (session.userCtx && session.userCtx.name) {
          dispatch(getCurrentSession(session.userCtx.name))
        } else {
          dispatch(logoutSuccess())
        }
      })
      .catch((e) => {
        console.warn('CouchDB _session verification offline or failed:', e)
        dispatch(logoutSuccess())
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [dispatch])

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          background: '#060b18',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1.25rem',
          color: '#00e5ff',
          fontFamily: 'Inter, system-ui, sans-serif',
        }}
      >
        <div
          style={{
            width: '42px',
            height: '42px',
            borderRadius: '50%',
            border: '3px solid rgba(0, 229, 255, 0.2)',
            borderTopColor: '#00e5ff',
            animation: 'spin 0.8s linear infinite',
          }}
        />
        <div
          style={{
            fontSize: '0.82rem',
            letterSpacing: '0.08em',
            color: '#94a3b8',
            fontFamily: 'var(--aethera-font-mono, monospace)',
          }}
        >
          CONNECTING TO SECURE TELEMETRY ENCLAVE...
        </div>
      </div>
    )
  }

  return (
    <>
      <BrowserRouter>
        <Suspense fallback={<Spinner color="blue" loading size={[10, 25]} type="ScaleLoader" />}>
          <Switch>
            <Route exact path="/login" component={Login} />
            <TitleProvider>
              <Route path="/" component={HospitalRun} />
            </TitleProvider>
          </Switch>
        </Suspense>
      </BrowserRouter>
      <ReactQueryDevtools initialIsOpen={false} />
    </>
  )
}

export default App
