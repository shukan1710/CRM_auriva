import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';

const AnalyticsCharts = ({ leads }) => {
  
  if (!leads || leads.length === 0) return null;

  // 1. Prepare Data for Pie Chart (Status Distribution)
  const statusCounts = leads.reduce((acc, lead) => {
    acc[lead.status] = (acc[lead.status] || 0) + 1;
    return acc;
  }, {});

  const pieData = [
    { name: 'Won', value: statusCounts['Closed Won'] || 0, color: '#10b981' }, 
    { name: 'Lost', value: statusCounts['Closed Lost'] || 0, color: '#94a3b8' },
    { name: 'Active', value: (leads.length - (statusCounts['Closed Won']||0) - (statusCounts['Closed Lost']||0)), color: '#6366f1' }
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
  })).sort((a, b) => b.count - a.count).slice(0, 5);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-xl shadow-2xl border border-gray-100 animate-scaleIn">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">{payload[0].name}</p>
          <p className="text-lg font-black text-gray-900">{payload[0].value} <span className="text-xs font-medium text-gray-400">leads</span></p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
      
      {/* --- Chart 1: Pipeline Health (Pie) --- */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col items-center hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between w-full mb-6">
          <h3 className="text-gray-900 font-bold text-sm uppercase tracking-wide">
            Pipeline Health
          </h3>
          <div className="px-2 py-1 bg-gray-50 rounded-lg text-[10px] font-bold text-gray-400">STATUS DIST.</div>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={85}
                paddingAngle={8}
                dataKey="value"
                stroke="none"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <RechartsTooltip content={<CustomTooltip />} />
              <Legend 
                verticalAlign="bottom" 
                height={36} 
                iconType="circle" 
                iconSize={8}
                formatter={(value) => <span className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* --- Chart 2: Top Services (Bar) --- */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between w-full mb-6">
          <h3 className="text-gray-900 font-bold text-sm uppercase tracking-wide">
            Top Services
          </h3>
          <div className="px-2 py-1 bg-gray-50 rounded-lg text-[10px] font-bold text-gray-400">DEMAND</div>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
              <XAxis type="number" hide />
              <YAxis 
                dataKey="name" 
                type="category" 
                width={100} 
                tick={{fontSize: 10, fontWeight: 700, fill: '#94a3b8'}} 
                axisLine={false}
                tickLine={false}
              />
              <RechartsTooltip 
                cursor={{fill: '#f8fafc'}}
                content={<CustomTooltip />}
              />
              <Bar 
                dataKey="count" 
                fill="#6366f1" 
                radius={[0, 10, 10, 0]} 
                barSize={24} 
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};

export default AnalyticsCharts;
