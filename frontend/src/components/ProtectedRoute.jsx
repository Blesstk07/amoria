import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import LoadingState from './states/LoadingState'
import ErrorState from './states/ErrorState'

function ProtectedRoute({ children }) {
  const { status, error, checkSession } = useAuth()
  const location = useLocation()

  if (status === 'loading') {
    return <LoadingState variant="page" message="Vérification de la session…" />
  }

  if (status === 'unauthenticated') {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    )
  }

  if (status === 'error') {
    return (
      <ErrorState
        message={error || 'Impossible de vérifier la session.'}
        onRetry={checkSession}
      />
    )
  }

  return children
}

export default ProtectedRoute
