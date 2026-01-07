import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchLeads } from '../services/api';

const Dashboard = () => {
  const [leads, setLeads] = useState([]);
  const [filteredLeads, setFilteredLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const STATUS_COLORS = {
    'New': 'bg-blue-50 text-blue-700 border-blue-100',
    'Contacted': 'bg-purple-50 text-purple-700 border-purple-100',
    'Proposal Sent': 'bg-indigo-50 text-indigo-700 border-indigo-100',
    'Negotiation': 'bg-yellow-50 text-yellow-700 border-yellow-100',
    'Closed Won': 'bg-green-100 text-green-800 border-green-200',
    'Closed Lost': 'bg-gray-100 text-gray-500 border-gray-200'
  };

  useEffect(() => { loadLeads(); }, []);

  const loadLeads = async () => {
    try {
      const data = await fetchLeads();
      const allLeads = data.data || data || [];
      setLeads(allLeads);
      setFilteredLeads(allLeads);
      setLoading(false);
    } catch (error) { 
      console.error(error);
      setLoading(false); 
    }
  };

  useEffect(() => {
    let result = leads;
    if (statusFilter !== 'All') {
      result = result.filter(lead => lead.status === statusFilter);
    }
    if (searchTerm) {
      const lowerTerm = searchTerm.toLowerCase();
      result = result.filter(lead => 
        (lead.name || '').toLowerCase().includes(lowerTerm) || 
        (lead.phone || '').includes(lowerTerm)
      );
    }
    setFilteredLeads(result);
  }, [searchTerm, statusFilter, leads]);

  const formatNextCall = (dateString) => {
    if (!dateString) return null;
    try {
      return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch (e) { return null; }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-indigo-600">Loading Pipeline...</div>;

  return (
    <div className="min-h-screen bg-gray-50/50 p-6 pb-20">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">Sales Dashboard</h1>
            <p className="text-gray-500 text-sm mt-1">Overview of your current performance.</p>
          </div>
          <Link to="/add" className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-full font-medium shadow-lg transition">
            + New Opportunity
          </Link>
        </div>

        {/* Analytics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <p className="text-xs font-bold text-gray-400 uppercase">Total Leads</p>
            <p className="text-2xl font-extrabold text-gray-900 mt-1">{leads.length}</p>
          </div>
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <p className="text-xs font-bold text-orange-400 uppercase">In Pipeline</p>
            <p className="text-2xl font-extrabold text-orange-600 mt-1">
              {leads.filter(l => ['Proposal Sent', 'Negotiation', 'Contacted'].includes(l.status)).length}
            </p>
          </div>
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <p className="text-xs font-bold text-green-600 uppercase">Won Deals</p>
            <p className="text-2xl font-extrabold text-green-700 mt-1">
              {leads.filter(l => l.status === 'Closed Won').length}
            </p>
          </div>
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <p className="text-xs font-bold text-indigo-400 uppercase">Conversion</p>
            <p className="text-2xl font-extrabold text-indigo-600 mt-1">
              {leads.length > 0 ? Math.round((leads.filter(l => l.status === 'Closed Won').length / leads.length) * 100) : 0}%
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-2 rounded-xl shadow-sm border border-gray-200 mb-6 flex flex-col md:flex-row gap-2">
          <input 
            type="text" 
            placeholder="Search leads..." 
            className="flex-1 px-4 py-2 bg-transparent border-none focus:ring-0 text-gray-800"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <select 
            className="px-4 py-2 bg-gray-50 rounded-lg border-none text-sm font-medium text-gray-600 cursor-pointer"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Proposal Sent">Proposal Sent</option>
            <option value="Closed Won">Closed Won</option>
            <option value="Closed Lost">Closed Lost</option>
          </select>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLeads.map((lead) => (
            <div key={lead._id} className="group bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all flex flex-col">
              <div className="p-5">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm">
                      {(lead.name || 'U').charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
                        <Link to={`/leads/${lead._id}`}>{lead.name}</Link>
                      </h3>
                      <p className="text-xs text-gray-500">{lead.company || 'Individual'}</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${STATUS_COLORS[lead.status] || 'bg-gray-100'}`}>
                    {lead.status}
                  </span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-gray-50 text-gray-600 border border-gray-200">
                    {lead.serviceInterest || 'General'}
                  </span>
                </div>

                {lead.nextFollowUp && (
                  <div className="mt-3 bg-orange-50 border border-orange-100 rounded-lg p-3 flex items-start gap-3">
                    <span className="text-orange-500 mt-0.5">⏰</span>
                    <div>
                      <p className="text-xs font-bold text-orange-800 uppercase">Upcoming Call</p>
                      <p className="text-xs font-medium text-orange-700">{formatNextCall(lead.nextFollowUp)}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-auto px-5 py-3 bg-gray-50 border-t border-gray-100 grid grid-cols-2 gap-3">
                <Link to={`/leads/${lead._id}`} className="text-center text-xs font-bold text-gray-600 bg-white border border-gray-200 py-2 rounded-lg hover:bg-gray-100">
                  View Notes
                </Link>
                <button 
                  onClick={() => window.open(`https://wa.me/${(lead.phone || '').replace(/\D/g, '')}`, '_blank')}
                  className="text-center text-xs font-bold text-white bg-green-500 py-2 rounded-lg hover:bg-green-600"
                >
                  WhatsApp
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;