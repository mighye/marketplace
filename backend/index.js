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

/* USER CLASS */
app.post("/register", async (req, res) => {
    const { name, email, password, address, phoneNumber, role } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ error: "All fields are required." });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const q = "INSERT INTO users (name, email, password, address, phoneNumber, role) VALUES (?, ?, ?, ?, ?, ?)";
        const values = [name, email, hashedPassword, address, phoneNumber, role || "Customer"];
        db.query(q, values, (err, result) => {
            if (err) {
                console.error("Database error:", err); // Log the error
                return res.status(500).json({ error: "Database error." });
            }
            res.status(201).json({ message: "User created successfully!", userID: result.insertId });
        });
    } catch (err) {
        console.error("Server error:", err); // Log the error
        res.status(500).json({ error: "Server error." });
    }
});

app.post("/login", (req, res) => {
    const { email, password } = req.body;

    // Validate the input
    if (!email || !password) {
        return res.status(400).json({ error: "All fields are required." });
    }

    // Query the database to find the user
    const q = "SELECT * FROM users WHERE email = ?";
    db.query(q, [email], async (err, data) => {
        if (err) {
            console.error("Database query error:", err);
            return res.status(500).json({ error: "Internal server error." });
        }

        // Check if user exists
        if (data.length === 0) {
            return res.status(404).json({ error: "User not found." });
        }

        const user = data[0];

        try {
            // Compare the provided password with the hashed password in the database
            const isValidPassword = await bcrypt.compare(password, user.password);
            if (!isValidPassword) {
                return res.status(401).json({ error: "Invalid password." });
            }

            // Create a JWT token
            const token = jwt.sign({ userID: user.userID, role: user.role }, SECRET_KEY, { expiresIn: "1h" });

            // Send a successful response with userID, role, and token
            return res.json({
                message: "Login successful.",
                token,
                userID: user.userID,
                role: user.role,
            });
        } catch (bcryptError) {
            console.error("Error during password comparison:", bcryptError);
            return res.status(500).json({ error: "Internal server error." });
        }
    });
    
});

/* ORDER CLASS */

app.post('/orders', async (req, res) => {
    const { userID, items, totalAmount, shippingAddress } = req.body;

    if (!userID || !items || items.length === 0 || !totalAmount || !shippingAddress) {
        return res.status(400).json({ error: "Missing required fields." });
    }

    const orderQuery = `
        INSERT INTO orders (userID, totalAmount, shippingAddress) VALUES (?, ?, ?)
    `;

    const orderItemsQuery = `
        INSERT INTO order_items (orderID, shoeID, quantity, price) VALUES ?
    `;

    try {
        // Start transaction
        db.beginTransaction((err) => {
            if (err) throw err;

            // Insert into orders table
            db.query(orderQuery, [userID, totalAmount, shippingAddress], (err, result) => {
                if (err) {
                    db.rollback(() => { throw err; });
                }

                const orderID = result.insertId;

                // Prepare order items
                const orderItems = items.map(item => [orderID, item.shoeID, item.quantity, item.price]);

                // Insert into order_items table
                db.query(orderItemsQuery, [orderItems], (err) => {
                    if (err) {
                        db.rollback(() => { throw err; });
                    }

                    // Commit transaction
                    db.commit((err) => {
                        if (err) {
                            db.rollback(() => { throw err; });
                        }
                        res.status(201).json({ message: "Order placed successfully.", orderID });
                    });
                });
            });
        });
    } catch (error) {
        res.status(500).json({ error: "Failed to place order." });
    }
});

app.get('/orders', (req, res) => {
    const userID = req.query.userID;

    if (!userID) {
        return res.status(400).json({ error: "User ID is required." });
    }

    const query = `
        SELECT 
            o.orderID, o.orderDate, o.status, o.totalAmount, o.shippingAddress,
            oi.shoeID, oi.quantity, oi.price, s.prod_name, s.image, s.prod_description
        FROM orders o
        JOIN order_items oi ON o.orderID = oi.orderID
        JOIN shoes s ON oi.shoeID = s.id
        WHERE o.userID = ?
        ORDER BY o.orderDate DESC
    `;

    db.query(query, [userID], (err, data) => {
        if (err) {
            return res.status(500).json({ error: "Failed to retrieve orders." });
        }

        // Group orders by orderID
        const orders = {};
        data.forEach(item => {
            if (!orders[item.orderID]) {
                orders[item.orderID] = {
                    orderID: item.orderID,
                    orderDate: item.orderDate,
                    status: item.status,
                    totalAmount: item.totalAmount,
                    shippingAddress: item.shippingAddress,
                    items: []
                };
            }

            orders[item.orderID].items.push({
                shoeID: item.shoeID,
                quantity: item.quantity,
                price: item.price,
                prod_name: item.prod_name,
                prod_description: item.prod_description,
                image: item.image       
            });
        });

        res.status(200).json(Object.values(orders));
    });
});

