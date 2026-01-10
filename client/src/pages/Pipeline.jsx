import React, { useEffect, useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { fetchLeads, updateLead } from '../services/api';
import { Link } from 'react-router-dom';

const Pipeline = () => {
  const [columns, setColumns] = useState({});
  const [loading, setLoading] = useState(true);

  const STAGES = ['New', 'Contacted', 'Proposal Sent', 'Negotiation', 'Closed Won', 'Closed Lost'];

  const COLUMN_COLORS = {
    'New': 'border-t-4 border-blue-500',
    'Contacted': 'border-t-4 border-purple-500',
    'Proposal Sent': 'border-t-4 border-indigo-500',
    'Negotiation': 'border-t-4 border-orange-500',
    'Closed Won': 'border-t-4 border-emerald-500',
    'Closed Lost': 'border-t-4 border-gray-400',
  };

  useEffect(() => { loadPipeline(); }, []);

  const loadPipeline = async () => {
    try {
      const data = await fetchLeads();
      const leads = data.data || data || [];
      const grouped = {};
      STAGES.forEach(stage => grouped[stage] = []);
      
      leads.forEach(lead => {
        if (grouped[lead.status]) {
          grouped[lead.status].push(lead);
        } else {
          grouped['New'].push(lead);
        }
      });
      setColumns(grouped);
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  const onDragEnd = async (result) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const startCol = columns[source.droppableId];
    const endCol = columns[destination.droppableId];
    const movedLead = startCol[source.index];

    const newStartCol = [...startCol];
    const newEndCol = [...endCol];

    newStartCol.splice(source.index, 1);
    const updatedLead = { ...movedLead, status: destination.droppableId };
    newEndCol.splice(destination.index, 0, updatedLead);

    setColumns({
      ...columns,
      [source.droppableId]: newStartCol,
      [destination.droppableId]: newEndCol,
    });

    try {
      await updateLead(draggableId, { status: destination.droppableId });
    } catch (error) {
      loadPipeline();
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading Board...</div>;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      
      {/* Header */}
      <div className="px-8 py-4 bg-white border-b border-gray-200 flex justify-between items-center shadow-sm sticky top-0 z-10">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Pipeline Board</h1>
          <p className="text-sm text-gray-500">Drag and drop cards to update status.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/" className="px-4 py-2 text-sm font-bold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">List View</Link>
          <Link to="/add" className="px-4 py-2 text-sm font-bold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">+ Add Lead</Link>
        </div>
      </div>

      {/* Kanban Board Container */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden">
        <div className="h-full flex p-6 gap-6 min-w-max">
          
          <DragDropContext onDragEnd={onDragEnd}>
            {STAGES.map((stage) => (
              <div key={stage} className="w-80 flex flex-col h-full">
                
                {/* Column Header */}
                <div className={`bg-white p-3 rounded-t-xl shadow-sm border-x border-b border-gray-200 flex justify-between items-center ${COLUMN_COLORS[stage]}`}>
                  <h3 className="font-bold text-gray-700 text-sm uppercase tracking-wide">{stage}</h3>
                  <span className="bg-gray-100 text-gray-600 text-xs font-bold px-2 py-0.5 rounded-full">
                    {columns[stage]?.length || 0}
                  </span>
                </div>

                {/* Droppable Area */}
                <Droppable droppableId={stage}>
                  {(provided, snapshot) => (
                    <div
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      className={`flex-1 p-3 rounded-b-xl border-x border-b border-gray-200 overflow-y-auto ${
                        snapshot.isDraggingOver ? 'bg-indigo-50/50 border-indigo-200' : 'bg-gray-100/50'
                      }`}
                      style={{ minHeight: '160px' }} // Prevents collapse
                    >
                      {columns[stage]?.map((lead, index) => (
                        <Draggable key={lead._id} draggableId={lead._id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              // ⚠️ FIX: REMOVED ALL TRANSITIONS to fix alignment bug
                              className={`bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-3 group hover:shadow-md ${
                                snapshot.isDragging ? 'shadow-2xl ring-2 ring-indigo-500 rotate-1 z-50' : ''
                              }`}
                              style={{ 
                                ...provided.draggableProps.style,
                                // These overrides force the card to behave during drag
                                margin: '0 0 12px 0', 
                              }}
                            >
                              <div className="flex justify-between items-start mb-2">
                                <h4 className="font-bold text-gray-900 text-sm leading-tight">{lead.name}</h4>
                                {lead.nextFollowUp && (
                                  <span className="text-[10px] bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded font-bold">⏰</span>
                                )}
                              </div>
                              <p className="text-xs text-gray-500 mb-3">{lead.company || 'Individual'}</p>
                              
                              <div className="flex justify-between items-center border-t border-gray-50 pt-2 mt-2">
                                <span className="text-xs font-medium text-gray-400">{lead.budget || '-'}</span>
                                <Link to={`/leads/${lead._id}`} className="text-xs font-bold text-indigo-600 opacity-0 group-hover:opacity-100">
                                  View →
                                </Link>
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
            ))}
          </DragDropContext>

        </div>
      </div>
    </div>
  );
};

export default Pipeline;