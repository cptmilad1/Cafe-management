import { Suspense, lazy, useEffect, useRef } from 'react'
import { Routes, Route, useLocation } from 'react-router'
import { useTranslation } from 'react-i18next'
import orgRoutes from './utils/orgRoutes'
import request from '../shared/api/createRequest'
import { useLogin } from '../shared/store/useLogin'
const Layout = lazy(()=>import('../layout/Layout'))


function Router() {
  const { t } = useTranslation()
  const location = useLocation()
  const previousPath = useRef(location.pathname)
  const { user, setSession, clearSession, setAuthError, lockDashboard } = useLogin()

  useEffect(() => {
    const wasOnDashboard = previousPath.current === '/dashboard'
    previousPath.current = location.pathname

    if (wasOnDashboard && location.pathname !== '/dashboard' && user) {
      lockDashboard()
      request('auth/lock', { method: 'POST' }).catch((error) => {
        if (error.status === 401) clearSession()
        else setAuthError(error.message)
      })
    }
  }, [clearSession, location.pathname, lockDashboard, setAuthError, user])

  useEffect(() => {
    let active = true
    window.addEventListener('auth:session-expired', clearSession)
    request('auth/refresh', { method: 'POST' })
      .then(({ data }) => {
        if (active) setSession(data.user, false)
      })
      .catch((error) => {
        if (!active) return
        if (useLogin.getState().user) return
        if (error.status === 401) clearSession()
        else setAuthError(error.message)
      })
    return () => {
      active = false
      window.removeEventListener('auth:session-expired', clearSession)
    }
  }, [clearSession, setAuthError, setSession])

  return (
    <Suspense fallback={<h1 className='flex justify-center items-center text-7xl'>{t("Loading")}</h1>}>
        <Routes>
            {orgRoutes().map((route, index)=>(
                <Route key={index} path={route.path} element={route.layout ? <Layout>{route.element}</Layout> : route.element}/>
            ))}
        </Routes>
    </Suspense>
  )
}

export default Router