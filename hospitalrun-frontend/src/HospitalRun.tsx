import { Toaster } from '@hospitalrun/components'
import React from 'react'
import { useSelector } from 'react-redux'
import { Switch, Redirect } from 'react-router-dom'

import Dashboard from './dashboard/Dashboard'
import Imagings from './imagings/Imagings'
import Incidents from './incidents/Incidents'
import Labs from './labs/Labs'
import Medications from './medications/Medications'
import Breadcrumbs from './page-header/breadcrumbs/Breadcrumbs'
import { ButtonBarProvider } from './page-header/button-toolbar/ButtonBarProvider'
import ButtonToolBar from './page-header/button-toolbar/ButtonToolBar'
import { useTitle } from './page-header/title/TitleContext'
import Patients from './patients/Patients'
import Appointments from './scheduling/appointments/Appointments'
import Settings from './settings/Settings'
import Navbar from './shared/components/navbar/Navbar'
import { NetworkStatusMessage } from './shared/components/network-status'
import PrivateRoute from './shared/components/PrivateRoute'
import Sidebar from './shared/components/Sidebar'
import { RootState } from './shared/store'

const HospitalRun: React.FC = () => {
  const { title } = useTitle()
  const user = useSelector((state: RootState) => state.user.user)

  // Primary Security Guard: Redirect unauthenticated operators immediately to the login terminal
  if (!user || !user.id) {
    return <Redirect to="/login" />
  }

  return (
    <div className="aethera-app-shell">
      {/* Real-time Field Network Status Telemetry */}
      <NetworkStatusMessage />

      {/* Global AETHERA Clinical HUD Header */}
      <Navbar />

      {/* Body Canvas: Nav Rail + Viewport */}
      <div className="aethera-body-container">
        <Sidebar />

        <ButtonBarProvider>
          <main role="main" className="aethera-viewport">
            {/* Viewport Header with Action Toolbar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                paddingBottom: '1rem',
                marginBottom: '1rem',
                borderBottom: '1px solid rgba(79, 70, 229, 0.22)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div
                  style={{
                    width: '4px',
                    height: '24px',
                    borderRadius: '2px',
                    background: 'linear-gradient(180deg, #00e5ff, #4f46e5)',
                    boxShadow: '0 0 10px rgba(0, 229, 255, 0.5)',
                  }}
                />
                <h1
                  style={{
                    margin: 0,
                    fontSize: '1.45rem',
                    fontWeight: 700,
                    color: '#ffffff',
                    letterSpacing: '-0.01em',
                  }}
                >
                  {title}
                </h1>
              </div>

              <div>
                <ButtonToolBar />
              </div>
            </div>

            {/* Navigation Breadcrumbs */}
            <Breadcrumbs />

            {/* Strictly Protected Clinical Router Viewport */}
            <div style={{ minHeight: 'calc(100vh - 220px)' }}>
              <Switch>
                <PrivateRoute exact path="/" component={Dashboard} />
                <PrivateRoute path="/appointments" component={Appointments} />
                <PrivateRoute path="/patients" component={Patients} />
                <PrivateRoute path="/labs" component={Labs} />
                <PrivateRoute path="/medications" component={Medications} />
                <PrivateRoute path="/incidents" component={Incidents} />
                <PrivateRoute path="/settings" component={Settings} />
                <PrivateRoute path="/imaging" component={Imagings} />
                <Redirect to="/" />
              </Switch>
            </div>

            {/* Notification Toaster */}
            <Toaster autoClose={5000} hideProgressBar draggable />
          </main>
        </ButtonBarProvider>
      </div>
    </div>
  )
}

export default HospitalRun
