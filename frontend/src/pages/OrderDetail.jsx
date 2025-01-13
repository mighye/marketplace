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

    const userRole = localStorage.getItem("role"); // Get the user role from localStorage
    const isAuthenticated = localStorage.getItem("userID"); // Check if the user is logged in

    useEffect(() => {
        if (!isAuthenticated || userRole !== "Customer") {
            navigate("/");
        }   
    }, [isAuthenticated, userRole, navigate]);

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
        <div className="order-detail-container">
            <h2 className="order-detail-header">Order Details</h2>
            <div className="order-detail-info">
                <p><strong>Order ID:</strong> {order.orderID}</p>
                <p><strong>Order Status:</strong> {order.status}</p>
                <p><strong>Date:</strong> {formatDate(order.orderDate)}</p>
                <p><strong>Name:</strong> {order.name}</p>
                <p><strong>Shipping Address:</strong> {order.shippingAddress}</p>
            </div>
            <h3>Items</h3>
            <div className="order-details">
                <ul className="order-items">
                    {order.items.map(item => (
                        <li key={item.shoeID} className="order-item">
                            <img 
                                src={item.image.startsWith('/') ? item.image : `/${item.image}`} 
                                alt={item.prod_name} 
                                className="order-item-image" 
                                onError={(e) => { e.target.src = '/placeholder.jpg'; }} 
                            />
                            <div className="order-item-info">
                                <h3>{item.prod_name}</h3> 
                                <p>{item.prod_description}</p>
                                <p>Quantity: {item.quantity}</p>
                                <p>Price: ${item.price}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
            <p className="order-total"><strong>Order Total:</strong> ${order.totalAmount}</p>
            {order.status === 'Shipped' ? (
                <button className="order-received-button"onClick={() => navigate('/orders')}>Order Received</button>
            ) : (
                <button className="cancel-order-button" onClick={handleCancelOrder}>Cancel Order</button>
            )}
        </div>
    );
};

export default OrderDetail;