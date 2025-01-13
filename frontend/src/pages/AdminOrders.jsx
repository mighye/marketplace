import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AdminOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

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
            // Update the orders state with the new status
            setOrders((prevOrders) =>
                prevOrders.map((order) =>
                    order.orderID === orderID ? { ...order, status: status } : order
                )
            );
            alert("Order status updated successfully!");
        } catch (error) {
            console.error('Error updating order status:', error);
            alert("Failed to update order status.");
        }
    };

    const userRole = localStorage.getItem("role"); // Get the user role from localStorage
    const isAuthenticated = localStorage.getItem("userID"); // Check if the user is logged in

    useEffect(() => { // Check if the user is authenticated and has the role of 'admin'
        
        if (!isAuthenticated || userRole !== "Admin") {
            navigate("/");
        }
    }, [isAuthenticated, userRole, navigate]);

    if (loading) {
        return <div>Loading...</div>;
    }

    if (error) {
        return <div>Error: {error}</div>;
    }

    return (
        <div className="admin-orders">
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