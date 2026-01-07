
import { useEffect, useState } from 'react';
import { fetchLeads } from '../services/api';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  // 1. Load Data when page opens
  useEffect(() => {
    const loadLeads = async () => {
      try {
        const { data } = await fetchLeads(); // Calls our Backend
        setLeads(data);
      } catch (error) {
        console.error("Failed to load leads", error);
      } finally {
        setLoading(false);
      }
    };
    loadLeads();
  }, []);

  if (loading) return <div className="p-10 text-center">Loading CRM...</div>;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Sales Dashboard</h2>

      {/* Grid Layout for Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {leads.length === 0 ? (
            <p>No leads found. Click "Add Lead" to start.</p>
        ) : (
            leads.map((lead) => (
            <div key={lead._id} className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
                {/* Header: Name & Status */}
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h3 className="text-xl font-semibold text-gray-900">{lead.name}</h3>
                        <p className="text-sm text-gray-500">{lead.company || 'Individual'}</p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                        lead.status === 'New' ? 'bg-red-100 text-red-800' :
                        lead.status === 'Closed Won' ? 'bg-green-100 text-green-800' :
                        'bg-blue-100 text-blue-800'
                    }`}>
                        {lead.status}
                    </span>
                </div>

                {/* Details */}
                <div className="mb-4 text-sm text-gray-700 space-y-2">
                    <p>📞 {lead.phone}</p>
                    <p>🛠 {lead.serviceInterest}</p>
                    <p>🗓 Next Call: {new Date(lead.nextFollowUp).toLocaleDateString()}</p>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 mt-4">
                    {/* 1. Direct WhatsApp Button */}
                    <a 
                        href={`https://wa.me/91${lead.phone}?text=Hi ${lead.name}, contacting you from Auriva Solutions regarding your ${lead.serviceInterest} inquiry.`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 bg-green-500 text-white text-center py-2 rounded text-sm font-medium hover:bg-green-600"
                    >
                        WhatsApp
                    </a>
                    
                    {/* 2. View Details Button */}
                    <Link 
                        to={`/leads/${lead._id}`}
                        className="flex-1 bg-gray-100 text-gray-700 text-center py-2 rounded text-sm font-medium hover:bg-gray-200"
                    >
                        View Info
                    </Link>
                </div>
            </div>
            ))
        )}
      </div>
    </div>
  );
};

export default Dashboard;