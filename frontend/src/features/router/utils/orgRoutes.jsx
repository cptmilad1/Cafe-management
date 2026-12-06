import HomePage from "../../home/HomePage"

function orgRoutes() {
  const org_routes = [
    {path: '/', element: <HomePage />, layout: true},
    {path: '/dashboard', element: <h1>dashboard</h1>, layout: true},
    
  ]
  return org_routes
}

export default orgRoutes