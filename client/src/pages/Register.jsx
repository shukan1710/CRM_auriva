import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../services/api';

const Register = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [errorMsg, setErrorMsg] = useState(''); // Store the specific error
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(''); // Clear previous errors
    try {
      await register(formData);
      navigate('/');
    } catch (error) {
      console.error("Full Error Object:", error);
      
      // Determine the exact cause
      let message = "Registration failed.";
      if (error.response) {
        // Server responded with a status code (e.g., 400, 500)
        message = `Server Error (${error.response.status}): ${error.response.data.message || error.response.statusText}`;
      } else if (error.request) {
        // Request was made but no response (Network Error)
        message = "Network Error: Cannot reach the server. Is it running on port 5000?";
      } else {
        message = error.message;
      }
      
      setErrorMsg(message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 font-sans">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-2xl shadow-xl border border-gray-100">
        <h2 className="text-center text-3xl font-extrabold text-gray-900">Create Account</h2>
        
        {/* --- ERROR BOX (New) --- */}
        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative text-sm">
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{errorMsg}</span>
          </div>
        )}

        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <input
            type="text" required placeholder="Full Name"
            className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-indigo-500"
            onChange={(e) => setFormData({...formData, name: e.target.value})}
          />
          <input
            type="email" required placeholder="Email"
            className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-indigo-500"
            onChange={(e) => setFormData({...formData, email: e.target.value})}
          />
          <input
            type="password" required placeholder="Password"
            className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-indigo-500"
            onChange={(e) => setFormData({...formData, password: e.target.value})}
          />
          <button type="submit" className="w-full py-3 px-4 text-sm font-bold rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 shadow-md">
            Sign Up
          </button>
        </form>
        <div className="text-center mt-4">
             <Link to="/login" className="text-sm text-indigo-600 hover:text-indigo-500 font-medium">Back to Login</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;