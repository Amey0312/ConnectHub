import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyOtp from './pages/VerifyOtp';
import Dashboard from './pages/Dashboard';
import PersonDetails from './pages/PersonalDetails';
import AddContact from './pages/AddContact';
import EditContact from './pages/EditContact';

function App() {

  // FIXED: Check localStorage directly inside the component
  const PrivateRoute = ({ children }) => {
    const token = localStorage.getItem('token');
    // If token exists, render the child (Dashboard), else redirect to Login
    return token ? children : <Navigate to="/login" />;
  };

  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-otp" element={<VerifyOtp />} />

          {/* Protected Routes */}
          <Route path="/dashboard" element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          } />

          <Route path="/add-contact" element={
            <PrivateRoute>
              <AddContact />
            </PrivateRoute>
          } />

          <Route path="/edit-contact/:id" element={
            <PrivateRoute>
              <EditContact />
            </PrivateRoute>
          } />

          <Route path="/person/:phone" element={
            <PrivateRoute>
              <PersonDetails />
            </PrivateRoute>
          } />

          {/* Default Redirect */}
          <Route path="/" element={<Navigate to="/login" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;