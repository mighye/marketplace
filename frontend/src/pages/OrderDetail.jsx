import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

const OrderDetail = () => {
    const { orderID } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchOrderDetail = async () => {
            try {
                const response = await axios.get(`http://localhost:8800/orders/${orderID}`);
                setOrder(response.data);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching order details:', error);
                setError(error.message);
                setLoading(false);
            }
        };

        fetchOrderDetail();
    }, [orderID]);

    const formatDate = (date) => {
        return new Date(date).toLocaleString();
    };

    if (loading) {
        return <div>Fectching order details...</div>;
    }

    if (error) {
        return <div>Error: {error}</div>;
    }

    if (!order) {
        return <div>Order with ID {orderID} not found.</div>;
    }

    const handleCancelOrder = async () => {
        try {
            console.log('Canceling order with ID:', orderID);
            await axios.delete(`http://localhost:8800/orders/${orderID}`);
            alert("Order cancelled successfully!");
            navigate('/orders');
        } catch (error) {
            console.error('Error cancelling order:', error);
            alert("Failed to cancel order.");
        }
    };

    return (
        <div>
            <h2>Order Details</h2>
            <p><strong>Order ID:</strong> {order.orderID}</p>
            <p><strong>Date:</strong> {formatDate(order.orderDate)}</p>
            <p><strong>Status:</strong> {order.status}</p>
            <p><strong>Total Amount:</strong> ${order.totalAmount}</p>
            <p><strong>Shipping Address:</strong> {order.shippingAddress}</p>

            <h3>Items</h3>
            <ul>
                {order.items.map(item => (
                    <li key={item.shoeID}>
                        {item.prod_name} - {item.quantity} x ${item.price}
                    </li>
                ))}
            </ul>
            <button onClick={handleCancelOrder}>Cancel Order</button>
        </div>
    );
};

export default OrderDetail;