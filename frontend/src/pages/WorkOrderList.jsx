import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { workOrderService } from '../services/api'
import Loading from '../components/Loading'
import ErrorMessage from '../components/ErrorMessage'
import { STATUS_LABELS, STATUS_BADGE_CLASSES } from '../utils/workOrderStatus'

const WorkOrderList = () => {
  const navigate = useNavigate()
  const [workOrders, setWorkOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState({
    status: '',
    plate: ''
  })
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0
  })

  const fetchWorkOrders = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await workOrderService.getAll({
        status: filters.status || undefined,
        plate: filters.plate || undefined,
        page: pagination.page,
        pageSize: pagination.pageSize
      })
      
      
      const data = response.data
      setWorkOrders(Array.isArray(data) ? data : data.data || [])
      
      if (data.total !== undefined) {
        setPagination(prev => ({
          ...prev,
          total: data.total,
          totalPages: data.totalPages || Math.ceil(data.total / pagination.pageSize)
        }))
      }
    } catch (err) {
      setError(err.message || 'Error al cargar las órdenes de trabajo')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchWorkOrders()
  }, [filters.status, filters.plate, pagination.page])

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }))
    setPagination(prev => ({ ...prev, page: 1 }))
  }

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }))
  }

  const formatDate = (dateString) => {
    if (!dateString) return '-'
    const date = new Date(dateString)
    return date.toLocaleDateString('es-ES')
  }

  const formatCurrency = (amount) => {
    if (!amount) return '$0'
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(amount)
  }

  if (loading && workOrders.length === 0) {
    return <Loading message="Cargando órdenes de trabajo..." />
  }

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Órdenes de Trabajo</h2>
        <button className="btn btn-primary" onClick={() => navigate('/work-orders/new')}>
          Nueva Orden
        </button>
      </div>

      <ErrorMessage message={error} onClose={() => setError('')} />

      <div className="filters">
        <div className="form-group">
          <label>Filtrar por Estado</label>
          <select
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
          >
            <option value="">Todos</option>
            <option value="RECIBIDA">Recibida</option>
            <option value="DIAGNOSTICO">En Diagnóstico</option>
            <option value="EN_PROCESO">En Proceso</option>
            <option value="LISTA">Lista</option>
            <option value="ENTREGADA">Entregada</option>
            <option value="CANCELADA">Cancelada</option>
          </select>
        </div>

        <div className="form-group">
          <label>Filtrar por Placa</label>
          <input
            type="text"
            placeholder="Buscar por placa..."
            value={filters.plate}
            onChange={(e) => handleFilterChange('plate', e.target.value)}
          />
        </div>
      </div>

      {loading && workOrders.length > 0 && (
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></div>
        </div>
      )}

      {workOrders.length === 0 && !loading ? (
        <div className="card">
          <p style={{ textAlign: 'center', color: '#666' }}>No se encontraron órdenes de trabajo</p>
        </div>
      ) : (
        <>
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Placa</th>
                  <th>Cliente</th>
                  <th>Estado</th>
                  <th>Fecha Entrada</th>
                  <th>Total</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {workOrders.map((order) => {
                  const bike = order.Bike || order.bike || null
                  const client = bike?.Client || bike?.client || null
                  return (
                    <tr key={order.id}>
                      <td>{order.id}</td>
                      <td>{bike?.plate || '-'}</td>
                      <td>{client?.name || '-'}</td>
                      <td>
                        <span className={`badge ${STATUS_BADGE_CLASSES[order.status] || ''}`}>
                          {STATUS_LABELS[order.status] || order.status}
                        </span>
                      </td>
                      <td>{formatDate(order.entryDate)}</td>
                      <td>{formatCurrency(order.total)}</td>
                      <td>
                        <button
                          className="btn btn-secondary"
                          style={{ padding: '5px 10px', fontSize: '12px' }}
                          onClick={() => navigate(`/work-orders/${order.id}`)}
                        >
                          Ver Detalle
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {pagination.totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
              >
                Anterior
              </button>
              <span>
                Página {pagination.page} de {pagination.totalPages} ({pagination.total} total)
              </span>
              <button
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page >= pagination.totalPages}
              >
                Siguiente
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default WorkOrderList
