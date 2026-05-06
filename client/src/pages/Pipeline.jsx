import React, { useEffect, useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { fetchLeads, updateLead } from '../services/api';
import { Link } from 'react-router-dom';
import { useToast } from '../components/Toast';

const Pipeline = () => {
  const [columns, setColumns] = useState({});
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const STAGES = ['New', 'Contacted', 'Proposal Sent', 'Negotiation', 'Closed Won', 'Closed Lost'];

  const COLUMN_STYLES = {
    'New': { border: 'border-t-blue-500', dot: 'bg-blue-500', bg: 'bg-blue-50' },
    'Contacted': { border: 'border-t-purple-500', dot: 'bg-purple-500', bg: 'bg-purple-50' },
    'Proposal Sent': { border: 'border-t-indigo-500', dot: 'bg-indigo-500', bg: 'bg-indigo-50' },
    'Negotiation': { border: 'border-t-orange-500', dot: 'bg-orange-500', bg: 'bg-orange-50' },
    'Closed Won': { border: 'border-t-emerald-500', dot: 'bg-emerald-500', bg: 'bg-emerald-50' },
    'Closed Lost': { border: 'border-t-gray-400', dot: 'bg-gray-400', bg: 'bg-gray-50' },
  };

  useEffect(() => { loadPipeline(); }, []);

  const loadPipeline = async () => {
    try {
      const data = await fetchLeads();
      const leads = data.data || data || [];
      const grouped = {};
      STAGES.forEach(s => grouped[s] = []);
      leads.forEach(l => { if (grouped[l.status]) grouped[l.status].push(l); else grouped['New'].push(l); });
      setColumns(grouped);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to load pipeline');
      setLoading(false);
    }
  };

  const onDragEnd = async (result) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const startCol = [...columns[source.droppableId]];
    const endCol = source.droppableId === destination.droppableId ? startCol : [...columns[destination.droppableId]];
    const [movedLead] = startCol.splice(source.index, 1);
    const updatedLead = { ...movedLead, status: destination.droppableId };
    endCol.splice(destination.index, 0, updatedLead);

    setColumns({
      ...columns,
      [source.droppableId]: startCol,
      [destination.droppableId]: endCol,
    });

    if (source.droppableId !== destination.droppableId) {
      try {
        await updateLead(draggableId, { status: destination.droppableId });
        toast.success(`Moved to ${destination.droppableId}`);
      } catch (error) {
        toast.error('Failed to update');
        loadPipeline();
      }
    }
  };

  if (loading) return (
    <div className="p-6 flex gap-6 overflow-x-auto">
      {[...Array(6)].map((_, i) => <div key={i} className="skeleton w-72 h-96 rounded-xl flex-shrink-0" />)}
    </div>
  );

  return (
    <div className="flex flex-col h-[calc(100vh-0px)] lg:h-screen">
      {/* Header */}
      <div className="px-6 lg:px-8 py-4 bg-white border-b border-gray-200 flex justify-between items-center shadow-sm flex-shrink-0">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Pipeline Board</h1>
          <p className="text-sm text-gray-500">Drag and drop to update lead status</p>
        </div>
        <div className="flex gap-3">
          <Link to="/" className="px-4 py-2 text-sm font-bold text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition">📊 List View</Link>
          <Link to="/add" className="px-4 py-2 text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl hover:from-indigo-500 hover:to-purple-500 shadow-md transition">+ Add Lead</Link>
        </div>
      </div>

      {/* Board */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden">
        <div className="h-full flex p-6 gap-5 min-w-max">
          <DragDropContext onDragEnd={onDragEnd}>
            {STAGES.map((stage) => {
              const style = COLUMN_STYLES[stage];
              return (
                <div key={stage} className="w-72 flex flex-col h-full">
                  <div className={`bg-white p-3 rounded-t-xl shadow-sm border-x border-t border-gray-200 border-t-4 ${style.border} flex justify-between items-center`}>
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${style.dot}`} />
                      <h3 className="font-bold text-gray-700 text-xs uppercase tracking-wider">{stage}</h3>
                    </div>
                    <span className={`${style.bg} text-gray-600 text-xs font-bold px-2 py-0.5 rounded-full`}>
                      {columns[stage]?.length || 0}
                    </span>
                  </div>

                  <Droppable droppableId={stage}>
                    {(provided, snapshot) => (
                      <div
                        {...provided.droppableProps}
                        ref={provided.innerRef}
                        className={`flex-1 p-3 rounded-b-xl border-x border-b border-gray-200 overflow-y-auto ${
                          snapshot.isDraggingOver ? 'bg-indigo-50/60 border-indigo-200' : 'bg-gray-50/50'
                        }`}
                        style={{ minHeight: '120px' }}
                      >
                        {columns[stage]?.map((lead, index) => (
                          <Draggable key={lead._id} draggableId={lead._id} index={index}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-3 group hover:shadow-md ${
                                  snapshot.isDragging ? 'shadow-2xl ring-2 ring-indigo-500 rotate-1 z-50' : ''
                                }`}
                                style={{ ...provided.draggableProps.style, margin: '0 0 12px 0' }}
                              >
                                <div className="flex justify-between items-start mb-2">
                                  <h4 className="font-bold text-gray-900 text-sm leading-tight">{lead.name}</h4>
                                  {lead.nextFollowUp && <span className="text-[10px] bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded font-bold">⏰</span>}
                                </div>
                                <p className="text-xs text-gray-500 mb-3">{lead.company || 'Individual'}</p>
                                <div className="flex justify-between items-center border-t border-gray-50 pt-2 mt-2">
                                  <span className="text-xs font-medium text-gray-400">{lead.budget || '-'}</span>
                                  <Link to={`/leads/${lead._id}`} className="text-xs font-bold text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity">View →</Link>
                                </div>
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              );
            })}
          </DragDropContext>
        </div>
      </div>
    </div>
  );
};

export default Pipeline;