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
import "./style.css";

function App() {
  const isAuthenticated = false; // Replace with your authentication logic
  
    return (
        <div className="App">
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={isAuthenticated ? <Navigate to="/shoes" /> : <Login />} />
                    <Route path="/shoes" element={isAuthenticated ? <Shoes /> : <Navigate to="/login" />} />
                    <Route path="/add" element={isAuthenticated ? <Add /> : <Navigate to="/login" />} />
                    <Route path="/update/:id" element={isAuthenticated ? <Update /> : <Navigate to="/login" />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                </Routes>
            </BrowserRouter>
        </div>
    );
}

export default App;