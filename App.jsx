import { useState } from 'react'
import './App.css'
import AddProducts from './AddProducts.jsx'

function App() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [editingProductId, setEditingProductId] = useState(null)
  const [notification, setNotification] = useState(null)
  const [editForm, setEditForm] = useState({
    name: '',
    description: '',
    price: '',
    quantity: ''
  })

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const res = await fetch('http://localhost:8000/products')
      const data = await res.json()
      setProducts(data)
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  const refreshProducts = async () => {
    await fetchProducts()
  }

  const startEditProduct = (product) => {
    setEditingProductId(product.id)
    setEditForm({
      name: product.name,
      description: product.description,
      price: product.price,
      quantity: product.quantity
    })
  }

  const handleEditChange = (e) => {
    const { name, value } = e.target
    setEditForm((prev) => ({
      ...prev,
      [name]: value
    }))
  }

  const saveEditProduct = async (productId) => {
    try {
      const response = await fetch(`http://localhost:8000/product/${productId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...editForm,
          price: Number(editForm.price),
          quantity: Number(editForm.quantity)
        })
      })

      if (!response.ok) {
        throw new Error('Failed to update product')
      }

      const result = await response.json()
      // backend may return either the updated product or an object { message, product }
      const updatedProduct = result.product ? result.product : result
      const message = result.message ? result.message : 'Product updated successfully'
      setProducts((prev) => prev.map((product) => product.id === productId ? updatedProduct : product))
      setNotification({ text: message, type: 'success' })
      // clear notification after 3s
      setTimeout(() => setNotification(null), 3000)
      setEditingProductId(null)
      setEditForm({ name: '', description: '', price: '', quantity: '' })
    } catch (error) {
      console.error('Error updating product:', error)
    }
  }

  const cancelEditProduct = () => {
    setEditingProductId(null)
    setEditForm({ name: '', description: '', price: '', quantity: '' })
  }

  const DeleteProduct = async (ProductId) => {
    try {
      const response = await fetch(`http://localhost:8000/product_delete/${ProductId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error('Failed to delete product')
      }

      await refreshProducts()
    } catch (error) {
      console.error('Error deleting product:', error)
    }
  }

  return (
    <div style={{ width: '100%', minHeight: '100vh', flexDirection: 'column', display: 'flex', alignItems: 'center', backgroundColor: 'lightblue', margin: 0, padding: 0 }}>
      {notification && (
        <div style={{ position: 'fixed', top: 12, right: 12, backgroundColor: '#4caf50', color: 'white', padding: '8px 12px', borderRadius: 6 }}>
          {notification.text}
        </div>
      )}
      <h1>Welcome to react home page</h1>
      <p>All products will be displayed here</p>
      <button onClick={fetchProducts}>
        {loading ? 'Loading...' : 'Check all products here'}
      </button>
     

      <ul style={{ listStyle: 'none', padding: 0, width: '100%', maxWidth: '400px' }}>
        {products.map((product) => (
          <li key={product.id} style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '8px 0', borderBottom: '1px solid #ccc' }}>
            {editingProductId === product.id ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <input name="name" value={editForm.name} onChange={handleEditChange} placeholder="Name" style={{ padding: '6px' }} />
                <input name="description" value={editForm.description} onChange={handleEditChange} placeholder="Description" style={{ padding: '6px' }} />
                <input name="price" type="number" value={editForm.price} onChange={handleEditChange} placeholder="Price" style={{ padding: '6px' }} />
                <input name="quantity" type="number" value={editForm.quantity} onChange={handleEditChange} placeholder="Quantity" style={{ padding: '6px' }} />
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={() => saveEditProduct(product.id)}>Save</button>
                  <button onClick={cancelEditProduct}>Cancel</button>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>{product.name} - ${product.price}</span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={() => startEditProduct(product)}>Modify</button>
                  <button onClick={() => DeleteProduct(product.id)}>Delete</button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>

      <AddProducts onProductAdded={refreshProducts} />
    </div>
  )
}

export default App
