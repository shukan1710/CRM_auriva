
import React, { useEffect, useState } from 'react';
import { fetchUsers, register, deleteUser } from '../services/api';

const TeamManagement = () => {
  const [users, setUsers] = useState([]);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'Sales' });
  const [message, setMessage] = useState('');

  useEffect(() => { loadTeam(); }, []);

  const loadTeam = async () => {
    try {
      const data = await fetchUsers();
      setUsers(data);
    } catch (error) {
      alert("Failed to load team. Are you an Admin?");
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await register(formData); // Uses the same register API, but now it requires Admin token
      setMessage('✅ User Created Successfully!');
      setFormData({ name: '', email: '', password: '', role: 'Sales' });
      loadTeam(); // Refresh list
    } catch (error) {
      setMessage('❌ Failed to create user.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to remove this user?")) {
      await deleteUser(id);
      loadTeam();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-8">Manage Sales Team</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* --- LEFT: Create User Form --- */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h2 className="text-xl font-bold mb-4">Add New Member</h2>
            {message && <p className="mb-4 text-sm font-bold">{message}</p>}
            
            <form onSubmit={handleCreateUser} className="space-y-4">
              <input 
                type="text" placeholder="Full Name" required 
                className="w-full p-3 border rounded-lg"
                value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
              />
              <input 
                type="email" placeholder="Email" required 
                className="w-full p-3 border rounded-lg"
                value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})}
              />
              <input 
                type="text" placeholder="Password (visible to you)" required 
                className="w-full p-3 border rounded-lg"
                value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})}
              />
              <select 
                className="w-full p-3 border rounded-lg bg-white"
                value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}
              >
                <option value="Sales">Sales Agent</option>
                <option value="Admin">Admin</option>
              </select>
              <button className="w-full py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700">
                Create User
              </button>
            </form>
          </div>

          {/* --- RIGHT: User List --- */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h2 className="text-xl font-bold mb-4">Current Team ({users.length})</h2>
            <div className="space-y-3">
              {users.map(user => (
                <div key={user._id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-100">
                  <div>
                    <p className="font-bold text-gray-900">{user.name}</p>
                    <p className="text-xs text-gray-500">{user.email} • <span className="text-indigo-600 font-bold">{user.role}</span></p>
                  </div>
                  {user.role !== 'Admin' && (
                    <button onClick={() => handleDelete(user._id)} className="text-red-500 hover:text-red-700 text-sm font-bold">
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default TeamManagement;