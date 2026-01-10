import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom'; // <--- Added useNavigate
import { fetchLeads, importLeads, logout } from '../services/api'; // <--- Added logout
import AnalyticsCharts from '../components/AnalyticsCharts';

const Dashboard = () => {
  const [leads, setLeads] = useState([]);
  const [filteredLeads, setFilteredLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  
  // --- USER INFO STATE ---
  const [user, setUser] = useState(null);
  
  const fileInputRef = useRef(null);
  const navigate = useNavigate(); // <--- For redirecting

  // Status Styling Configuration
  const STATUS_STYLES = {
    'New': 'bg-blue-50 text-blue-700 border border-blue-100',
    'Contacted': 'bg-purple-50 text-purple-700 border border-purple-100',
    'Proposal Sent': 'bg-indigo-50 text-indigo-700 border border-indigo-100',
    'Negotiation': 'bg-amber-50 text-amber-700 border border-amber-100',
    'Closed Won': 'bg-emerald-50 text-emerald-700 border border-emerald-100',
    'Closed Lost': 'bg-gray-50 text-gray-500 border border-gray-200'
  };

  useEffect(() => { 
    // 1. Get User Info
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) {
      setUser(JSON.parse(userInfo));
    }
    // 2. Load Leads
    loadLeads(); 
  }, []);

  const loadLeads = async () => {
    try {
      const data = await fetchLeads();
      const allLeads = data.data || data || [];
      setLeads(allLeads);
      setFilteredLeads(allLeads);
      setLoading(false);
    } catch (error) { setLoading(false); }
  };
  
  // Search & Filter Logic
  useEffect(() => {
     let result = leads;
     if (statusFilter !== 'All') result = result.filter(lead => lead.status === statusFilter);
     if (searchTerm) {
       const lowerTerm = searchTerm.toLowerCase();
       result = result.filter(lead => 
         (lead.name || '').toLowerCase().includes(lowerTerm) || 
         (lead.phone || '').includes(lowerTerm) ||
         (lead.company || '').toLowerCase().includes(lowerTerm)
       );
     }
     setFilteredLeads(result);
   }, [searchTerm, statusFilter, leads]);

  const formatNextCall = (dateString) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  // --- Actions ---
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      setLoading(true);
      const result = await importLeads(file);
      alert(result.message);
      loadLeads();
    } catch (error) {
      alert("Failed to import: " + (error.response?.data?.message || error.message));
      setLoading(false);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const triggerFileUpload = () => {
    fileInputRef.current.click();
  };

  const handleLogout = () => {
    logout(); // Clear token
    navigate('/login'); // Redirect to login
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-indigo-600">Loading Pipeline...</div>;

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 pb-20">
      
      {/* --- NAVBAR (Updated) --- */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-10 px-6 py-3 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold shadow-md shadow-indigo-200">A</div>
            <span className="font-bold text-xl tracking-tight text-gray-900">Auriva CRM</span>
          </div>

          {/* ONLY SHOW FOR ADMIN */}
  {user?.role === 'Admin' && (
    <Link to="/team" className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition">
      Manage Team
    </Link>
  )}

          {/* User Profile & Logout */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-indigo-100 border border-indigo-200 flex items-center justify-center text-indigo-700 font-bold text-sm">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <span className="text-sm font-medium text-gray-700 hidden sm:block">
                {user?.name || 'User'}
              </span>
            </div>
            
            <div className="h-6 w-px bg-gray-300 mx-1"></div>
            
            <button 
              onClick={handleLogout} 
              className="text-xs font-bold text-gray-500 hover:text-red-600 transition uppercase tracking-wide"
            >
              Sign Out
            </button>
          </div>

        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        
        {/* --- Header Section --- */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">Overview</h1>
            <p className="text-gray-500 mt-1">Welcome back, here is your sales pipeline.</p>
          </div>
          
          <div className="flex gap-3">
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept=".xlsx, .xls, .csv" 
              className="hidden" 
            />
            
            <button 
              onClick={triggerFileUpload}
              className="inline-flex items-center justify-center px-4 py-2.5 border border-gray-300 bg-white text-gray-700 text-sm font-bold rounded-lg hover:bg-gray-50 transition shadow-sm"
            >
              📂 Import Excel
            </button>

            <Link 
              to="/pipeline" 
              className="inline-flex items-center justify-center px-4 py-2.5 border border-gray-300 bg-white text-gray-700 text-sm font-bold rounded-lg hover:bg-gray-50 transition shadow-sm"
            >
              📊 Board View
            </Link>

            <Link to="/add" className="inline-flex items-center justify-center px-6 py-2.5 border border-transparent text-sm font-bold rounded-lg text-white bg-gray-900 hover:bg-black transition shadow-lg shadow-gray-200">
              + New Opportunity
            </Link>
          </div>
        </div>
        
        {/* --- Stats --- */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
           <StatCard label="Total Leads" value={leads.length} icon="📂" />
           <StatCard label="Active Pipeline" value={leads.filter(l => ['Proposal Sent', 'Negotiation', 'Contacted'].includes(l.status)).length} icon="🔥" color="text-orange-600" />
           <StatCard label="Closed Won" value={leads.filter(l => l.status === 'Closed Won').length} icon="💰" color="text-green-600" />
           <StatCard label="Conversion" value={`${leads.length > 0 ? Math.round((leads.filter(l => l.status === 'Closed Won').length / leads.length) * 100) : 0}%`} icon="📈" color="text-indigo-600" />
        </div>

        {/* --- Charts --- */}
        {!loading && leads.length > 0 && (
          <AnalyticsCharts leads={leads} />
        )}

        {/* --- Filters --- */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-2 mb-8 flex flex-col md:flex-row gap-3">
          <div className="relative flex-grow">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-gray-400">🔍</span>
            </div>
            <input 
              type="text" 
              placeholder="Search by client, phone, or company..." 
              className="block w-full pl-10 pr-3 py-2.5 bg-gray-50 border-transparent rounded-lg text-sm text-gray-900 placeholder-gray-500 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            className="block w-full md:w-56 pl-3 pr-10 py-2.5 text-base border-none focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:text-sm rounded-lg bg-gray-50 cursor-pointer font-medium text-gray-600"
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

        {/* --- Grid --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLeads.map((lead) => (
            <div key={lead._id} className="group flex flex-col bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all duration-200 h-full">
              
              <div className="p-5 flex-1">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-600 font-bold text-sm group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                      {(lead.name || 'U').charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-gray-900 leading-tight">
                         <Link to={`/leads/${lead._id}`} className="hover:text-indigo-600 transition-colors">
                           {lead.name}
                         </Link>
                      </h3>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mt-0.5">{lead.company || 'Personal'}</p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${STATUS_STYLES[lead.status] || 'bg-gray-100 text-gray-600'}`}>
                    {lead.status}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <span className="w-5 text-gray-400">💼</span>
                    <span className="font-medium">{lead.serviceInterest || 'General Inquiry'}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <span className="w-5 text-gray-400">💰</span>
                    <span>{lead.budget || 'N/A'}</span>
                  </div>
                </div>

                {lead.nextFollowUp && (
                  <div className="mt-3 bg-orange-50 border border-orange-100 rounded-lg p-2.5 flex items-center gap-2.5">
                    <div className="h-2 w-2 rounded-full bg-orange-500 animate-pulse"></div>
                    <div className="flex-1">
                      <p className="text-[10px] font-bold text-orange-800 uppercase tracking-wide">Next Call</p>
                      <p className="text-xs font-semibold text-orange-900">{formatNextCall(lead.nextFollowUp)}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="px-5 py-3 border-t border-gray-100 bg-gray-50/50 rounded-b-xl flex gap-3">
                <Link to={`/leads/${lead._id}`} className="flex-1 text-center py-2 bg-white border border-gray-200 rounded-lg text-xs font-bold text-gray-700 hover:bg-gray-50 transition">
                  Details
                </Link>
                <button 
                  onClick={() => window.open(`https://wa.me/${(lead.phone || '').replace(/\D/g, '')}`, '_blank')}
                  className="flex-1 text-center py-2 bg-emerald-500 text-white rounded-lg text-xs font-bold hover:bg-emerald-600 transition shadow-sm shadow-emerald-200"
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

const StatCard = ({ label, value, icon, color = "text-gray-900" }) => (
  <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
    <div>
      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{label}</p>
      <p className={`text-2xl font-extrabold mt-1 ${color}`}>{value}</p>
    </div>
    <div className="h-10 w-10 bg-gray-50 rounded-lg flex items-center justify-center text-lg shadow-inner">
      {icon}
    </div>
  </div>
);

export default Dashboard;