import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

function Orders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const userID = localStorage.getItem("userID");
                const response = await axios.get(`http://localhost:8800/orders?userID=${userID}`);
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

    const userRole = localStorage.getItem("role"); // Get the user role from localStorage
    const isAuthenticated = localStorage.getItem("userID"); // Check if the user is logged in

    useEffect(() => {
        if (!isAuthenticated || userRole !== "Customer") {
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
        <div className="orders-container">
            <h2 className="orders-header">Orders</h2>
            <ul className="orders-list">
                {orders.map(order => (
                    <li key={order.orderID}>
                        <Link to={`/orders/${order.orderID}`}> 
                            <div className="order-details">
                            <ul className="order-items">
                                    {order.items.map(item => (
                                        <li key={item.shoeID} className="order-item">
                                            <img src={item.image} alt={item.prod_name} className="order-item-image" />
                                            <div className="order-item-info">
                                                <h3>{item.prod_name}</h3> 
                                                <p>{item.prod_description}</p>
                                                <p>Quantity: {item.quantity}</p>
                                                <p>Price: ${item.price}</p>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                                <p>Status: {order.status}</p>
                                <p>Total: ${order.totalAmount}</p>  

                            </div>
                        </Link>
                    </li>
                ))} 
            </ul>
        </div>
    );
}

export default Orders;