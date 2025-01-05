import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function Orders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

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
                        <Link to={`/orders/${order.orderID}`}>
                            Order {order.orderID}
                        </Link>
                    </li>
                ))} 
            </ul>
        </div>
    );
}

export default Orders;