
import { useState } from 'react';
import { createLead } from '../services/api'; // Import the API function
import { useNavigate } from 'react-router-dom'; // To redirect after success

const AddLead = () => {
  const navigate = useNavigate();
  
  // 1. Form State (What the user types)
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    phone: '',
    email: '',
    serviceInterest: 'Web Development', // Default value
    budget: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 2. Handle Typing
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // 3. Handle Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Send data to Backend
      await createLead(formData);
      
      // Success! Redirect to Dashboard
      alert("Lead Added Successfully!");
      navigate('/'); 
    } catch (err) {
      console.error(err);
      setError("Failed to add lead. Please check the details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow-md border border-gray-100 mt-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Add New Inquiry</h2>

      {error && <div className="bg-red-100 text-red-700 p-3 mb-4 rounded">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Row 1: Name & Company */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Client Name *</label>
            <input 
              type="text" 
              name="name" 
              required
              placeholder="e.g. Rahul Sharma"
              className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none"
              onChange={handleChange}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Company (Optional)</label>
            <input 
              type="text" 
              name="company" 
              placeholder="e.g. ABC Traders"
              className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none"
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Row 2: Contact Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
            <input 
              type="tel" 
              name="phone" 
              required
              placeholder="9876543210"
              className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none"
              onChange={handleChange}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <input 
              type="email" 
              name="email" 
              placeholder="rahul@gmail.com"
              className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none"
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Row 3: Service & Budget */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Service Interested In *</label>
          <select 
            name="serviceInterest" 
            className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
            onChange={handleChange}
            value={formData.serviceInterest}
          >
            <option value="Web Development">Web Development</option>
            <option value="App Development">App Development</option>
            <option value="UI/UX Design">UI/UX Design</option>
            <option value="Digital Marketing">Digital Marketing</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div>
           <label className="block text-sm font-medium text-gray-700 mb-1">Estimated Budget (Optional)</label>
           <input 
              type="text" 
              name="budget" 
              placeholder="e.g. 50k"
              className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none"
              onChange={handleChange}
            />
        </div>

        {/* Submit Button */}
        <button 
          type="submit" 
          disabled={loading}
          className={`w-full py-3 px-4 rounded-md text-white font-bold transition ${
            loading ? 'bg-blue-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-lg'
          }`}
        >
          {loading ? 'Saving...' : 'Add Lead to CRM'}
        </button>

      </form>
    </div>
  );
};

export default AddLead;