app.get('/orders/:orderID', (req, res) => { // Get order details by order ID
    const orderID = req.params.orderID;

    const query = `
        SELECT 
            o.orderID, o.orderDate, o.status, o.totalAmount, o.shippingAddress,
            u.name, u.email,
            oi.shoeID, oi.quantity, oi.price, s.prod_name, s.image, s.prod_description
        FROM orders o
        JOIN users u ON o.userID = u.userID
        JOIN order_items oi ON o.orderID = oi.orderID
        JOIN shoes s ON oi.shoeID = s.id
        WHERE o.orderID = ?
        ORDER BY o.orderDate DESC
    `;

    db.query(query, [orderID], (err, data) => {
        if (err) {
            return res.status(500).json({ error: "Failed to retrieve order details." });
        }

        // Group order details by order ID
        const order = {};
        data.forEach(item => {
            if (!order.orderID) {
                order.orderID = item.orderID;
                order.orderDate = item.orderDate;
                order.status = item.status;
                order.totalAmount = item.totalAmount;
                order.shippingAddress = item.shippingAddress;
                order.name = item.name;
                order.email = item.email;
                order.items = [];
            }
            order.items.push({
                shoeID: item.shoeID,
                quantity: item.quantity,
                price: item.price,
                name: item.name,
                prod_name: item.prod_name,
                prod_description: item.prod_description,
                image: item.image
            });
        });

        res.status(200).json(order);
    });
});

app.delete('/orders/:orderID', (req, res) => { // Cancel an order
    const orderID = req.params.orderID;

    // Check if the order can be cancelled
    const checkQuery = "SELECT status FROM orders WHERE orderID = ?";
    const deleteOrderItemsQuery = "DELETE FROM order_items WHERE orderID = ?";
    const deleteOrderQuery = "DELETE FROM orders WHERE orderID = ?";

    db.query(checkQuery, [orderID], (err, data) => {
        if (err) {
            console.error('Error fetching order:', err);
            return res.status(500).json({ error: "Failed to fetch order." });
        }

        if (data.length === 0) {
            return res.status(404).json({ error: "Order not found." });
        }

        if (data[0].status !== 'Pending') {
            return res.status(400).json({ error: "Order cannot be cancelled." });
        }

        db.beginTransaction((err) => {
            if (err) {
                console.error('Error starting transaction:', err);
                return res.status(500).json({ error: "Failed to start transaction." });
            }

            db.query(deleteOrderItemsQuery, [orderID], (err) => {
                if (err) {
                    db.rollback(() => {
                        console.error('Error deleting order items:', err);
                        return res.status(500).json({ error: "Failed to delete order items." });
                    });
                } else {
                    db.query(deleteOrderQuery, [orderID], (err) => {
                        if (err) {
                            db.rollback(() => {
                                console.error('Error deleting order:', err);
                                return res.status(500).json({ error: "Failed to delete order." });
                            });
                        } else {
                            db.commit((err) => {
                                if (err) {
                                    db.rollback(() => {
                                        console.error('Error committing transaction:', err);
                                        return res.status(500).json({ error: "Failed to commit transaction." });
                                    });
                                } else {
                                    res.status(200).json({ message: "Order cancelled successfully." });
                                }
                            });
                        }
                    });
                }
            });
        });
    });
});     

app.put('/shoes/:id/stock', (req, res) => {
    const shoeId = req.params.id;
    const quantity = req.body.quantity;

    if (!quantity) {
        return res.status(400).json({ error: "Quantity is required." });
    }

    const query = "UPDATE shoes SET stock = stock - ? WHERE id = ?";
    db.query(query, [quantity, shoeId], (err, result) => {
        if (err) {
            return res.status(500).json({ error: "Failed to update stock." });
        }

        res.status(200).json({ message: "Stock updated successfully." });
    });
});



/* ADMIN DASHBOARD */

// Update order status
app.put('/admin/orders/:orderID', (req, res) => {
    const orderID = req.params.orderID;
    const status = req.body.status;

    if (!status) {
        return res.status(400).json({ error: "Status is required." });
    }

    const query = "UPDATE orders SET status = ? WHERE orderID = ?";

    db.query(query, [status, orderID], (err) => {
        if (err) {
            console.error('Error updating order status:', err);
            return res.status(500).json({ error: "Failed to update order status." });
        }

        res.status(200).json({ message: "Order status updated successfully." });
    });
});

