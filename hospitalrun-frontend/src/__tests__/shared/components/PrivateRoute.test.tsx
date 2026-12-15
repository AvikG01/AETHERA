import { render, screen } from '@testing-library/react'
import React from 'react'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Switch } from 'react-router-dom'
import configureMockStore from 'redux-mock-store'
import thunk from 'redux-thunk'

import PrivateRoute from '../../../shared/components/PrivateRoute'
import Permissions from '../../../shared/model/Permissions'
import { RootState } from '../../../shared/store'

const mockStore = configureMockStore<Partial<RootState>, any>([thunk])

describe('PrivateRoute navigation guard', () => {
  const ProtectedComponent = () => <div>Protected Clinical Data</div>
  const LoginComponent = () => <div>AETHERA Login Gate</div>
  const DashboardComponent = () => <div>AETHERA Dashboard</div>

  it('redirects unauthenticated user to /login', () => {
    const store = mockStore({
      user: {
        user: undefined,
        permissions: [],
      },
    })

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/protected']}>
          <Switch>
            <Route path="/login" component={LoginComponent} />
            <PrivateRoute path="/protected" component={ProtectedComponent} />
          </Switch>
        </MemoryRouter>
      </Provider>,
    )

    expect(screen.getByText('AETHERA Login Gate')).toBeInTheDocument()
    expect(screen.queryByText('Protected Clinical Data')).not.toBeInTheDocument()
  })

  it('renders protected component when user is authenticated', () => {
    const store = mockStore({
      user: {
        user: {
          id: 'user-123',
          givenName: 'John',
          familyName: 'Doe',
        },
        permissions: [Permissions.ReadPatients],
      },
    })

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/protected']}>
          <Switch>
            <Route path="/login" component={LoginComponent} />
            <PrivateRoute path="/protected" component={ProtectedComponent} />
          </Switch>
        </MemoryRouter>
      </Provider>,
    )

    expect(screen.getByText('Protected Clinical Data')).toBeInTheDocument()
    expect(screen.queryByText('AETHERA Login Gate')).not.toBeInTheDocument()
  })

  it('redirects to / when user is authenticated but lacks specific permission', () => {
    const store = mockStore({
      user: {
        user: {
          id: 'user-123',
          givenName: 'John',
          familyName: 'Doe',
        },
        permissions: [],
      },
    })

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/protected']}>
          <Switch>
            <Route exact path="/" component={DashboardComponent} />
            <PrivateRoute path="/protected" isAuthenticated={false} component={ProtectedComponent} />
          </Switch>
        </MemoryRouter>
      </Provider>,
    )

    expect(screen.getByText('AETHERA Dashboard')).toBeInTheDocument()
    expect(screen.queryByText('Protected Clinical Data')).not.toBeInTheDocument()
  })
})
