import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { fetchLeads, importLeads } from '../services/api';
import { useToast } from '../components/Toast';
import AnalyticsCharts from '../components/AnalyticsCharts';

const Dashboard = () => {
  const [leads, setLeads] = useState([]);
  const [filteredLeads, setFilteredLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [myLeadsOnly, setMyLeadsOnly] = useState(false);
  const fileInputRef = useRef(null);
  const toast = useToast();

  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');

  const STATUS_STYLES = {
    'New': 'bg-blue-50 text-blue-700 border border-blue-200',
    'Contacted': 'bg-purple-50 text-purple-700 border border-purple-200',
    'Proposal Sent': 'bg-indigo-50 text-indigo-700 border border-indigo-200',
    'Negotiation': 'bg-amber-50 text-amber-700 border border-amber-200',
    'Closed Won': 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    'Closed Lost': 'bg-gray-100 text-gray-500 border border-gray-200'
  };

  useEffect(() => { loadLeads(); }, []);

  const loadLeads = async () => {
    try {
      const data = await fetchLeads();
      const allLeads = data.data || data || [];
      setLeads(allLeads);
      setFilteredLeads(allLeads);
    } catch (error) {
      toast.error('Failed to load leads');
    } finally {
      setLoading(false);
    }
  };
  
  // Search & Filter
  useEffect(() => {
    let result = leads;
    if (statusFilter !== 'All') result = result.filter(lead => lead.status === statusFilter);
    if (myLeadsOnly) result = result.filter(lead => lead.assignedTo?._id === userInfo._id);
    if (searchTerm) {
      const lowerTerm = searchTerm.toLowerCase();
      result = result.filter(lead => 
        (lead.name || '').toLowerCase().includes(lowerTerm) || 
        (lead.phone || '').includes(lowerTerm) ||
        (lead.company || '').toLowerCase().includes(lowerTerm) ||
        (lead.email || '').toLowerCase().includes(lowerTerm)
      );
    }
    setFilteredLeads(result);
  }, [searchTerm, statusFilter, leads]);

  const formatNextCall = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    const now = new Date();
    const isOverdue = date < now;
    return {
      text: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
      isOverdue
    };
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      setLoading(true);
      const result = await importLeads(file);
      toast.success(result.message || `Imported ${result.count} leads`);
      loadLeads();
    } catch (error) {
      toast.error('Import failed: ' + (error.response?.data?.message || error.message));
      setLoading(false);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Stats
  const stats = {
    total: leads.length,
    active: leads.filter(l => ['Proposal Sent', 'Negotiation', 'Contacted'].includes(l.status)).length,
    won: leads.filter(l => l.status === 'Closed Won').length,
    conversion: leads.length > 0 ? Math.round((leads.filter(l => l.status === 'Closed Won').length / leads.length) * 100) : 0,
  };

  if (loading) {
    return (
      <div className="p-8 max-w-7xl mx-auto">
        <div className="skeleton h-10 w-48 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-24 rounded-xl" />)}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-56 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto pb-20 animate-fadeIn">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Overview</h1>
          <p className="text-gray-500 mt-1 text-sm">Your sales pipeline at a glance</p>
        </div>
        
        <div className="flex gap-3 flex-wrap">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept=".xlsx, .xls, .csv" 
            className="hidden" 
          />
          <button 
            onClick={() => fileInputRef.current.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-gray-200 bg-white text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-50 hover:border-gray-300 transition shadow-sm"
          >
            📂 Import Excel
          </button>
          <Link 
            to="/pipeline" 
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-gray-200 bg-white text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-50 hover:border-gray-300 transition shadow-sm"
          >
            🔀 Board View
          </Link>
          <Link 
            to="/add" 
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-bold rounded-xl hover:from-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-200 hover:shadow-xl hover:-translate-y-0.5 transition-all"
          >
            + New Lead
          </Link>
        </div>
      </div>
      
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Leads" value={stats.total} icon="📂" gradient="from-blue-50 to-indigo-50" />
        <StatCard label="Active Pipeline" value={stats.active} icon="🔥" gradient="from-orange-50 to-amber-50" color="text-orange-600" />
        <StatCard label="Closed Won" value={stats.won} icon="💰" gradient="from-emerald-50 to-green-50" color="text-emerald-600" />
        <StatCard label="Conversion" value={`${stats.conversion}%`} icon="📈" gradient="from-indigo-50 to-purple-50" color="text-indigo-600" />
      </div>

      {/* Charts */}
      {leads.length > 0 && <AnalyticsCharts leads={leads} />}

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-2 mb-8 flex flex-col md:flex-row gap-3 items-center">
        <div className="relative flex-grow w-full">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <span className="text-gray-400">🔍</span>
          </div>
          <input 
            type="text" 
            placeholder="Search by name, phone, company, or email..." 
            className="block w-full pl-10 pr-3 py-2.5 bg-gray-50 border-transparent rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-300 transition-all outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          <button 
            onClick={() => setMyLeadsOnly(!myLeadsOnly)}
            className={`flex-shrink-0 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
              myLeadsOnly 
                ? 'bg-indigo-600 text-white shadow-md' 
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
          >
            👤 My Leads
          </button>
          
          <select 
            className="block w-full md:w-48 pl-3 pr-10 py-2.5 border-none focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:text-sm rounded-xl bg-gray-50 cursor-pointer font-semibold text-gray-600"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Proposal Sent">Proposal Sent</option>
            <option value="Negotiation">Negotiation</option>
            <option value="Closed Won">Closed Won</option>
            <option value="Closed Lost">Closed Lost</option>
          </select>
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-medium text-gray-400">
          {filteredLeads.length} {filteredLeads.length === 1 ? 'lead' : 'leads'}
          {statusFilter !== 'All' && ` · ${statusFilter}`}
        </p>
      </div>

      {/* Lead Grid */}
      {filteredLeads.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-200 shadow-sm">
          <p className="text-5xl mb-4">📭</p>
          <h3 className="text-lg font-bold text-gray-900 mb-1">No leads found</h3>
          <p className="text-sm text-gray-500 mb-6">
            {searchTerm || statusFilter !== 'All' ? 'Try changing your filters' : 'Add your first lead to get started'}
          </p>
          {!searchTerm && statusFilter === 'All' && (
            <Link to="/add" className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-bold rounded-xl hover:bg-indigo-700 transition shadow-md">
              + Add Your First Lead
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredLeads.map((lead, index) => (
            <div 
              key={lead._id} 
              className="group flex flex-col bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-lg hover:border-indigo-200 transition-all duration-300 h-full animate-fadeIn"
              style={{ animationDelay: `${index * 30}ms` }}
            >
              <div className="p-5 flex-1">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-gray-100 to-gray-50 flex items-center justify-center text-gray-600 font-bold text-sm group-hover:from-indigo-500 group-hover:to-purple-500 group-hover:text-white transition-all duration-300">
                      {(lead.name || 'U').charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 leading-tight">
                        <Link to={`/leads/${lead._id}`} className="hover:text-indigo-600 transition-colors">
                          {lead.name}
                        </Link>
                      </h3>
                      <p className="text-xs font-medium text-gray-400 mt-0.5">{lead.company || 'Personal'}</p>
                      {lead.lastModifiedBy?.name && (
                        <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-tighter mt-1 bg-indigo-50 px-1.5 py-0.5 rounded inline-block mr-2">
                          Modified by: {lead.lastModifiedBy.name}
                        </p>
                      )}
                      {lead.assignedTo?.name && (
                        <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-tighter mt-1 bg-emerald-50 px-1.5 py-0.5 rounded inline-block">
                          Assigned to: {lead.assignedTo.name}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${STATUS_STYLES[lead.status] || 'bg-gray-100 text-gray-600'}`}>
                    {lead.status}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <span className="w-5 text-gray-400 text-xs">💼</span>
                    <span className="font-medium text-xs">{lead.serviceInterest || 'General Inquiry'}</span>
                  </div>
                  {lead.budget && (
                    <div className="flex items-center text-sm text-gray-600">
                      <span className="w-5 text-gray-400 text-xs">💰</span>
                      <span className="text-xs">{lead.budget}</span>
                    </div>
                  )}
                </div>

                {lead.nextFollowUp && (() => {
                  const followUp = formatNextCall(lead.nextFollowUp);
                  return (
                    <div className={`mt-3 rounded-lg p-2.5 flex items-center gap-2.5 ${
                      followUp.isOverdue 
                        ? 'bg-red-50 border border-red-100' 
                        : 'bg-orange-50 border border-orange-100'
                    }`}>
                      <div className={`h-2 w-2 rounded-full animate-pulse ${followUp.isOverdue ? 'bg-red-500' : 'bg-orange-500'}`} />
                      <div className="flex-1">
                        <p className={`text-[10px] font-bold uppercase tracking-wide ${followUp.isOverdue ? 'text-red-800' : 'text-orange-800'}`}>
                          {followUp.isOverdue ? 'Overdue' : 'Next Follow-Up'}
                        </p>
                        <p className={`text-xs font-semibold ${followUp.isOverdue ? 'text-red-900' : 'text-orange-900'}`}>
                          {followUp.text}
                        </p>
                      </div>
                    </div>
                  );
                })()}
              </div>

              <div className="px-5 py-3 border-t border-gray-100 bg-gray-50/50 rounded-b-xl flex gap-3">
                <Link to={`/leads/${lead._id}`} className="flex-1 text-center py-2 bg-white border border-gray-200 rounded-lg text-xs font-bold text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition">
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
      )}
    </div>
  );
};

const StatCard = ({ label, value, icon, color = "text-gray-900", gradient = "from-gray-50 to-gray-50" }) => (
  <div className={`bg-gradient-to-br ${gradient} p-5 rounded-xl border border-gray-200/50 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow`}>
    <div>
      <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">{label}</p>
      <p className={`text-2xl font-extrabold mt-1 ${color}`}>{value}</p>
    </div>
    <div className="h-11 w-11 bg-white/80 rounded-xl flex items-center justify-center text-lg shadow-sm">
      {icon}
    </div>
  </div>
);

export default Dashboard;