// Get all orders for admin
app.get('/admin/orders', (req, res) => {
    const query = `
        SELECT 
            o.orderID, o.orderDate, o.status, o.totalAmount, o.shippingAddress,
            oi.shoeID, oi.quantity, oi.price, s.prod_name, s.image, u.userID,
            u.name
        FROM orders o
        JOIN order_items oi ON o.orderID = oi.orderID
        JOIN shoes s ON oi.shoeID = s.id
        JOIN users u ON o.userID = u.userID
        ORDER BY o.orderDate DESC
    `;

    db.query(query, (err, data) => {
        if (err) {
            return res.status(500).json({ error: "Failed to retrieve orders." });
        }

        // Group orders by orderID
        const orders = {};
        data.forEach(item => {
            if (!orders[item.orderID]) {
                orders[item.orderID] = {
                    orderID: item.orderID,
                    orderDate: item.orderDate,
                    userID: item.userID,
                    status: item.status,
                    totalAmount: item.totalAmount,
                    shippingAddress: item.shippingAddress,
                    name: item.name,
                    items: []
                };
            }
            orders[item.orderID].items.push({
                shoeID: item.shoeID,
                quantity: item.quantity,
                price: item.price,
                prod_name: item.prod_name,
                image: item.image
            });
        });

        res.status(200).json(Object.values(orders));
    });
});

/* CART CLASS */
app.post('/cart', async (req, res) => {
    const { userID, shoeID, quantity, totalCost } = req.body;

    console.log("Data received in backend:", { userID, shoeID, quantity, totalCost });
    try {
        // Check if the product already exists in the cart
        const checkQuery = 'SELECT * FROM cart WHERE userID = ? AND shoeID = ?';
        db.query(checkQuery, [userID, shoeID], (err, result) => {
            if (err) {
                console.error("Error checking cart:", err);
                return res.status(500).json({ error: "Database error" });
            }

            if (result.length > 0) {
                // If the product exists, update its quantity and total cost
                const updateQuery = `
                    UPDATE cart 
                    SET quantity = quantity + ?, totalCost = totalCost + ? 
                    WHERE userID = ? AND shoeID = ?`;
                db.query(updateQuery, [quantity, totalCost, userID, shoeID], (err) => {
                    if (err) {
                        console.error("Error updating cart:", err);
                        return res.status(500).json({ error: "Failed to update cart" });
                    }
                    res.status(200).json({ message: "Cart updated successfully" });
                });
            } else {
                // If the product doesn't exist, check the stock before inserting a new row
                const stockQuery = 'SELECT stock FROM shoes WHERE id = ?';
                db.query(stockQuery, [shoeID], (err, stockResult) => {
                    if (err) {
                        console.error("Error checking stock:", err);
                        return res.status(500).json({ error: "Database error" });
                    }

                    const stock = stockResult[0].stock;
                    if (quantity > stock) {
                        return res.status(400).json({ error: "You cannot add more than the available stock." });
                    }

                    // If the product doesn't exist, insert a new row
                    const insertQuery = 'INSERT INTO cart (userID, shoeID, quantity, totalCost) VALUES (?, ?, ?, ?)';
                    db.query(insertQuery, [userID, shoeID, quantity, totalCost], (err) => {
                        if (err) {
                            console.error("Error inserting into cart:", err);
                            return res.status(500).json({ error: "Failed to add to cart" });
                        }
                        res.status(201).json({ message: "Item added to cart successfully" });
                    });
                });
            }
        });
    } catch (error) {
        console.error("Error in cart route:", error);
        res.status(500).json({ error: "Failed to add item to cart" });
    }
});

app.get('/cart/:userID', async (req, res) => {
    const { userID } = req.params;

    try {
        const query = `
            SELECT cart.cartID, cart.userID, cart.shoeID, cart.quantity, cart.totalCost,
                   shoes.prod_name, shoes.image, shoes.price
            FROM cart
            JOIN shoes ON cart.shoeID = shoes.id
            WHERE cart.userID = ?`;
        
        db.query(query, [userID], (err, rows) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: 'Failed to retrieve cart.' });
            }
            res.status(200).json(rows);
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to retrieve cart.' });
    }
});

app.put('/cart/:cartID', async (req, res) => {
    const { cartID } = req.params;
    const { quantity, totalCost } = req.body;

    try {
        const query = 'UPDATE cart SET quantity = ?, totalCost = ? WHERE cartID = ?';
        await db.query(query, [quantity, totalCost, cartID]);
        res.status(200).json({ message: 'Cart updated successfully.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to update cart.' });
    }
});

app.delete('/cart/:cartID', async (req, res) => {
    const { cartID } = req.params;

    try {
        const query = 'DELETE FROM cart WHERE cartID = ?';
        await db.query(query, [cartID]);
        res.status(200).json({ message: 'Item removed from cart.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to remove item from cart.' });
    }
});

app.delete('/cart/clear/:userID', async (req, res) => {
    const { userID } = req.params;

    try {
        const query = 'DELETE FROM cart WHERE userID = ?';
        await db.query(query, [userID]);
        res.status(200).json({ message: 'Cart cleared.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to clear cart.' });
    }
});



app.listen(8800, ()=>{
    console.log("connected to backend")
})