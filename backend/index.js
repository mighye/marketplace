import express from "express"
import mysql from "mysql"
import cors from 'cors'
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const app = express()
const SECRET_KEY = "miggy"; // Replace with an environment variable in production

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "root",
    database: "marketplace"


})

app.use(express.json())
app.use(cors())

app.get("/", (req, res)=>{
    res.json("hello, this is the backend")
})

/* PRODUCT CLASS */
app.get("/shoes", (req, res)=>{
    const q = "SELECT * FROM shoes"
    db.query(q, (err, data)=>{
        if(err) return res.status(500).json(err)
        return res.status(201).json(data)
    })
})

app.get("/shoes/:id", (req, res) => { //To get the item information as placeholder when updating
    const shoeId = req.params.id;
    const q = "SELECT * FROM shoes WHERE id = ?";
    db.query(q, [shoeId], (err, data) => {
        if (err) return res.status(500).json(err);
        return res.json(data[0]); // Ensure you're sending a single shoe object
    });
});

app.post("/shoes", (req, res)=>{
    const q = "INSERT INTO shoes (prod_name, prod_description, image, price, category, stock) VALUES(?)"
    const values = [

        req.body.prod_name,
        req.body.prod_description,
        req.body.image,
        req.body.price,
        req.body.category,
        req.body.stock,

    ];
    db.query(q, [values], (err, data)=>{
        if(err) return res.status(500).json(err)
        return res.status(201).json("Successfuly added.")
    })
})

app.delete("/shoes/:id", (req, res)=>{
    const shoeId= req.params.id;
    const q= "DELETE FROM shoes WHERE id= ?"

    db.query(q, [shoeId], (err, data)=>{
        if(err) return res.json(err)
        return res.json("Successfuly deleted")
    })

})

app.put("/shoes/:id", (req, res)=>{
    const shoeId= req.params.id;
    const q= "UPDATE shoes SET prod_name=?, prod_description=?, image=?, price=?, category=?, stock=? WHERE id=?"
    const values = [

        req.body.prod_name,
        req.body.prod_description,
        req.body.image,
        req.body.price,
        req.body.category,
        req.body.stock,

    ];
    


    db.query(q, [...values, shoeId], (err, data)=>{
        if(err) return res.status(500).json(err)
        return res.status(200).json("Item has been successfully updated.")
    })
})

app.post("/register", async (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ error: "All fields are required." });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const q = "INSERT INTO users (username, email, password) VALUES (?, ?, ?)";
        db.query(q, [username, email, hashedPassword], (err, data) => {
            if (err) return res.status(500).json({ error: "Database error." });
            return res.status(201).json({ message: "User registered successfully." });
        });
    } catch (err) {
        res.status(500).json({ error: "Server error." });
    }
});

// Login
app.post("/login", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: "All fields are required." });
    }

    const q = "SELECT * FROM users WHERE username = ?";
    db.query(q, [username], async (err, data) => {
        if (err) return res.status(500).json({ error: "Database error." });
        if (data.length === 0) return res.status(404).json({ error: "User not found." });

        const user = data[0];
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.status(401).json({ error: "Invalid password." });
        }

        const token = jwt.sign({ id: user.id }, SECRET_KEY, { expiresIn: "1h" });
        res.json({ message: "Login successful.", token });
    });
});

app.listen(8800, ()=>{
    console.log("connected to backend")
})