import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom'
import WorkOrderList from './pages/WorkOrderList'
import CreateWorkOrder from './pages/CreateWorkOrder'
import WorkOrderDetail from './pages/WorkOrderDetail'

function App() {
  return (
    <Router>
      <div className="header">
        <h1>🏍️ Taller de Motos</h1>
        <nav>
          <NavLink to="/work-orders" end>
            Órdenes de Trabajo
          </NavLink>
        </nav>
      </div>
      
      <Routes>
        <Route path="/work-orders" element={<WorkOrderList />} />
        <Route path="/work-orders/new" element={<CreateWorkOrder />} />
        <Route path="/work-orders/:id" element={<WorkOrderDetail />} />
        <Route path="/" element={<WorkOrderList />} />
      </Routes>
    </Router>
  )
}

export default App
