import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createLead } from '../services/api';

const AddLead = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    company: '',
    serviceInterest: 'Web Development', 
    budget: '',
    status: 'New'
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createLead(formData);
      navigate('/');
    } catch (err) {
      alert("Error: " + (err.message || "Could not save lead"));
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50 font-sans py-12 px-4 sm:px-6 lg:px-8">
      
      {/* --- Container --- */}
      <div className="max-w-3xl mx-auto">
        
        {/* --- Header --- */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">New Opportunity</h2>
            <p className="mt-2 text-sm text-gray-500">Add a new potential client to your pipeline.</p>
          </div>
          <Link 
            to="/" 
            className="text-sm font-medium text-gray-500 hover:text-indigo-600 transition-colors flex items-center gap-1"
          >
            <span>←</span> Cancel
          </Link>
        </div>

        {/* --- Form Card --- */}
        <div className="bg-white py-8 px-8 shadow-sm border border-gray-200 rounded-2xl">
          <form className="space-y-8" onSubmit={handleSubmit}>
            
            {/* Section 1: Client Identity */}
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-4 border-b border-gray-100 pb-2">
                1. Client Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Name */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input 
                    name="name" 
                    type="text" 
                    required 
                    placeholder="e.g. John Doe"
                    onChange={handleChange}
                    className="block w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white focus:border-transparent outline-none transition-all"
                  />
                </div>

                {/* Company */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">
                    Company Name
                  </label>
                  <input 
                    name="company" 
                    type="text" 
                    placeholder="e.g. Auriva Solutions"
                    onChange={handleChange}
                    className="block w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white focus:border-transparent outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Contact Details */}
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-4 border-b border-gray-100 pb-2">
                2. Contact Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Phone */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">📞</span>
                    <input 
                      name="phone" 
                      type="text" 
                      required 
                      placeholder="+91 98765..."
                      onChange={handleChange}
                      className="block w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white focus:border-transparent outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">✉️</span>
                    <input 
                      name="email" 
                      type="email" 
                      placeholder="john@example.com"
                      onChange={handleChange}
                      className="block w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white focus:border-transparent outline-none transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Section 3: Business Potential */}
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-4 border-b border-gray-100 pb-2">
                3. Business Potential
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Service Interest */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">
                    Service Interest <span className="text-red-500">*</span>
                  </label>
                  <select 
                    name="serviceInterest" 
                    onChange={handleChange}
                    className="block w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white focus:border-transparent outline-none transition-all cursor-pointer"
                  >
                    <option value="Web Development">Web Development</option>
                    <option value="App Development">App Development</option>
                    <option value="UI/UX Design">UI/UX Design</option>
                    <option value="Digital Marketing">Digital Marketing</option>
                    <option value="Consulting">Consulting</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* Budget */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">
                    Estimated Budget
                  </label>
                  <input 
                    name="budget" 
                    type="text" 
                    placeholder="e.g. 50k - 1L" 
                    onChange={handleChange}
                    className="block w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white focus:border-transparent outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button 
                type="submit" 
                disabled={loading}
                className={`w-full flex justify-center py-4 px-4 border border-transparent rounded-xl shadow-lg text-sm font-bold text-white transition-all transform hover:-translate-y-0.5 ${
                  loading ? 'bg-indigo-400 cursor-not-allowed' : 'bg-gray-900 hover:bg-black hover:shadow-xl'
                }`}
              >
                {loading ? 'Saving to Pipeline...' : 'Create Opportunity'}
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
};

export default AddLead;