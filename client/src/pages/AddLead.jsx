import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createLead } from '../services/api';
import { useToast } from '../components/Toast';

const AddLead = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '', phone: '', email: '', company: '',
    serviceInterest: 'Web Development', budget: '', status: 'New', source: 'Other'
  });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createLead(formData);
      toast.success('Lead created successfully!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save lead');
      setLoading(false);
    }
  };

  const inputClass = "block w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:bg-white focus:border-indigo-300 outline-none transition-all";

  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto pb-20 animate-fadeIn">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">New Lead</h2>
          <p className="mt-2 text-sm text-gray-500">Add a new potential client to your pipeline.</p>
        </div>
        <Link to="/" className="text-sm font-medium text-gray-500 hover:text-indigo-600 transition flex items-center gap-1">
          <span>←</span> Cancel
        </Link>
      </div>

      <div className="bg-white py-8 px-8 shadow-sm border border-gray-200 rounded-2xl">
        <form className="space-y-8" onSubmit={handleSubmit}>
          {/* Client Info */}
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-4 border-b border-gray-100 pb-2 uppercase tracking-wider">Client Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">Full Name <span className="text-red-500">*</span></label>
                <input name="name" type="text" required placeholder="e.g. John Doe" onChange={handleChange} className={inputClass} />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">Company</label>
                <input name="company" type="text" placeholder="e.g. Auriva Solutions" onChange={handleChange} className={inputClass} />
              </div>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-4 border-b border-gray-100 pb-2 uppercase tracking-wider">Contact Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">Phone <span className="text-red-500">*</span></label>
                <input name="phone" type="text" required placeholder="+91 98765..." onChange={handleChange} className={inputClass} />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">Email</label>
                <input name="email" type="email" placeholder="john@example.com" onChange={handleChange} className={inputClass} />
              </div>
            </div>
          </div>

          {/* Business */}
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-4 border-b border-gray-100 pb-2 uppercase tracking-wider">Business Potential</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">Service Interest <span className="text-red-500">*</span></label>
                <select name="serviceInterest" onChange={handleChange} className={`${inputClass} cursor-pointer`}>
                  {['Web Development','App Development','UI/UX Design','Digital Marketing','Consulting','Other'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">Budget</label>
                <input name="budget" type="text" placeholder="e.g. 50k - 1L" onChange={handleChange} className={inputClass} />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">Lead Source</label>
                <select name="source" onChange={handleChange} className={`${inputClass} cursor-pointer`}>
                  {['Website','Referral','Social Media','Cold Call','Other'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="pt-4">
            <button type="submit" disabled={loading}
              className={`w-full flex items-center justify-center gap-2 py-4 px-4 rounded-xl shadow-lg text-sm font-bold text-white transition-all ${
                loading ? 'bg-indigo-400 cursor-not-allowed' : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 hover:shadow-xl hover:-translate-y-0.5'
              }`}>
              {loading ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</>
              ) : 'Create Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddLead;