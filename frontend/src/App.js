import { 
    BrowserRouter, 
    Routes, 
    Route,
    Navigate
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
      const isAuthenticated = !!localStorage.getItem("userID"); // Check if the user is logged in
      const userRole = localStorage.getItem("role"); // Get user role from localStorage
  
      return (
          <div className="App">
              <BrowserRouter>
                  <Navbar />
                  <Routes>
                      {/* Default Route */}
                      <Route
                          path="/"
                          element={
                              isAuthenticated
                                  ? userRole === "Admin"
                                      ? <Navigate to="/shoes" />
                                      : <Navigate to="/home" />
                                  : <Login />
                          }
                      />
  
                      {/* Admin Routes */}
                      <Route
                          path="/shoes"
                          element={
                              isAuthenticated && userRole === "Admin"
                                  ? <Shoes />
                                  : <Navigate to="/login" />
                          }
                      />
                      <Route
                          path="/add"
                          element={
                              isAuthenticated && userRole === "Admin"
                                  ? <Add />
                                  : <Navigate to="/login" />
                          }
                      />
                      <Route
                          path="/update/:id"
                          element={
                              isAuthenticated && userRole === "Admin"
                                  ? <Update />
                                  : <Navigate to="/login" />
                          }
                      />
                      <Route 
                          path="/admin/orders" 
                          element={
                            isAuthenticated && userRole === "Admin"
                                ? <AdminOrders />
                                : <Navigate to="/login" />
                            } 
                        />

  
                      {/* Customer Routes */}
                      <Route
                          path="/home"
                          element={
                              isAuthenticated && userRole === "Customer"
                                  ? <Home />
                                  : <Navigate to="/login" />
                          }
                      />
                      <Route
                          path="/cart"
                          element={
                              isAuthenticated && userRole === "Customer"
                                  ? <Cart />
                                  : <Navigate to="/login" />
                          }
                      />
                      <Route
                          path="/orders"
                          element={
                              isAuthenticated && userRole === "Customer"
                                  ? <Orders />
                                  : <Navigate to="/login" />
                          }
                      />
                      <Route
                          path="/orders/:orderID"
                          element={
                              isAuthenticated && userRole === "Customer"
                                  ? <OrderDetail />
                                  : <Navigate to="/login" />
                          }
                      />
  
                      {/* Public Routes */}
                      <Route path="/login" element={isAuthenticated ? <Navigate to="/" /> : <Login />} />
                      <Route path="/register" element={isAuthenticated ? <Navigate to="/" /> : <Register />} />
                  </Routes>
              </BrowserRouter>
          </div>
      );
  }
  
  export default App;