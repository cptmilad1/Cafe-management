import HomePage from "../../home/HomePage"
import DashboardGate from "../../dashboard/DashboardGate"
import AuthPage from "../../auth/AuthPage"
import AccountPage from "../../auth/AccountPage"

function orgRoutes() {
  const org_routes = [
    {path: '/', element: <HomePage />, layout: true},
    {path: '/dashboard', element: <DashboardGate />, layout: true},
    {path: '/login', element: <AuthPage mode="login" />, layout: true},
    {path: '/signup', element: <AuthPage mode="signup" />, layout: true},
    {path: '/account', element: <AccountPage />, layout: true},
    
  ]
  return org_routes
}

export default orgRoutes