import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './components/Toast';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import AddLead from './pages/AddLead';
import LeadDetails from './pages/LeadDetails';
import Pipeline from './pages/Pipeline';
import Login from './pages/Login';
import TeamManagement from './pages/TeamManagement';

// Protected Route — requires authentication
const PrivateRoute = ({ children }) => {
  const userInfo = localStorage.getItem('userInfo');
  return userInfo ? <Layout>{children}</Layout> : <Navigate to="/login" />;
};

// Admin Route — requires Admin role
const AdminRoute = ({ children }) => {
  const userInfo = localStorage.getItem('userInfo');
  const user = userInfo ? JSON.parse(userInfo) : null;
  return (user && user.role === 'Admin') 
    ? <Layout>{children}</Layout> 
    : <Navigate to="/" />;
};

function App() {
  return (
    <ToastProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />

          {/* Protected Routes (with sidebar layout) */}
          <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/add" element={<PrivateRoute><AddLead /></PrivateRoute>} />
          <Route path="/leads/:id" element={<PrivateRoute><LeadDetails /></PrivateRoute>} />
          <Route path="/pipeline" element={<PrivateRoute><Pipeline /></PrivateRoute>} />

          {/* Admin Only Routes */}
          <Route path="/team" element={<AdminRoute><TeamManagement /></AdminRoute>} />

          {/* Catch-all redirect */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </ToastProvider>
  );
}

export default App;