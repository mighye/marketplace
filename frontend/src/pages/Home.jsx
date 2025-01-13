import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from "react-router-dom";

const Home = () => {
    const [shoes, setShoes] = useState([]); // Stores all shoes data
    const [filteredShoes, setFilteredShoes] = useState([]); // Stores filtered shoes based on search
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState(''); // State for the search query
    const navigate = useNavigate();

    // Fetch shoes data
    useEffect(() => {
        const fetchShoes = async () => {
            try {
                const res = await axios.get("http://localhost:8800/shoes"); // Ensure this endpoint is correct
                setShoes(res.data);
                setFilteredShoes(res.data); // Initially display all shoes
            } catch (err) {
                setError("Failed to fetch shoes.");
            } finally {
                setLoading(false);
            }
        };
        fetchShoes();
    }, []);

    // Handle Add to Cart
    const handleAddToCart = async (shoe) => {
        const userID = localStorage.getItem("userID");
        const userRole = localStorage.getItem("role");
        if (!userID) {
            alert("You need to be logged in to add items to the cart.");
            navigate("/login"); // Redirect to login if not logged in
            return; 
        }
        if (userRole !== "Customer") {
            alert("Only customers can add items to the cart.");
            return;
        }
    
        try {
            const res = await axios.get(`http://localhost:8800/shoes/${shoe.id}`);
            const price = res.data.price;
    
            // Get the existing cart from localStorage or create a new cart if it doesn't exist
            let cart = JSON.parse(localStorage.getItem("cart")) || [];
    
            // Check if the shoe already exists in the cart
            const existingItem = cart.find((item) => item.productID === shoe.id);
            if (existingItem) {
                // Update the quantity if the item already exists in the cart
                existingItem.quantity += 1;
            } else {
                // Add new item to the cart
                const newItem = {
                    productID: shoe.id,
                    prod_name: shoe.prod_name,
                    price: price,
                    quantity: 1,
                    image: shoe.image,
                };
                cart.push(newItem);
            }
    
            // Update the cart in localStorage
            localStorage.setItem("cart", JSON.stringify(cart));
    
            // Send the cart data to the backend API
            const cartData = {
                userID: userID,
                shoeID: shoe.id,
                quantity: 1,
                totalCost: price,
            };
            await axios.post("http://localhost:8800/cart", cartData);
    
            alert("Item added to cart!");
        } catch (err) {
            console.error("Error adding item to cart:", err);
        }
    };

    // Search filter for shoes
    const handleSearch = (e) => {
        const query = e.target.value.toLowerCase();
        setSearchQuery(query);

        // Filter shoes based on the search query
        const filtered = shoes.filter(shoe =>
            shoe.prod_name.toLowerCase().includes(query) ||
            shoe.category.toLowerCase().includes(query) ||
            shoe.prod_description.toLowerCase().includes(query)
        );
        setFilteredShoes(filtered); // Update filtered shoes state
    };

    // Display loading or error message
    if (loading) return <p>Loading...</p>;
    if (error) return <p>{error}</p>;

    return (
        <div>
            <h1>Welcome to the Shoe Hive</h1>

            {/* Search bar */}
            <div className="search-bar">
                <input
                    type="text"
                    placeholder="Search for shoes..."
                    value={searchQuery}
                    onChange={handleSearch}
                />
            </div>

            <div className='shoes'>
                {filteredShoes.length === 0 ? (
                    <p>No shoes found</p>
                ) : (
                    filteredShoes.map((shoe) => (
                        <div className='shoe' key={shoe.id}>
                            {shoe.image && <img src={shoe.image} alt="Shoe" />}
                            <h2>{shoe.prod_name}</h2>
                            <p>{shoe.prod_description}</p>
                            <p>Category: {shoe.category}</p>
                            <p>Stock: {shoe.stock}</p>
                            <span>${shoe.price}</span>
                            {shoe.stock > 0 ? (
                                <button className='add-to-cart' onClick={() => handleAddToCart(shoe)}>
                                    Add to Cart
                                </button>
                            ) : (
                                <p style={{ color: 'red'}}>Out of Stock</p>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Home;
