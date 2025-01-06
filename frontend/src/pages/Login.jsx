import axios from "axios";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const Login = () => {
    const [credentials, setCredentials] = useState({ email: "", password: "" });
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setCredentials((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            // Send login request
            const res = await axios.post("http://localhost:8800/login", credentials);

            // Store token, userID, and role in localStorage
            localStorage.setItem("token", res.data.token);
            localStorage.setItem("userID", res.data.userID);
            localStorage.setItem("role", res.data.role);

            // Navigate based on user role
            if (res.data.role === "Admin") {
                navigate("/shoes"); // Admin dashboard 
            } else {
                navigate("/home"); // Customer home page
            }

            alert("Login successful!");
        } catch (err) {
            alert(err.response?.data?.error || "Invalid username or password.");    
        }
    };

    return (
        <div className="form">
            <h1>Login</h1>
            <input type="text" placeholder="Email" name="email" onChange={handleChange} autoComplete="email" />
<input type="password" placeholder="Password" name="password" onChange={handleChange} autoComplete="current-password" />
            <button onClick={handleSubmit}>Login</button>
            <p>
            Don't have an account? <Link to="/register">Register here</Link>
            </p>
        </div>
    );
};

export default Login;
