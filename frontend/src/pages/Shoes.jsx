import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from "react-router-dom";

const Shoes = () => {
    const [shoes, setShoes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    
    const LOW_STOCK_THRESHOLD = 5; 

    useEffect(() => {
        const fetchAllShoes = async () => {
            try {
                const res = await axios.get("http://localhost:8800/shoes");
                setShoes(res.data);
            } catch (err) {
                setError("Failed to fetch shoes.");
            } finally {
                setLoading(false);
            }
        };
        fetchAllShoes();
    }, []);

    const handleDelete = async (id) => {
        try {
            await axios.delete(`http://localhost:8800/shoes/${id}`);
            setShoes((prev) => prev.filter((shoe) => shoe.id !== id));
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

    if (loading) return <p>Loading...</p>;
    if (error) return <p>{error}</p>;

    return (
        <div>
            <h1>ADMIN DASHBOARD</h1>
            <div className='shoes'>
                {shoes.map((shoe) => (
                    <div className='shoe' key={shoe.id}>
                        {shoe.image && <img src={shoe.image} alt="Shoe" />}
                        <h2>{shoe.prod_name}</h2>
                        <p>{shoe.prod_description}</p>
                        <p>Category: {shoe.category}</p>
                        <p>
                            Stock: {shoe.stock}{' '}
                            {shoe.stock <= 0 ? (
                                <span style={{ color: 'red' }}>Out of Stock</span>
                            ) : shoe.stock < LOW_STOCK_THRESHOLD ? (
                                <span style={{ color: 'orange' }}>Low Stock</span>
                            ) : (
                                <span style={{ color: 'green' }}>In Stock</span>
                            )}
                        </p>
                        <span>${shoe.price}</span>
                        <button className='delete' onClick={() => handleDelete(shoe.id)}>Delete</button>
                        <Link to={`/update/${shoe.id}`}>
                            <button className='update'>Update</button>
                        </Link>
                    </div>
                ))}
            </div>
            <button className="add-item"><Link to="/add">Add New Item</Link></button>
        </div>
    );
};

export default Shoes;