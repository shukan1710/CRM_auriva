import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import AddLead from './pages/AddLead';
import LeadDetails from './pages/LeadDetails';
import Pipeline from './pages/Pipeline';
import Login from './pages/Login';
import TeamManagement from './pages/TeamManagement';

// Protected Route Wrapper
const PrivateRoute = ({ children }) => {
  const userInfo = localStorage.getItem('userInfo');
  return userInfo ? children : <Navigate to="/login" />;
};

// Admin Only Route Wrapper
const AdminRoute = ({ children }) => {
  const userInfo = localStorage.getItem('userInfo');
  const user = userInfo ? JSON.parse(userInfo) : null;
  return (user && user.role === 'Admin') ? children : <Navigate to="/" />;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* Public - Only Login is left! */}
        <Route path="/login" element={<Login />} />

        {/* Protected Sales Routes */}
        <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/add" element={<PrivateRoute><AddLead /></PrivateRoute>} />
        <Route path="/leads/:id" element={<PrivateRoute><LeadDetails /></PrivateRoute>} />
        <Route path="/pipeline" element={<PrivateRoute><Pipeline /></PrivateRoute>} />

        {/* Protected Admin Route */}
        <Route path="/team" element={<AdminRoute><TeamManagement /></AdminRoute>} />
      </Routes>
    </Router>
  );
}

export default App;