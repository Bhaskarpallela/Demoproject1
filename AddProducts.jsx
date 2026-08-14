import { useState } from 'react'

export default function AddProducts({ onProductAdded }) {
    const [product, setProduct] = useState({
        name: '',
        description: '',
        price: '',
        quantity: ''
    })
    const [message, setMessage] = useState('')

    const handleChange = (e) => {
        const { name, value } = e.target
        setProduct(prev => ({
            ...prev,
            [name]: value
        }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        try {
            const response = await fetch('http://localhost:8000/product', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    ...product,
                    price: Number(product.price),
                    quantity: Number(product.quantity)
                })
            })

            if (!response.ok) {
                throw new Error('Failed to add product')
            }

            const data = await response.json()
            console.log('Product added:', data)
            setMessage('Product added successfully!')
            setProduct({
                name: '',
                description: '',
                price: '',
                quantity: ''
            })
            if (onProductAdded) {
                await onProductAdded()
            }
        } catch (error) {
            console.error('Error adding product:', error)
            setMessage('Failed to add product')
        }
    }

    return (
        <div style={{ padding: '20px' }}>

    
            <h2 style={{ color: 'brown', marginBottom: '12px' }}>Add a New Product</h2>

            {message && <p style={{ color: 'green' }}>{message}</p>}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '320px' }}>
                <label htmlFor="name" style={{ padding: '2px 0' }}>Product Name:</label>
                <input type="text" id="name" name="name" value={product.name} onChange={handleChange} required style={{ padding: '8px' }} />

                <label htmlFor="description" style={{ padding: '2px 0' }}>Product Description:</label>
                <input type="text" id="description" name="description" value={product.description} onChange={handleChange} required style={{ padding: '8px' }} />

                <label htmlFor="price" style={{ padding: '2px 0' }}>Product Price:</label>
                <input type="number" id="price" name="price" value={product.price} onChange={handleChange} required style={{ padding: '8px' }} />

                <label htmlFor="quantity" style={{ padding: '2px 0' }}>Product Quantity:</label>
                <input type="number" id="quantity" name="quantity" value={product.quantity} onChange={handleChange} required style={{ padding: '8px' }} />

                <button type="submit" style={{ padding: '8px 12px', width: 'fit-content' }}>Add Product</button>
            </form>
        </div>
    )
}


