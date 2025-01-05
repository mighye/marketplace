import axios from "axios";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const Register = () => {
    const [user, setUser] = useState({ 
        name: "", 
        email: "", 
        password: "", 
        address: "", 
        phoneNumber: "" 
    });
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
                <input
                    type="text"
                    placeholder="Full Name"
                    name="name"
                    value={user.name}
                    onChange={handleChange}
                    required
                />
                <input
                    type="email"
                    placeholder="Email"
                    name="email"
                    value={user.email}
                    onChange={handleChange}
                    required
                />
                <input
                    type="password"
                    placeholder="Password"
                    name="password"
                    value={user.password}
                    onChange={handleChange}
                    required
                />
                <input
                    type="text"
                    placeholder="Address"
                    name="address"
                    value={user.address}
                    onChange={handleChange}
                />
                <input
                    type="number"
                    placeholder="Phone Number"
                    name="phoneNumber"
                    value={user.phoneNumber}
                    onChange={handleChange}
                />
                <button onClick={handleSubmit}>Register</button>
            <p>
            Already have an account? <Link to="/login">Login here</Link>
            </p>
        </div>
    );
};

export default Register;
