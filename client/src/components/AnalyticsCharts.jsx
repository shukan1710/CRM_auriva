import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';

const AnalyticsCharts = ({ leads }) => {
  
  // 1. Prepare Data for Pie Chart (Status Distribution)
  const statusCounts = leads.reduce((acc, lead) => {
    acc[lead.status] = (acc[lead.status] || 0) + 1;
    return acc;
  }, {});

  const pieData = [
    { name: 'Won', value: statusCounts['Closed Won'] || 0, color: '#10b981' }, // Green
    { name: 'Lost', value: statusCounts['Closed Lost'] || 0, color: '#9ca3af' }, // Gray
    { name: 'Active', value: (leads.length - (statusCounts['Closed Won']||0) - (statusCounts['Closed Lost']||0)), color: '#6366f1' } // Indigo
  ].filter(item => item.value > 0);

  // 2. Prepare Data for Bar Chart (Service Interest)
  const serviceCounts = leads.reduce((acc, lead) => {
    const service = lead.serviceInterest || 'Other';
    acc[service] = (acc[service] || 0) + 1;
    return acc;
  }, {});

  const barData = Object.keys(serviceCounts).map(service => ({
    name: service,
    count: serviceCounts[service]
  })).sort((a, b) => b.count - a.count).slice(0, 5); // Top 5 services

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
      
      {/* --- Chart 1: Pipeline Health (Pie) --- */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center">
        <h3 className="text-gray-700 font-bold text-sm uppercase tracking-wide mb-4 w-full text-left">
          Pipeline Health
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <RechartsTooltip />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* --- Chart 2: Top Services (Bar) --- */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h3 className="text-gray-700 font-bold text-sm uppercase tracking-wide mb-4">
          Top Services Demand
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f3f4f6" />
              <XAxis type="number" hide />
              <YAxis 
                dataKey="name" 
                type="category" 
                width={100} 
                tick={{fontSize: 11, fill: '#6b7280'}} 
                axisLine={false}
                tickLine={false}
              />
              <RechartsTooltip 
                cursor={{fill: '#f9fafb'}}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
              />
              <Bar dataKey="count" fill="#4f46e5" radius={[0, 4, 4, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};

export default AnalyticsCharts;
