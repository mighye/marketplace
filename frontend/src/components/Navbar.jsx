import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Navbar.css";

const Navbar = () => {
    const navigate = useNavigate();
    const userRole = localStorage.getItem("role"); // Get the user role from localStorage
    const isAuthenticated = localStorage.getItem("userID"); // Check if the user is logged in

    const handleLogout = () => {
        if (window.confirm("Are you sure you want to log out?")) {
            localStorage.removeItem("userID");
            localStorage.removeItem("role");
            localStorage.removeItem("token");
            
            alert("Logged out successfully!");  
            navigate("/login"); // Redirect to login page
        }
    };

    return (
        <nav>
            <ul>
                {/* Common Links */}
                <li><Link to="/home">Home</Link></li>
        
                {/* Links only visible to customers */}
                {userRole === "Customer" && (
                    <>
                        <li><Link to="/cart">Cart</Link></li>
                        <li><Link to="/orders">Orders</Link></li>
                    </>
                )}
    
                {/* Links only visible to admins */}
                {userRole === "Admin" && (
                    <>
                        <li><Link to="/shoes">Admin Dashboard</Link></li>
                        <li><Link to="/add">Add Item</Link></li>
                        <li><Link to="/admin/orders">Orders</Link></li>
                    </>
                )}

                {/* Authentication Links */}
                {!isAuthenticated ? (
                    <>
                        <li><Link to="/login">Login</Link></li>
                        <li><Link to="/register">Register</Link></li>
                    </>
                ) : (
                    <li>
                        <button onClick={handleLogout}>Logout</button>
                    </li>
                )}
            </ul>
        </nav>
    );
};

export default Navbar;