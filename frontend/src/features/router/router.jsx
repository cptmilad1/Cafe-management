import { Suspense, lazy, useEffect } from 'react'
import { Routes, Route } from 'react-router'
import { useTranslation } from 'react-i18next'
import orgRoutes from './utils/orgRoutes'
import request from '../shared/api/createRequest'
import { useLogin } from '../shared/store/useLogin'
const Layout = lazy(()=>import('../layout/Layout'))


function Router() {
  const { t } = useTranslation()
  const { setSession, clearSession, setAuthError } = useLogin()

  useEffect(() => {
    let active = true
    window.addEventListener('auth:session-expired', clearSession)
    request('auth/me')
      .then(({ data }) => {
        if (active) setSession(data.user, data.pinVerified)
      })
      .catch((error) => {
        if (!active) return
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