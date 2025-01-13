import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const CartPage = () => {
    const [cartItems, setCartItems] = useState([]);
    const [totalCost, setTotalCost] = useState(0);
    const [shippingAddress, setShippingAddress] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('');  // State for payment method
    const [gcashNumber, setGcashNumber] = useState('');  // GCash number state
    const [cardNumber, setCardNumber] = useState('');  // Card number state
    const [cardExpiry, setCardExpiry] = useState('');  // Card expiry state
    const [cardCVV, setCardCVV] = useState('');  // Card CVV state
    const [orderStatus, setOrderStatus] = useState(null);  // Order status
    const navigate = useNavigate();
    const userID = localStorage.getItem("userID");
    const token = localStorage.getItem("token");

    useEffect(() => {
        const fetchCartItems = async () => {
            try {
                const res = await axios.get(`http://localhost:8800/cart/${userID}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setCartItems(res.data);

                // Calculate total cost
                const total = res.data.reduce((sum, item) => sum + item.totalCost, 0);
                setTotalCost(total);
            } catch (err) {
                console.error("Error fetching cart items:", err.response?.data || err.message);
            }
        };

        fetchCartItems();
    }, [userID, token]);

    const handleQuantityChange = async (cartID, newQuantity, pricePerItem) => {
        if (newQuantity < 1) return;

        try {
            const updatedTotalCost = newQuantity * pricePerItem;

            await axios.put(`http://localhost:8800/cart/${cartID}`, {
                quantity: newQuantity,
                totalCost: updatedTotalCost,
            }, {
                headers: { Authorization: `Bearer ${token}` },
            });

            setCartItems((prevItems) =>
                prevItems.map((item) =>
                    item.cartID === cartID
                        ? { ...item, quantity: newQuantity, totalCost: updatedTotalCost }
                        : item
                )
            );

            // Recalculate total cost
            const newTotal = cartItems.reduce((sum, item) =>
                item.cartID === cartID ? sum + updatedTotalCost : sum + item.totalCost, 0
            );
            setTotalCost(newTotal);
        } catch (err) {
            console.error("Error updating quantity:", err);
        }
    };

    const handleRemoveItem = async (cartID) => {
        try {
            await axios.delete(`http://localhost:8800/cart/${cartID}`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            setCartItems((prevItems) => prevItems.filter((item) => item.cartID !== cartID));

            // Recalculate total cost
            const newTotal = cartItems.reduce((sum, item) =>
                item.cartID !== cartID ? sum + item.totalCost : sum, 0
            );
            setTotalCost(newTotal);
        } catch (err) {
            console.error("Error removing item:", err);
        }
    };

    const handlePlaceOrder = async () => {
        if (!shippingAddress) {
            alert("Please provide a shipping address.");
            return;
        }

        if (!paymentMethod) {
            alert("Please select a payment method.");
            return;
        }

        // Validate payment method inputs
        if (paymentMethod === 'GCash' && !gcashNumber) {
            alert("Please provide your GCash number.");
            return;
        }

        if (paymentMethod === 'Card' && (!cardNumber || !cardExpiry || !cardCVV)) {
            alert("Please provide complete card details.");
            return;
        }

        // Order data preparation
        const orderData = {
            userID,
            items: cartItems.map(item => ({
                shoeID: item.shoeID,
                quantity: item.quantity,
                price: item.price,
            })),
            totalAmount: totalCost,
            shippingAddress,
            paymentMethod,  // Include payment method
            paymentDetails: paymentMethod === 'GCash' ? { gcashNumber } : paymentMethod === 'Card' ? { cardNumber, cardExpiry, cardCVV } : {},  // Include payment details based on method
            status: "Pending",
            orderDate: new Date().toISOString(),
        };

        try {
            console.log("Placing order:", orderData);

            await axios.post('http://localhost:8800/orders', orderData, {
                headers: { Authorization: `Bearer ${token}` },
            });

            // Deduct stock for each item
            for (const item of cartItems) {
                try {
                    await axios.put(`http://localhost:8800/shoes/${item.shoeID}/stock`, {
                        quantity: item.quantity,
                    }, {
                        headers: { Authorization: `Bearer ${token}` },
                    });
                } catch (error) {
                    console.error("Error updating stock:", error);
                    throw error;
                }
            }

            // Clear cart after successful order
            await axios.delete(`http://localhost:8800/cart/clear/${userID}`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            setCartItems([]); // Clear local cart state
            setTotalCost(0);
            setOrderStatus('Pending');

            alert("Order placed successfully!");

            // Redirect to Orders page
            navigate('/orders');
        } catch (err) {
            console.error("Error placing order:", err);

            if (err.response) {
                alert(`Error placing order: ${err.response.data.message || err.response.data}`);
            } else {
                alert("Error placing order. Please try again.");
            }
        }
    };

    const userRole = localStorage.getItem("role");
    const isAuthenticated = localStorage.getItem("userID");

    useEffect(() => {
        if (!isAuthenticated || userRole !== "Customer") {
            navigate("/");
        }
    }, [isAuthenticated, userRole, navigate]);

    return (
        <div className="cart-container">
            <h1>Your Cart</h1>
            {cartItems.length === 0 ? (
                <p>Your cart is empty.</p>
            ) : (
                <div className="cart-items">
                    {cartItems.map((item) => (
                        <div className="cart-item" key={item.cartID}>
                            <img src={item.image} alt={item.prod_name} className="cart-item-image" />
                            <div className="cart-item-details">
                                <h3 className="cart-item-name">{item.prod_name}</h3>
                                <p>Price: ${item.price}</p>
                                <p>Total: ${item.totalCost}</p>
                                <div className="cart-item-quantity-controls">
                                    <button
                                        className="quantity-button"
                                        onClick={() => handleQuantityChange(item.cartID, item.quantity - 1, item.price)}
                                    >
                                    -
                                    </button>
                                    <span className="quantity-display">{item.quantity}</span>
                                    <button
                                        className="quantity-button"
                                        onClick={() => handleQuantityChange(item.cartID, item.quantity + 1, item.price)}
                                    >
                                    +
                                    </button>
                                </div>
                                <button className="remove-button" onClick={() => handleRemoveItem(item.cartID)}>
                                    Remove
                                </button>
                            </div>
                        </div>
                    ))}
                    <h2 className="cart-total">Total Cost: ${totalCost.toFixed(2)}</h2>
                </div>
            )}

            <div className="shipping-address">
                <h3>Shipping Address</h3>
                <textarea
                    id="shipping-address"
                    name="shippingAddress"
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="Enter shipping address"
                ></textarea>
            </div>

            <div className="payment-method">
                <h3>Select Payment Method</h3>
                <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                >
                    <option value="">Select a Payment Method</option>
                    <option value="COD">Cash on Delivery (COD)</option>
                    <option value="GCash">GCash</option>
                    <option value="Card">Credit/Debit Card</option>
                </select>
            </div>

            {/* GCash Payment Inputs */}
            {paymentMethod === 'GCash' && (
                <div className="payment-input">
                    <input
                        type="text"
                        value={gcashNumber}
                        onChange={(e) => setGcashNumber(e.target.value)}
                        placeholder="Enter your GCash number"
                    />
                </div>
            )}

            {/* Card Payment Inputs */}
            {paymentMethod === 'Card' && (
                <div className="payment-input">
                    <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        placeholder="Card number"
                        className="card-number"
                    />
                    <div className="payment-input card-details">
                        <div>
                            <input
                                type="text"
                                value={cardExpiry}
                                onChange={(e) => setCardExpiry(e.target.value)}
                                placeholder="Expiry (MM/YY)"
                            />
                        </div>
                        <div>
                            <input
                                type="text"
                                value={cardCVV}
                                onChange={(e) => setCardCVV(e.target.value)}
                                placeholder="CVV"
                            />
                        </div>
                    </div>
                </div>
            )}

            <button className="continue-shopping-button" onClick={() => navigate('/')}>
                Continue Shopping
            </button>
            <button className="place-order-button" onClick={handlePlaceOrder}>
                Place Order
            </button>


            {orderStatus && <p>Order Status: {orderStatus}</p>}
        </div>
    );
};

export default CartPage;
