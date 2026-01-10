import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchLeadById, updateLead, addNote } from '../services/api';

const LeadDetails = () => {
  const { id } = useParams();
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // --- Edit Mode State ---
  const [isEditing, setIsEditing] = useState(false);
  const [editFormData, setEditFormData] = useState({});

  // Input States for Notes/Reminders
  const [noteText, setNoteText] = useState('');
  const [reminderDate, setReminderDate] = useState('');

  // Status Styling
  const STATUS_STYLES = {
    'New': 'bg-blue-50 text-blue-700 border border-blue-100',
    'Contacted': 'bg-purple-50 text-purple-700 border border-purple-100',
    'Proposal Sent': 'bg-indigo-50 text-indigo-700 border border-indigo-100',
    'Negotiation': 'bg-amber-50 text-amber-700 border border-amber-100',
    'Closed Won': 'bg-emerald-50 text-emerald-700 border border-emerald-100',
    'Closed Lost': 'bg-gray-50 text-gray-500 border border-gray-200'
  };

  useEffect(() => { loadLead(); }, [id]);

  const loadLead = async () => {
    try {
      const data = await fetchLeadById(id);
      const leadData = data.data || data;
      setLead(leadData);
      setEditFormData(leadData); // Initialize edit form with current data
      
      if (leadData.nextFollowUp) {
        setReminderDate(new Date(leadData.nextFollowUp).toISOString().slice(0, 16));
      }
      setLoading(false);
    } catch (error) { 
      console.error(error);
      setLoading(false); 
    }
  };

  // --- Handlers ---
  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    setLead({ ...lead, status: newStatus }); 
    await updateLead(id, { status: newStatus });
  };

  const handleSetReminder = async () => {
    if (!reminderDate) return alert("Please pick a date first!");
    try {
      await updateLead(id, { nextFollowUp: reminderDate });
      alert("✅ Reminder Set!");
    } catch (error) { alert("Failed to set reminder."); }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    try {
      const result = await addNote(id, noteText);
      setLead(result.data); 
      setNoteText(''); 
    } catch (error) { alert("Failed to save note."); }
  };

  // --- Edit Mode Handlers ---
  const handleEditChange = (e) => {
    setEditFormData({ ...editFormData, [e.target.name]: e.target.value });
  };

  const saveEdits = async () => {
    try {
      // Optimistic Update
      setLead(editFormData); 
      setIsEditing(false); // Exit edit mode
      await updateLead(id, editFormData); // Send to backend
    } catch (error) {
      alert("Failed to save changes.");
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-indigo-600">Loading Client...</div>;
  if (!lead) return <div className="p-10 text-center">Lead not found</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-6 font-sans pb-20">
      <div className="max-w-6xl mx-auto">
        
        {/* --- Header Bar --- */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4 w-full md:w-auto">
            <Link to="/" className="h-10 w-10 flex items-center justify-center bg-gray-100 rounded-full hover:bg-gray-200 transition text-gray-600">
              ←
            </Link>
            
            <div className="flex-1">
              {isEditing ? (
                // EDIT MODE: Name & Company Inputs
                <div className="flex flex-col gap-2 animate-fadeIn">
                  <input 
                    name="name" 
                    value={editFormData.name} 
                    onChange={handleEditChange} 
                    className="text-xl font-bold border-b-2 border-indigo-500 focus:outline-none bg-transparent w-full md:w-64"
                    placeholder="Client Name"
                  />
                  <input 
                    name="company" 
                    value={editFormData.company} 
                    onChange={handleEditChange} 
                    className="text-sm border-b border-gray-300 focus:border-indigo-500 focus:outline-none bg-transparent w-full md:w-64"
                    placeholder="Company Name"
                  />
                </div>
              ) : (
                // VIEW MODE: Name & Company Text
                <>
                  <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                    {lead.name}
                    <button 
                      onClick={() => setIsEditing(true)} 
                      className="text-gray-400 hover:text-indigo-600 text-sm font-normal p-1.5 rounded-full hover:bg-gray-100 transition"
                      title="Edit Details"
                    >
                      ✏️
                    </button>
                  </h1>
                  <p className="text-sm text-gray-500">{lead.company || 'Private Client'} • <span className="text-gray-400">{lead.email}</span></p>
                </>
              )}
            </div>
          </div>

          {/* Right Side: Save/Cancel OR Status Dropdown */}
          <div className="flex items-center gap-3 self-end md:self-auto">
            {isEditing ? (
              <div className="flex gap-2">
                <button 
                  onClick={() => setIsEditing(false)} 
                  className="px-4 py-2 text-sm font-bold text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button 
                  onClick={saveEdits} 
                  className="px-4 py-2 text-sm font-bold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 shadow-md"
                >
                  Save Changes
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-gray-500 hidden sm:inline">Status:</span>
                <select
                  value={lead.status}
                  onChange={handleStatusChange}
                  className={`px-4 py-2 rounded-lg text-sm font-bold border-none cursor-pointer focus:ring-2 focus:ring-indigo-500 ${STATUS_STYLES[lead.status] || 'bg-gray-100'}`}
                >
                  <option value="New">New Lead</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Proposal Sent">Proposal Sent</option>
                  <option value="Negotiation">Negotiation</option>
                  <option value="Closed Won">Closed Won</option>
                  <option value="Closed Lost">Closed Lost</option>
                </select>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* --- LEFT SIDE: Info & Actions --- */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* 1. Reminder Card (Always Visible) */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">📅</div>
                <h3 className="font-bold text-gray-800">Next Follow-Up</h3>
              </div>
              <input 
                type="datetime-local" 
                className="w-full mb-3 p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                value={reminderDate}
                onChange={(e) => setReminderDate(e.target.value)}
              />
              <button onClick={handleSetReminder} className="w-full py-2 bg-indigo-600 text-white text-sm font-bold rounded-lg hover:bg-indigo-700 transition shadow-sm">
                Save Reminder
              </button>
            </div>

            {/* 2. Client Details (EDITABLE) */}
            <div className={`bg-white rounded-xl shadow-sm border border-gray-200 p-5 relative ${isEditing ? 'ring-2 ring-indigo-500 ring-opacity-50' : ''}`}>
              <h3 className="font-bold text-gray-800 mb-4 text-sm uppercase tracking-wide flex justify-between">
                Lead Info
                {isEditing && <span className="text-xs text-indigo-600 lowercase font-normal italic">editing...</span>}
              </h3>
              
              <div className="space-y-4 text-sm">
                
                {/* Service Interest */}
                <div>
                  <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Service Interest</label>
                  {isEditing ? (
                    <select 
                      name="serviceInterest" 
                      value={editFormData.serviceInterest} 
                      onChange={handleEditChange} 
                      className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-200 outline-none"
                    >
                      <option value="Web Development">Web Development</option>
                      <option value="App Development">App Development</option>
                      <option value="UI/UX Design">UI/UX Design</option>
                      <option value="Digital Marketing">Digital Marketing</option>
                      <option value="Consulting">Consulting</option>
                      <option value="Other">Other</option>
                    </select>
                  ) : (
                    <span className="font-medium text-gray-900 block bg-gray-50 px-3 py-2 rounded-lg border border-transparent">
                      {lead.serviceInterest}
                    </span>
                  )}
                </div>

                {/* Budget */}
                <div>
                  <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Budget</label>
                  {isEditing ? (
                    <input 
                      name="budget" 
                      value={editFormData.budget} 
                      onChange={handleEditChange} 
                      className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-200 outline-none"
                    />
                  ) : (
                    <span className="font-medium text-gray-900 block bg-gray-50 px-3 py-2 rounded-lg border border-transparent">
                      {lead.budget || '-'}
                    </span>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Phone</label>
                  {isEditing ? (
                    <input 
                      name="phone" 
                      value={editFormData.phone} 
                      onChange={handleEditChange} 
                      className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-200 outline-none"
                    />
                  ) : (
                    <span className="font-medium text-gray-900 block bg-gray-50 px-3 py-2 rounded-lg border border-transparent">
                      {lead.phone}
                    </span>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Email</label>
                  {isEditing ? (
                    <input 
                      name="email" 
                      value={editFormData.email} 
                      onChange={handleEditChange} 
                      className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-200 outline-none"
                    />
                  ) : (
                    <span className="font-medium text-gray-900 block bg-gray-50 px-3 py-2 rounded-lg border border-transparent truncate">
                      {lead.email || 'N/A'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* 3. Quick Actions (Hidden while editing) */}
            {!isEditing && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
                <h3 className="font-bold text-gray-800 mb-4 text-sm uppercase tracking-wide">Quick Actions</h3>
                <div className="grid grid-cols-2 gap-3">
                  <button onClick={() => window.open(`tel:${lead.phone}`)} className="flex items-center justify-center gap-2 py-2.5 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 text-sm font-medium transition">
                    📞 Call
                  </button>
                  <button onClick={() => window.open(`https://wa.me/${lead.phone.replace(/\D/g, '')}`, '_blank')} className="flex items-center justify-center gap-2 py-2.5 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 text-sm font-medium transition shadow-sm">
                    💬 WhatsApp
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* --- RIGHT SIDE: Notes History --- */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-full flex flex-col">
              
              <div className="p-5 border-b border-gray-100 bg-gray-50/50 rounded-t-xl">
                <h3 className="font-bold text-gray-800 mb-3">Add Activity Note</h3>
                <form onSubmit={handleAddNote} className="relative">
                  <textarea
                    className="w-full p-4 pr-24 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 outline-none resize-none shadow-sm"
                    placeholder="Type call summary, meeting notes, or updates..."
                    rows="3"
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                  ></textarea>
                  <button 
                    type="submit"
                    className="absolute bottom-3 right-3 px-4 py-1.5 bg-gray-900 text-white text-xs font-bold rounded-lg hover:bg-black transition shadow-sm"
                  >
                    Add Note
                  </button>
                </form>
              </div>

              <div className="flex-1 overflow-y-auto p-6 max-h-[600px] space-y-6">
                {(!lead.notes || lead.notes.length === 0) ? (
                  <div className="text-center py-10 opacity-60">
                    <p className="text-gray-400 text-sm">No history yet.</p>
                  </div>
                ) : (
                  lead.notes.map((note, idx) => (
                    <div key={idx} className="flex gap-4">
                      <div className="flex flex-col items-center mt-1">
                        <div className="w-2.5 h-2.5 bg-indigo-500 rounded-full ring-4 ring-white"></div>
                        {idx !== lead.notes.length - 1 && <div className="w-0.5 bg-gray-200 flex-1 h-full mt-1"></div>}
                      </div>
                      <div className="flex-1">
                         <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
                           <p className="text-gray-800 text-sm whitespace-pre-wrap leading-relaxed">{note.text}</p>
                           <p className="text-xs text-gray-400 mt-2 text-right font-medium">
                             {new Date(note.date).toLocaleDateString()} • {new Date(note.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                           </p>
                         </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default LeadDetails;