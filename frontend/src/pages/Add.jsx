import axios from 'axios';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Add = () => {
    const [shoe, setShoe] = useState({
        prod_name: "",
        prod_description: "",
        price: "",
        image: "",
        category: "",
        stock: "",
    });

    const navigate = useNavigate();

    const userRole = localStorage.getItem("role"); // Get the user role from localStorage
    const isAuthenticated = localStorage.getItem("userID"); // Check if the user is logged in

    useEffect(() => {
        if (!isAuthenticated || userRole !== "Admin") {
            navigate("/");
        }
    }, [isAuthenticated, userRole, navigate]);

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
        if (!shoe.prod_name || !shoe.prod_description || !shoe.price || !shoe.image) {
            alert("Please fill in all fields.");
            return;
        }

        try {
            await axios.post("http://localhost:8800/shoes", {
                ...shoe,
                price: parseFloat(shoe.price), // Ensure price is a number
            });
            navigate("/shoes");
        } catch (err) {
            console.log(err);
        }
    };





    return (
        <div className='form'>
            <h1>Add New Item</h1>
            <input type="text" placeholder='Name' onChange={handleChange} name="prod_name" />
            <input type="text" placeholder='Description' onChange={handleChange} name="prod_description" />
            <input type="text" placeholder='Image URL' onChange={handleChange} name="image" />
            <input type="number" placeholder='Price' onChange={handleChange} name="price" />
            <input type="text" placeholder="Category" onChange={handleChange} name="category" />
            <input type="number" placeholder="Stock" onChange={handleChange} name="stock" />

            <button onClick={handleClick}>Add</button>
        </div>
    );
};

export default Add;
