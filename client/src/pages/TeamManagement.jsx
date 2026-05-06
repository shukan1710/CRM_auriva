import React, { useEffect, useState } from 'react';
import { fetchUsers, createMember, deleteUser, resetUserPassword } from '../services/api';
import { useToast } from '../components/Toast';

const TeamManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'Sales' });
  const [submitting, setSubmitting] = useState(false);
  const [resettingId, setResettingId] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const toast = useToast();

  useEffect(() => { loadTeam(); }, []);

  const loadTeam = async () => {
    try {
      const data = await fetchUsers();
      setUsers(data);
    } catch (error) {
      toast.error("Failed to load team. Admin access required.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createMember(formData);
      toast.success('Team member added successfully');
      setFormData({ name: '', email: '', password: '', role: 'Sales' });
      loadTeam();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create user');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Remove this team member?")) {
      try {
        await deleteUser(id);
        toast.success('Member removed');
        loadTeam();
      } catch (error) {
        toast.error('Failed to remove member');
      }
    }
  };

  const handleResetPassword = async (id) => {
    if (!newPassword || newPassword.length < 6) {
      return toast.warning('Password must be at least 6 characters');
    }
    try {
      await resetUserPassword(id, newPassword);
      toast.success('Password reset successfully');
      setResettingId(null);
      setNewPassword('');
    } catch (error) {
      toast.error('Failed to reset password');
    }
  };

  if (loading) return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="skeleton h-10 w-48 mb-8" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="skeleton h-96 rounded-2xl" />
        <div className="skeleton h-96 rounded-2xl" />
      </div>
    </div>
  );

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto pb-20 animate-fadeIn">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-8">Team Management</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* --- Left: Add Member Form --- */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 h-fit">
          <h2 className="text-lg font-bold text-gray-900 mb-6">Add New Member</h2>
          
          <form onSubmit={handleCreateUser} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">Full Name</label>
              <input 
                type="text" placeholder="e.g. Rahul Sharma" required 
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-300 outline-none transition-all"
                value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">Email Address</label>
              <input 
                type="email" placeholder="rahul@auriva.com" required 
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-300 outline-none transition-all"
                value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">Initial Password</label>
              <input 
                type="text" placeholder="Min. 6 chars" required 
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-300 outline-none transition-all"
                value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">Role</label>
              <select 
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-300 outline-none transition-all cursor-pointer"
                value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}
              >
                <option value="Sales">Sales Agent</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
            <button 
              disabled={submitting}
              className={`w-full py-3.5 mt-2 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all ${submitting ? 'opacity-70 cursor-not-allowed' : 'hover:-translate-y-0.5'}`}
            >
              {submitting ? 'Creating...' : 'Add Team Member'}
            </button>
          </form>
        </div>

        {/* --- Right: Team List --- */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 flex flex-col min-h-[500px]">
          <h2 className="text-lg font-bold text-gray-900 mb-6">Current Team ({users.length})</h2>
          
          {users.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
              <p className="text-4xl mb-2">👥</p>
              <p className="text-sm">No team members yet</p>
            </div>
          ) : (
            <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar">
              {users.map(u => (
                <div key={u._id} className="group flex flex-col p-4 bg-gray-50 rounded-2xl border border-transparent hover:border-indigo-100 hover:bg-white hover:shadow-sm transition-all duration-200">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-indigo-700 font-bold text-sm">
                        {u.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 text-sm leading-tight">{u.name}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{u.email} • <span className={`font-bold ${u.role === 'Admin' ? 'text-purple-600' : 'text-indigo-600'}`}>{u.role}</span></p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button 
                        onClick={() => setResettingId(resettingId === u._id ? null : u._id)}
                        className="text-gray-400 hover:text-indigo-600 p-2 rounded-lg hover:bg-indigo-50"
                        title="Reset Password"
                      >
                        🔑
                      </button>
                      {u.role !== 'Admin' && (
                        <button 
                          onClick={() => handleDelete(u._id)} 
                          className="text-gray-300 hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-red-50"
                          title="Remove Member"
                        >
                          🗑️
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Password Reset UI */}
                  {resettingId === u._id && (
                    <div className="mt-4 pt-4 border-t border-gray-100 animate-fadeIn">
                      <div className="flex gap-2">
                        <input 
                          type="password" 
                          placeholder="New password" 
                          className="flex-1 px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs outline-none focus:border-indigo-400"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                        />
                        <button 
                          onClick={() => handleResetPassword(u._id)}
                          className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-700 transition"
                        >
                          Reset
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default TeamManagement;