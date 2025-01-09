import axios from 'axios';
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const Update = () => {
    const [shoe, setShoe] = useState({
        prod_name: "",
        prod_description: "",
        price: "",
        image: "",
        category: "",
        stock: "",

    });
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const location = useLocation();
    const shoeId = location.pathname.split("/")[2];

    useEffect(() => {
        const fetchShoe = async () => {
            try {
                const res = await axios.get(`http://localhost:8800/shoes/${shoeId}`);
                setShoe(res.data);
            } catch (err) {
                console.log(err);
            } finally {
                setLoading(false);
            }
        };
        fetchShoe();
    }, [shoeId]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setShoe((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleClick = async (e) => {
        e.preventDefault();

        // Validation
        if (!shoe.prod_name || !shoe.prod_description || !shoe.price || !shoe.image || !shoe.category || !shoe.stock) {
            alert("Please fill in all fields.");
            return;
        }

        try {
            await axios.put(`http://localhost:8800/shoes/${shoeId}`, {
                ...shoe,
                price: parseFloat(shoe.price), // Ensure price is a number
                stock: parseInt(shoe.stock, 10), // Ensure stock is a number
            });
            navigate("/shoes");
        } catch (err) {
            console.log(err);
        }
    };

    const userRole = localStorage.getItem("role"); // Get the user role from localStorage
    const isAuthenticated = localStorage.getItem("userID"); // Check if the user is logged in

    useEffect(() => {
        
        if (!isAuthenticated || userRole !== "Admin") {
            navigate("/");
        }
    }, [isAuthenticated, userRole, navigate]);

    if (loading) return <p>Loading...</p>; // Show loading message while data is being fetched

    return (
        <div className='form'>
            <h1>Update Item</h1>
            <input
                type="text"
                placeholder="Name"
                value={shoe.prod_name || ""}
                onChange={handleChange}
                name="prod_name"
            />
            <input
                type="text"
                placeholder="Description"
                value={shoe.prod_description || ""}
                onChange={handleChange}
                name="prod_description"
            />
            <input
                type="text"
                placeholder="Image URL"
                value={shoe.image || ""}
                onChange={handleChange}
                name="image"
            />
            <input
                type="number"
                placeholder="Price"
                value={shoe.price || ""}
                onChange={handleChange}
                name="price"
            />
            <input
                type="text"
                placeholder="Category"
                value={shoe.category || ""}
                onChange={handleChange}
                name="category"
            />
            <input
                type="number"
                placeholder="Stock"
                value={shoe.stock || ""}
                onChange={handleChange}
                name="stock"
            />

            <button onClick={handleClick}>Update</button>
        </div>
    );
};

export default Update;
