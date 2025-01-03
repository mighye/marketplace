import axios from "axios";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const Login = () => {
    const [credentials, setCredentials] = useState({ username: "", password: "" });
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setCredentials((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post("http://localhost:8800/login", credentials);
            localStorage.setItem("token", res.data.token);
            alert("Login successful!");
            navigate("/shoes");
        } catch (err) {
            alert(err.response?.data?.error || "Invalid username or password.");
        }
    };

    return (
        <div className="form">
            <h1>Login</h1>
            <input type="text" placeholder="Username" name="username" onChange={handleChange} />
            <input type="password" placeholder="Password" name="password" onChange={handleChange} />
            <button onClick={handleSubmit}>Login</button>
            <p>
            Don't have an account? <Link to="/register">Register here</Link>
            </p>
        </div>
    );
};

export default Login;
