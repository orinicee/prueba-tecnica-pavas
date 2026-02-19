import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { workOrderService, bikeService, clientService } from '../services/api'
import Loading from '../components/Loading'
import ErrorMessage from '../components/ErrorMessage'
import SuccessMessage from '../components/SuccessMessage'

const CreateWorkOrder = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  
  const [formData, setFormData] = useState({
    plate: '',
    entryDate: new Date().toISOString().split('T')[0],
    faultDescription: ''
  })

  const [bikeSearchResults, setBikeSearchResults] = useState([])
  const [searchingBike, setSearchingBike] = useState(false)
  const [selectedBike, setSelectedBike] = useState(null)
  
  const [showQuickRegister, setShowQuickRegister] = useState(false)
  const [quickRegisterData, setQuickRegisterData] = useState({
    clientName: '',
    clientPhone: '',
    clientEmail: '',
    bikeBrand: '',
    bikeModel: '',
    bikeCylinder: ''
  })

  const searchBike = async () => {
    if (!formData.plate.trim()) {
      setBikeSearchResults([])
      setSelectedBike(null)
      return
    }

    try {
      setSearchingBike(true)
      setError('')
      const response = await bikeService.getAll(formData.plate)
      const bikes = Array.isArray(response.data) ? response.data : response.data.data || []
      setBikeSearchResults(bikes)
      
      if (bikes.length === 1) {
        setSelectedBike(bikes[0])
        setShowQuickRegister(false)
      } else if (bikes.length === 0) {
        setSelectedBike(null)
        setShowQuickRegister(true)
      } else {
        setSelectedBike(null)
        setShowQuickRegister(false)
      }
    } catch (err) {
      setError(err.message || 'Error al buscar la moto')
    } finally {
      setSearchingBike(false)
    }
  }

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      searchBike()
    }, 500)

    return () => clearTimeout(timeoutId)
  }, [formData.plate])

  const handleQuickRegister = async () => {
    try {
      setLoading(true)
      setError('')
      
      // Crear cliente
      const clientResponse = await clientService.create({
        name: quickRegisterData.clientName,
        phone: quickRegisterData.clientPhone,
        email: quickRegisterData.clientEmail || undefined
      })
      const clientId = clientResponse.data.id

      // Crear moto
      const bikeResponse = await bikeService.create({
        plate: formData.plate.toUpperCase(),
        brand: quickRegisterData.bikeBrand,
        model: quickRegisterData.bikeModel,
        cylinder: quickRegisterData.bikeCylinder || undefined,
        clientId: clientId
      })
      
      setSelectedBike(bikeResponse.data)
      setShowQuickRegister(false)
      setSuccess('Cliente y moto registrados exitosamente')
    } catch (err) {
      setError(err.message || 'Error al registrar cliente y moto')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!selectedBike) {
      setError('Debe seleccionar o registrar una moto')
      return
    }

    if (!formData.faultDescription.trim()) {
      setError('La descripción de la falla es requerida')
      return
    }

    try {
      setLoading(true)
      setError('')
      
      await workOrderService.create({
        motoId: selectedBike.id,
        entryDate: formData.entryDate,
        faultDescription: formData.faultDescription
      })
      
      setSuccess('Orden de trabajo creada exitosamente')
      setTimeout(() => {
        navigate('/work-orders')
      }, 1500)
    } catch (err) {
      setError(err.message || 'Error al crear la orden de trabajo')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <h2>Nueva Orden de Trabajo</h2>
      
      <ErrorMessage message={error} onClose={() => setError('')} />
      <SuccessMessage message={success} onClose={() => setSuccess('')} />

      <form onSubmit={handleSubmit}>
        <div className="card">
          <h3 style={{ marginBottom: '20px' }}>Buscar Moto</h3>
          
          <div className="form-group">
            <label>Placa de la Moto *</label>
            <input
              type="text"
              value={formData.plate}
              onChange={(e) => setFormData(prev => ({ ...prev, plate: e.target.value.toUpperCase() }))}
              placeholder="Ej: ABC123"
              required
              disabled={loading}
            />
            {searchingBike && <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px', marginTop: '10px' }}></div>}
          </div>

          {bikeSearchResults.length > 1 && (
            <div className="form-group">
              <label>Seleccionar Moto</label>
              <select
                value={selectedBike?.id || ''}
                onChange={(e) => {
                  const bike = bikeSearchResults.find(b => b.id === parseInt(e.target.value))
                  setSelectedBike(bike)
                }}
                disabled={loading}
              >
                <option value="">Seleccione una moto</option>
                {bikeSearchResults.map((bike) => (
                  <option key={bike.id} value={bike.id}>
                    {bike.plate} - {bike.brand} {bike.model} ({bike.Client?.name})
                  </option>
                ))}
              </select>
            </div>
          )}

          {selectedBike && (
            <div style={{ padding: '15px', backgroundColor: '#e7f3ff', borderRadius: '4px', marginTop: '15px' }}>
              <p><strong>Moto seleccionada:</strong></p>
              <p>Placa: {selectedBike.plate}</p>
              <p>Marca: {selectedBike.brand}</p>
              <p>Modelo: {selectedBike.model}</p>
              <p>Cliente: {selectedBike.Client?.name}</p>
            </div>
          )}

          {showQuickRegister && !selectedBike && (
            <div className="card" style={{ marginTop: '20px', backgroundColor: '#fff3cd' }}>
              <h3 style={{ marginBottom: '15px' }}>Registro Rápido</h3>
              <p style={{ marginBottom: '15px', color: '#856404' }}>
                No se encontró una moto con esta placa. Complete los datos para registrar cliente y moto:
              </p>
              
              <div className="form-group">
                <label>Nombre del Cliente *</label>
                <input
                  type="text"
                  value={quickRegisterData.clientName}
                  onChange={(e) => setQuickRegisterData(prev => ({ ...prev, clientName: e.target.value }))}
                  required
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label>Teléfono del Cliente *</label>
                <input
                  type="text"
                  value={quickRegisterData.clientPhone}
                  onChange={(e) => setQuickRegisterData(prev => ({ ...prev, clientPhone: e.target.value }))}
                  required
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label>Email del Cliente</label>
                <input
                  type="email"
                  value={quickRegisterData.clientEmail}
                  onChange={(e) => setQuickRegisterData(prev => ({ ...prev, clientEmail: e.target.value }))}
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label>Marca de la Moto *</label>
                <input
                  type="text"
                  value={quickRegisterData.bikeBrand}
                  onChange={(e) => setQuickRegisterData(prev => ({ ...prev, bikeBrand: e.target.value }))}
                  required
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label>Modelo de la Moto *</label>
                <input
                  type="text"
                  value={quickRegisterData.bikeModel}
                  onChange={(e) => setQuickRegisterData(prev => ({ ...prev, bikeModel: e.target.value }))}
                  required
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label>Cilindrada</label>
                <input
                  type="number"
                  value={quickRegisterData.bikeCylinder}
                  onChange={(e) => setQuickRegisterData(prev => ({ ...prev, bikeCylinder: e.target.value }))}
                  disabled={loading}
                />
              </div>

              <button
                type="button"
                className="btn btn-success"
                onClick={handleQuickRegister}
                disabled={loading || !quickRegisterData.clientName || !quickRegisterData.clientPhone || !quickRegisterData.bikeBrand || !quickRegisterData.bikeModel}
              >
                Registrar Cliente y Moto
              </button>
            </div>
          )}
        </div>

        {selectedBike && (
          <div className="card">
            <h3 style={{ marginBottom: '20px' }}>Datos de la Orden</h3>
            
            <div className="form-group">
              <label>Fecha de Entrada *</label>
              <input
                type="date"
                value={formData.entryDate}
                onChange={(e) => setFormData(prev => ({ ...prev, entryDate: e.target.value }))}
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label>Descripción de la Falla *</label>
              <textarea
                value={formData.faultDescription}
                onChange={(e) => setFormData(prev => ({ ...prev, faultDescription: e.target.value }))}
                placeholder="Describa el problema o falla..."
                required
                disabled={loading}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Creando...' : 'Crear Orden'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate('/work-orders')}
                disabled={loading}
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  )
}

export default CreateWorkOrder
