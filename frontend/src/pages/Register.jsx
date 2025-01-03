import axios from "axios";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const Register = () => {
    const [user, setUser] = useState({ username: "", email: "", password: "" });
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setUser((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post("http://localhost:8800/register", user);
            alert("Registration successful! Please login.");
            navigate("/login");
        } catch (err) {
            alert(err.response?.data?.error || "Something went wrong.");
        }
    };

    return (
        <div className="form">
            <h1>Register</h1>
            <input type="text" placeholder="Username" name="username" onChange={handleChange} />
            <input type="email" placeholder="Email" name="email" onChange={handleChange} />
            <input type="password" placeholder="Password" name="password" onChange={handleChange} />
            <button onClick={handleSubmit}>Register</button>
            <p>
            Already have an account? <Link to="/login">Login here</Link>
            </p>
        </div>
    );
};

export default Register;
