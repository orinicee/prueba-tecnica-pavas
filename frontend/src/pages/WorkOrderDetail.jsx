import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { workOrderService } from '../services/api'
import Loading from '../components/Loading'
import ErrorMessage from '../components/ErrorMessage'
import SuccessMessage from '../components/SuccessMessage'
import { STATUS_LABELS, STATUS_BADGE_CLASSES, getNextValidStatuses, isValidTransition } from '../utils/workOrderStatus'

const WorkOrderDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [workOrder, setWorkOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [addingItem, setAddingItem] = useState(false)
  
  const [newItem, setNewItem] = useState({
    type: 'MANO_OBRA',
    description: '',
    count: '',
    unitValue: ''
  })

  const fetchWorkOrder = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await workOrderService.getById(id)
      console.log('WorkOrder data:', response.data) // Debug: ver estructura de datos
      setWorkOrder(response.data)
    } catch (err) {
      setError(err.message || 'Error al cargar la orden de trabajo')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchWorkOrder()
  }, [id])

  const handleStatusChange = async (newStatus) => {
    if (!isValidTransition(workOrder.status, newStatus)) {
      setError('Transición de estado no válida')
      return
    }

    try {
      setUpdatingStatus(true)
      setError('')
      await workOrderService.updateStatus(id, newStatus)
      setSuccess('Estado actualizado exitosamente')
      fetchWorkOrder()
    } catch (err) {
      setError(err.message || 'Error al actualizar el estado')
    } finally {
      setUpdatingStatus(false)
    }
  }

  const handleAddItem = async (e) => {
    e.preventDefault()
    
    if (!newItem.description.trim() || !newItem.count || !newItem.unitValue) {
      setError('Todos los campos del ítem son requeridos')
      return
    }

    if (parseFloat(newItem.count) <= 0) {
      setError('La cantidad debe ser mayor a 0')
      return
    }

    if (parseFloat(newItem.unitValue) < 0) {
      setError('El valor unitario no puede ser negativo')
      return
    }

    try {
      setAddingItem(true)
      setError('')
      await workOrderService.addItem(id, {
        type: newItem.type,
        description: newItem.description,
        count: parseFloat(newItem.count),
        unitValue: parseFloat(newItem.unitValue)
      })
      setSuccess('Ítem agregado exitosamente')
      setNewItem({
        type: 'MANO_OBRA',
        description: '',
        count: '',
        unitValue: ''
      })
      fetchWorkOrder()
    } catch (err) {
      setError(err.message || 'Error al agregar el ítem')
    } finally {
      setAddingItem(false)
    }
  }

  const handleDeleteItem = async (itemId) => {
    if (!window.confirm('¿Está seguro de eliminar este ítem?')) {
      return
    }

    try {
      setError('')
      await workOrderService.deleteItem(itemId)
      setSuccess('Ítem eliminado exitosamente')
      fetchWorkOrder()
    } catch (err) {
      setError(err.message || 'Error al eliminar el ítem')
    }
  }

  // Helper para obtener la moto (maneja diferentes estructuras de respuesta)
  const getBike = () => {
    return workOrder.Bike || workOrder.bike || null
  }

  // Helper para obtener el cliente (maneja diferentes estructuras de respuesta)
  const getClient = () => {
    const bike = getBike()
    if (!bike) return null
    return bike.Client || bike.client || null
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

  const calculateItemTotal = (item) => {
    return parseFloat(item.count) * parseFloat(item.unitValue)
  }

  if (loading) {
    return <Loading message="Cargando orden de trabajo..." />
  }

  if (!workOrder) {
    return (
      <div className="container">
        <ErrorMessage message="Orden de trabajo no encontrada" />
        <button className="btn btn-secondary" onClick={() => navigate('/work-orders')}>
          Volver al Listado
        </button>
      </div>
    )
  }

  const nextValidStatuses = getNextValidStatuses(workOrder.status)
  const items = workOrder.WorkOrderItems || workOrder.workOrderItems || workOrder.items || []
  const bike = getBike()
  const client = getClient()

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Orden de Trabajo #{workOrder.id}</h2>
        <button className="btn btn-secondary" onClick={() => navigate('/work-orders')}>
          Volver al Listado
        </button>
      </div>

      <ErrorMessage message={error} onClose={() => setError('')} />
      <SuccessMessage message={success} onClose={() => setSuccess('')} />

      {/* Información de Cliente y Moto */}
      <div className="card">
        <h3 style={{ marginBottom: '20px' }}>Información del Cliente y Moto</h3>
        {bike || client ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
            <div>
              <p><strong>Cliente:</strong> {client?.name || '-'}</p>
              <p><strong>Teléfono:</strong> {client?.phone || '-'}</p>
              <p><strong>Email:</strong> {client?.email || '-'}</p>
            </div>
            <div>
              <p><strong>Placa:</strong> {bike?.plate || '-'}</p>
              <p><strong>Marca:</strong> {bike?.brand || '-'}</p>
              <p><strong>Modelo:</strong> {bike?.model || '-'}</p>
              {bike?.cylinder && <p><strong>Cilindrada:</strong> {bike.cylinder}cc</p>}
            </div>
          </div>
        ) : (
          <p style={{ color: '#666', fontStyle: 'italic' }}>
            No se encontró información de cliente o moto. Verifica que el backend incluya las relaciones Bike y Client.
          </p>
        )}
      </div>

      {/* Información de la Orden */}
      <div className="card">
        <h3 style={{ marginBottom: '20px' }}>Información de la Orden</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
          <div>
            <p><strong>Estado:</strong></p>
            <span className={`badge ${STATUS_BADGE_CLASSES[workOrder.status] || ''}`}>
              {STATUS_LABELS[workOrder.status] || workOrder.status}
            </span>
          </div>
          <div>
            <p><strong>Fecha de Entrada:</strong> {formatDate(workOrder.entryDate)}</p>
          </div>
          <div>
            <p><strong>Total:</strong> {formatCurrency(workOrder.total)}</p>
          </div>
        </div>
        <div style={{ marginTop: '20px' }}>
          <p><strong>Descripción de la Falla:</strong></p>
          <p style={{ marginTop: '10px', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
            {workOrder.faultDescription}
          </p>
        </div>
      </div>

      {/* Cambio de Estado */}
      {nextValidStatuses.length > 0 && (
        <div className="card">
          <h3 style={{ marginBottom: '20px' }}>Cambiar Estado</h3>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {nextValidStatuses.map((status) => (
              <button
                key={status}
                className={`btn ${status === 'CANCELADA' ? 'btn-danger' : 'btn-primary'}`}
                onClick={() => handleStatusChange(status)}
                disabled={updatingStatus}
              >
                Cambiar a {STATUS_LABELS[status]}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Gestión de Ítems */}
      <div className="card">
        <h3 style={{ marginBottom: '20px' }}>Ítems de la Orden</h3>
        
        {/* Formulario para agregar ítem */}
        <form onSubmit={handleAddItem} style={{ marginBottom: '30px', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
          <h4 style={{ marginBottom: '15px' }}>Agregar Ítem</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
            <div className="form-group">
              <label>Tipo *</label>
              <select
                value={newItem.type}
                onChange={(e) => setNewItem(prev => ({ ...prev, type: e.target.value }))}
                required
                disabled={addingItem}
              >
                <option value="MANO_OBRA">Mano de Obra</option>
                <option value="REPUESTO">Repuesto</option>
              </select>
            </div>
            <div className="form-group">
              <label>Descripción *</label>
              <input
                type="text"
                value={newItem.description}
                onChange={(e) => setNewItem(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Descripción del ítem"
                required
                disabled={addingItem}
              />
            </div>
            <div className="form-group">
              <label>Cantidad *</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={newItem.count}
                onChange={(e) => setNewItem(prev => ({ ...prev, count: e.target.value }))}
                placeholder="0.00"
                required
                disabled={addingItem}
              />
            </div>
            <div className="form-group">
              <label>Valor Unitario *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={newItem.unitValue}
                onChange={(e) => setNewItem(prev => ({ ...prev, unitValue: e.target.value }))}
                placeholder="0.00"
                required
                disabled={addingItem}
              />
            </div>
          </div>
          <button type="submit" className="btn btn-success" disabled={addingItem}>
            {addingItem ? 'Agregando...' : 'Agregar Ítem'}
          </button>
        </form>

        {/* Tabla de ítems */}
        {items.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#666' }}>No hay ítems registrados</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Tipo</th>
                  <th>Descripción</th>
                  <th>Cantidad</th>
                  <th>Valor Unitario</th>
                  <th>Subtotal</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.type === 'MANO_OBRA' ? 'Mano de Obra' : 'Repuesto'}</td>
                    <td>{item.description}</td>
                    <td>{item.count}</td>
                    <td>{formatCurrency(item.unitValue)}</td>
                    <td>{formatCurrency(calculateItemTotal(item))}</td>
                    <td>
                      <button
                        className="btn btn-danger"
                        style={{ padding: '5px 10px', fontSize: '12px' }}
                        onClick={() => handleDeleteItem(item.id)}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ fontWeight: 'bold', backgroundColor: '#f8f9fa' }}>
                  <td colSpan="4" style={{ textAlign: 'right' }}>Total:</td>
                  <td>{formatCurrency(workOrder.total)}</td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default WorkOrderDetail
