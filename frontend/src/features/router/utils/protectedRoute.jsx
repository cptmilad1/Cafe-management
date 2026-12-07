import { Navigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useLogin } from '../../shared/store/useLogin'

function ProtectedRoute({ children, allowedRoles = ['user', 'admin', 'driver'] }) {
  const { t } = useTranslation()
  const { user, loading } = useLogin()

  if (loading) {
    return <div className="loading-state"><span className="loading-spinner" />{t("Loading account...")}</div>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/login" replace />
  }

  return children
}

export default ProtectedRoute
