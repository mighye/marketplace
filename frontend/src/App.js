import { 
    BrowserRouter, 
    Routes, 
    Route,
} from "react-router-dom";
import Shoes from "./pages/Shoes";
import Add from "./pages/Add";
import Update from "./pages/Update";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import Cart from "./pages/Cart";
import OrderDetail from "./pages/OrderDetail";
import Orders from "./pages/Orders";
import AdminOrders from "./pages/AdminOrders";
import Navbar from "./components/Navbar";
import "./style.css";
  
    function App() {
  
        return (
            <div className="App">
                <BrowserRouter>
                    <Navbar />
                    <Routes>
                        {/* Default Route */}
                        <Route path="/" element={<Home />} />

                        {/* Admin Routes */}
                        <Route path="/shoes" element={<Shoes />} />
                        <Route path="/add" element={<Add />} />
                        <Route path="/update/:id" element={<Update />}  />
                        <Route path="/admin/orders" element={<AdminOrders />} />

                        {/* Customer Routes */}
                        <Route path="/home" element={<Home />} /> 
                        <Route path="/cart" element={<Cart />} />
                        <Route path="/orders" element={<Orders />} />
                        <Route path="/orders/:orderID" element={<OrderDetail /> } />
  
                        {/* Public Routes */}
                        <Route path="/login" element={ <Login />} />
                        <Route path="/register" element={ <Register />} />
                    </Routes>
                </BrowserRouter>
            </div>
        );
    }
  
  export default App;