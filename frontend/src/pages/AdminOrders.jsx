import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AdminOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await axios.get('http://localhost:8800/admin/orders');
                setOrders(response.data);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching orders:', error);
                setError(error.message);
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    const handleUpdateOrderStatus = async (orderID, status) => {
        try {
            await axios.put(`http://localhost:8800/admin/orders/${orderID}`, { status: status });
            alert("Order status updated successfully!");
        } catch (error) {
            console.error('Error updating order status:', error);
            alert("Failed to update order status.");
        }
    };

    if (loading) {
        return <div>Loading...</div>;
    }

    if (error) {
        return <div>Error: {error}</div>;
    }

    return (
        <div>
            <h2>Orders</h2>
            <ul>
                {orders.map(order => (
                    <li key={order.orderID}>
                        <p><strong>Order ID:</strong> {order.orderID}</p>
                        <p><strong>User ID:</strong> {order.userID}</p>
                        <p><strong>Status:</strong> {order.status}</p>
                        <p><strong>Total Amount:</strong> ${order.totalAmount}</p>
                        <p><strong>Customer Name:</strong> {order.name}</p>
                        <p><strong>Shipping Address:</strong> {order.shippingAddress}</p>

                        <select value={order.status} onChange={(e) => handleUpdateOrderStatus(order.orderID, e.target.value)}>
                            <option value="Pending">Pending</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Cancelled">Cancelled</option>
                        </select>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default AdminOrders;