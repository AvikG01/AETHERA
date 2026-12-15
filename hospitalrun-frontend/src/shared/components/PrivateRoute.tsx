import React from 'react'
import { useSelector } from 'react-redux'
import { Route, Redirect, RouteProps } from 'react-router-dom'

import { RootState } from '../store'

interface PrivateRouteProps extends RouteProps {
  component: React.ComponentType<any>
  isAuthenticated?: boolean
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({
  component: Component,
  isAuthenticated,
  ...rest
}) => {
  const user = useSelector((state: RootState) => state.user.user)
  const isUserLoggedIn = Boolean(user && user.id)

  const routeComponent = (props: any) => {
    // 1. Unauthenticated -> Redirect immediately to futuristic login gateway
    if (!isUserLoggedIn) {
      return (
        <Redirect
          to={{
            pathname: '/login',
            state: { from: props.location },
          }}
        />
      )
    }

    // 2. Authenticated but lacks specific role permission for this view
    if (isAuthenticated === false) {
      return (
        <Redirect
          to={{
            pathname: '/',
            state: { unauthorized: true, from: props.location },
          }}
        />
      )
    }

    // 3. Authenticated and Authorized
    return <Component {...props} />
  }

  return <Route {...rest} render={routeComponent} />
}

export default PrivateRoute
