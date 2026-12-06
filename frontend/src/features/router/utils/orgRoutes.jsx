import HomePage from "../../home/HomePage"
import Dashboard from "../../dashboard/dashboard"

function orgRoutes() {
  const org_routes = [
    {path: '/', element: <HomePage />, layout: true},
    {path: '/dashboard', element: <Dashboard />, layout: true},
    
  ]
  return org_routes
}

export default orgRoutes