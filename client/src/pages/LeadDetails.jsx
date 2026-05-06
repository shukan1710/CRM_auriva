import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { fetchLeadById, updateLead, addNote, deleteLead, fetchActivities, addActivity, fetchUsers } from '../services/api';
import { useToast } from '../components/Toast';

const LeadDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activities, setActivities] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editFormData, setEditFormData] = useState({});
  const [noteText, setNoteText] = useState('');
  const [reminderDate, setReminderDate] = useState('');
  const [activityType, setActivityType] = useState('Call');
  const [activitySummary, setActivitySummary] = useState('');
  const [activeTab, setActiveTab] = useState('notes');
  const [users, setUsers] = useState([]);

  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
  const isAdmin = userInfo.role === 'Admin';
  const STATUS_STYLES = {
    'New': 'bg-blue-50 text-blue-700 border border-blue-200',
    'Contacted': 'bg-purple-50 text-purple-700 border border-purple-200',
    'Proposal Sent': 'bg-indigo-50 text-indigo-700 border border-indigo-200',
    'Negotiation': 'bg-amber-50 text-amber-700 border border-amber-200',
    'Closed Won': 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    'Closed Lost': 'bg-gray-100 text-gray-500 border border-gray-200'
  };

  useEffect(() => { loadLead(); }, [id]);

  const loadLead = async () => {
    try {
      const data = await fetchLeadById(id);
      const leadData = data.data || data;
      setLead(leadData);
      setEditFormData(leadData);
      if (leadData.nextFollowUp) setReminderDate(new Date(leadData.nextFollowUp).toISOString().slice(0, 16));
      try { const acts = await fetchActivities(id); setActivities(acts || []); } catch(e) {}
      
      if (isAdmin) {
        try { const u = await fetchUsers(); setUsers(u || []); } catch(e) {}
      }

      setLoading(false);
    } catch (error) { toast.error('Failed to load lead'); setLoading(false); }
  };

  const handleStatusChange = async (e) => {
    const s = e.target.value;
    setLead({ ...lead, status: s });
    try { await updateLead(id, { status: s }); toast.success(`Status: ${s}`); } catch { toast.error('Failed'); loadLead(); }
  };

  const handleSetReminder = async () => {
    if (!reminderDate) return toast.warning('Pick a date first');
    try { await updateLead(id, { nextFollowUp: reminderDate }); toast.success('Reminder set'); } catch { toast.error('Failed'); }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    try { const r = await addNote(id, noteText); setLead(r.data); setNoteText(''); toast.success('Note added'); } catch { toast.error('Failed'); }
  };

  const handleAddActivity = async (e) => {
    e.preventDefault();
    if (!activitySummary.trim()) return;
    try { await addActivity({ leadId: id, type: activityType, summary: activitySummary }); setActivitySummary(''); toast.success(`${activityType} logged`); loadLead(); } catch { toast.error('Failed'); }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this lead permanently?')) return;
    try { await deleteLead(id); toast.success('Lead deleted'); navigate('/'); } catch { toast.error('Failed to delete'); }
  };

  const handleEditChange = (e) => setEditFormData({ ...editFormData, [e.target.name]: e.target.value });

  const saveEdits = async () => {
    try { setLead(editFormData); setIsEditing(false); await updateLead(id, editFormData); toast.success('Saved'); } catch { toast.error('Failed'); loadLead(); }
  };

  if (loading) return <div className="p-8 max-w-6xl mx-auto"><div className="skeleton h-20 rounded-xl mb-6" /><div className="grid grid-cols-1 lg:grid-cols-3 gap-6"><div className="skeleton h-64 rounded-xl" /><div className="lg:col-span-2 skeleton h-96 rounded-xl" /></div></div>;
  if (!lead) return <div className="p-10 text-center"><p className="text-5xl mb-4">🔍</p><h3 className="text-lg font-bold">Lead not found</h3><Link to="/" className="text-indigo-600 font-medium text-sm mt-2 inline-block">← Back</Link></div>;

  const FIELDS = [
    { label: 'Service Interest', name: 'serviceInterest', type: 'select', options: ['Web Development','App Development','UI/UX Design','Digital Marketing','Consulting','Other'] },
    { label: 'Budget', name: 'budget' },
    { label: 'Phone', name: 'phone' },
    { label: 'Email', name: 'email' },
    { label: 'Assigned To', name: 'assignedTo', type: 'user' },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto pb-20 animate-fadeIn">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4 w-full md:w-auto">
          <Link to="/" className="h-10 w-10 flex items-center justify-center bg-gray-100 rounded-xl hover:bg-gray-200 transition text-gray-600 flex-shrink-0">←</Link>
          <div className="flex-1">
            {isEditing ? (
              <div className="flex flex-col gap-2">
                <input name="name" value={editFormData.name||''} onChange={handleEditChange} className="text-xl font-bold border-b-2 border-indigo-500 focus:outline-none bg-transparent w-full md:w-64" />
                <input name="company" value={editFormData.company||''} onChange={handleEditChange} className="text-sm border-b border-gray-300 focus:outline-none bg-transparent w-full md:w-64" />
              </div>
            ) : (
              <>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                  {lead.name}
                  <button onClick={() => setIsEditing(true)} className="text-gray-400 hover:text-indigo-600 text-sm p-1.5 rounded-lg hover:bg-indigo-50 transition">✏️</button>
                </h1>
                <div className="flex flex-wrap items-center gap-3 mt-1">
                  <p className="text-sm text-gray-500">{lead.company || 'Private Client'} • <span className="text-gray-400">{lead.email || 'No email'}</span></p>
                  {lead.lastModifiedBy?.name && (
                    <div className="px-2 py-0.5 bg-indigo-50 rounded-md border border-indigo-100 flex items-center gap-1.5">
                      <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Edited by</span>
                      <span className="text-xs font-bold text-indigo-700">{lead.lastModifiedBy.name}</span>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3 self-end md:self-auto">
          {isEditing ? (
            <div className="flex gap-2">
              <button onClick={() => { setIsEditing(false); setEditFormData(lead); }} className="px-4 py-2 text-sm font-bold text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
              <button onClick={saveEdits} className="px-4 py-2 text-sm font-bold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 shadow-md">Save</button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <select value={lead.status} onChange={handleStatusChange} className={`px-4 py-2 rounded-lg text-sm font-bold border-none cursor-pointer ${STATUS_STYLES[lead.status]||'bg-gray-100'}`}>
                {['New','Contacted','Proposal Sent','Negotiation','Closed Won','Closed Lost'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <button onClick={handleDelete} className="px-3 py-2 text-sm text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition">🗑️</button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT */}
        <div className="lg:col-span-1 space-y-5">
          {/* Reminder */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
            <div className="flex items-center gap-2 mb-3"><div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg text-sm">📅</div><h3 className="font-bold text-gray-800 text-sm">Follow-Up</h3></div>
            <input type="datetime-local" className="w-full mb-3 p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400" value={reminderDate} onChange={(e) => setReminderDate(e.target.value)} />
            <button onClick={handleSetReminder} className="w-full py-2.5 bg-indigo-600 text-white text-sm font-bold rounded-xl hover:bg-indigo-700 transition shadow-sm">Save Reminder</button>
          </div>
          {/* Lead Info */}
          <div className={`bg-white rounded-xl shadow-sm border border-gray-200 p-5 ${isEditing ? 'ring-2 ring-indigo-500/30':''}`}>
            <h3 className="font-bold text-gray-800 mb-4 text-xs uppercase tracking-wider">Lead Info</h3>
            <div className="space-y-4 text-sm">
              {FIELDS.map(f => (
                <div key={f.name}>
                  <label className="block text-gray-400 text-xs font-bold uppercase mb-1">{f.label}</label>
                  {isEditing ? (
                    f.type === 'select' ? (
                      <select name={f.name} value={editFormData[f.name]||''} onChange={handleEditChange} className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none text-sm">{f.options.map(o => <option key={o} value={o}>{o}</option>)}</select>
                    ) : f.type === 'user' ? (
                      <select name={f.name} value={editFormData[f.name]?._id || editFormData[f.name] || ''} onChange={handleEditChange} className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none text-sm">
                        <option value="">Unassigned</option>
                        {users.map(u => <option key={u._id} value={u._id}>{u.name}</option>)}
                      </select>
                    ) : <input name={f.name} value={editFormData[f.name]||''} onChange={handleEditChange} className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none text-sm" />
                  ) : <span className="font-medium text-gray-900 block bg-gray-50 px-3 py-2 rounded-lg text-sm">{f.type === 'user' ? (lead[f.name]?.name || 'Unassigned') : (lead[f.name] || '-')}</span>}
                </div>
              ))}
            </div>
          </div>
          {/* Quick Actions */}
          {!isEditing && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
              <h3 className="font-bold text-gray-800 mb-3 text-xs uppercase tracking-wider">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => window.open(`tel:${lead.phone}`)} className="flex items-center justify-center gap-2 py-2.5 border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 text-sm font-medium">📞 Call</button>
                <button onClick={() => window.open(`https://wa.me/${(lead.phone||'').replace(/\D/g,'')}`, '_blank')} className="flex items-center justify-center gap-2 py-2.5 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 text-sm font-medium shadow-sm">💬 WhatsApp</button>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: Tabs */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-full flex flex-col">
            <div className="flex border-b border-gray-200">
              {[
                {key:'notes',label:'📝 Notes'},
                {key:'activities',label:'📋 Activity Log'},
                {key:'history',label:'🕒 History'}
              ].map(tab => (
                <button key={tab.key} onClick={() => setActiveTab(tab.key)} className={`flex-1 py-3.5 text-sm font-semibold transition-all ${activeTab===tab.key?'text-indigo-700 border-b-2 border-indigo-600 bg-indigo-50/50':'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}>{tab.label}</button>
              ))}
            </div>

            {activeTab === 'notes' && (
              <>
                <div className="p-5 border-b border-gray-100 bg-gray-50/50">
                  <form onSubmit={handleAddNote} className="relative">
                    <textarea className="w-full p-4 pr-24 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 outline-none resize-none shadow-sm" placeholder="Type notes..." rows="3" value={noteText} onChange={(e) => setNoteText(e.target.value)} />
                    <button type="submit" disabled={!noteText.trim()} className="absolute bottom-3 right-3 px-4 py-1.5 bg-gray-900 text-white text-xs font-bold rounded-lg hover:bg-black transition disabled:opacity-40">Add Note</button>
                  </form>
                </div>
                <div className="flex-1 overflow-y-auto p-6 max-h-[600px] space-y-5">
                  {(!lead.notes || lead.notes.length === 0) ? (
                    <div className="text-center py-10"><p className="text-4xl mb-3">📝</p><p className="text-gray-400 text-sm">No notes yet</p></div>
                  ) : lead.notes.map((note, idx) => (
                    <div key={idx} className="flex gap-4 animate-fadeIn">
                      <div className="flex flex-col items-center mt-1">
                        <div className="w-2.5 h-2.5 bg-indigo-500 rounded-full ring-4 ring-indigo-50" />
                        {idx !== lead.notes.length - 1 && <div className="w-0.5 bg-gray-200 flex-1 mt-1" />}
                      </div>
                      <div className="flex-1 pb-2">
                        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                          <p className="text-gray-800 text-sm whitespace-pre-wrap">{note.text}</p>
                          <p className="text-xs text-gray-400 mt-2 text-right">{new Date(note.date).toLocaleDateString()} • {new Date(note.date).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {activeTab === 'activities' && (
              <>
                <div className="p-5 border-b border-gray-100 bg-gray-50/50">
                  <form onSubmit={handleAddActivity} className="flex gap-3">
                    <select value={activityType} onChange={(e) => setActivityType(e.target.value)} className="px-3 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium outline-none">
                      {['Call','WhatsApp','Email','Meeting','Note'].map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <input type="text" className="flex-1 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm outline-none" placeholder="What happened?" value={activitySummary} onChange={(e) => setActivitySummary(e.target.value)} />
                    <button type="submit" disabled={!activitySummary.trim()} className="px-5 py-2.5 bg-gray-900 text-white text-sm font-bold rounded-xl hover:bg-black disabled:opacity-40 flex-shrink-0">Log</button>
                  </form>
                </div>
                <div className="flex-1 overflow-y-auto p-6 max-h-[600px] space-y-4">
                  {activities.length === 0 ? (
                    <div className="text-center py-10"><p className="text-4xl mb-3">📋</p><p className="text-gray-400 text-sm">No activities logged yet</p></div>
                  ) : activities.map((a, idx) => (
                    <div key={a._id||idx} className="flex gap-4 animate-fadeIn">
                      <div className="flex flex-col items-center mt-1">
                        <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center text-sm">{{'Call':'📞','WhatsApp':'💬','Email':'✉️','Meeting':'🤝','Note':'📝'}[a.type]||'📌'}</div>
                        {idx !== activities.length - 1 && <div className="w-0.5 bg-gray-200 flex-1 mt-1" />}
                      </div>
                      <div className="flex-1 pb-2">
                        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-bold text-indigo-600 uppercase">{a.type}</span>
                            {a.performedBy?.name && <span className="text-xs text-gray-400">by {a.performedBy.name}</span>}
                          </div>
                          <p className="text-gray-800 text-sm">{a.summary}</p>
                          <p className="text-xs text-gray-400 mt-2 text-right">{new Date(a.date).toLocaleDateString()} • {new Date(a.date).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {activeTab === 'history' && (
              <div className="flex-1 overflow-y-auto p-6 max-h-[600px] space-y-6">
                {(!lead.history || lead.history.length === 0) ? (
                  <div className="text-center py-10">
                    <p className="text-4xl mb-3">🕒</p>
                    <p className="text-gray-400 text-sm">No history tracked yet.</p>
                  </div>
                ) : (
                  <div className="relative pl-6 border-l border-gray-100 ml-3 space-y-8">
                    {[...lead.history].reverse().map((item, idx) => (
                      <div key={idx} className="relative">
                        <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-white border-2 border-indigo-500 shadow-sm" />
                        <div>
                          <p className="text-sm font-bold text-gray-800">{item.action}</p>
                          <p className="text-xs text-gray-400 mt-1 font-medium">
                            {item.user?.name || 'System'} • {new Date(item.date).toLocaleDateString()} at {new Date(item.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadDetails;