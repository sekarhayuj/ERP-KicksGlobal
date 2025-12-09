import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { AlertTriangle, TrendingUp, Package, Activity, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { AnomalyAlert } from '../types';
import { generateAnomalyReport } from '../services/geminiService';

const data = [
  { name: 'Mon', revenue: 12400, margin: 5400 },
  { name: 'Tue', revenue: 18000, margin: 8200 },
  { name: 'Wed', revenue: 9000, margin: 15000 }, // Anomaly: High margin low rev?
  { name: 'Thu', revenue: 24780, margin: 9908 },
  { name: 'Fri', revenue: 31890, margin: 12800 },
  { name: 'Sat', revenue: 42390, margin: 16800 },
  { name: 'Sun', revenue: 38490, margin: 14300 },
];

const mockAnomalies: AnomalyAlert[] = [
  { id: '1', severity: 'high', type: 'Inventory', message: 'Spike in returns for "Yeezy Boost 350" (Quality Control issue?).', detectedAt: '10 mins ago' },
  { id: '2', severity: 'medium', type: 'Financial', message: 'Unusual discount (45%) applied to Order #SO-9921 for Nike Dunks.', detectedAt: '2 hours ago' },
  { id: '3', severity: 'medium', type: 'Access', message: 'Warehouse B accessed by user "Guest" at 03:00 AM.', detectedAt: '4 hours ago' },
];

const Dashboard: React.FC = () => {
  const [aiReport, setAiReport] = useState<string>('Analyzing transaction patterns...');

  useEffect(() => {
    generateAnomalyReport(mockAnomalies).then(report => {
        setAiReport(report);
    });
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <KPICard 
          title="Gross Revenue" 
          value="$176,950" 
          change="+12.5%" 
          trend="up" 
          icon={<TrendingUp size={24} className="text-white" />} 
          color="bg-gradient-to-br from-blue-500 to-blue-600"
        />
        <KPICard 
          title="Open Orders" 
          value="42" 
          change="+5" 
          trend="neutral" 
          icon={<Package size={24} className="text-white" />} 
          color="bg-gradient-to-br from-violet-500 to-purple-600"
        />
        <KPICard 
          title="Inventory Value" 
          value="$2.4M" 
          change="Optimal" 
          trend="up" 
          icon={<Activity size={24} className="text-white" />} 
          color="bg-gradient-to-br from-emerald-500 to-teal-600"
        />
        <KPICard 
          title="Risk Score" 
          value="Low" 
          change="Safe" 
          trend="up" 
          icon={<ShieldCheck size={24} className="text-white" />} 
          color="bg-gradient-to-br from-slate-700 to-slate-800"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Charts Section */}
        <div className="lg:col-span-2 bg-white p-8 rounded-2xl border border-slate-100 shadow-soft">
           <div className="flex justify-between items-center mb-8">
             <div>
               <h3 className="text-xl font-bold text-luxury-900">Revenue Performance</h3>
               <p className="text-sm text-slate-400">Comparing Sales vs Gross Margin (Weekly)</p>
             </div>
             <div className="flex gap-2">
               <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-bold">Footwear</span>
               <span className="px-3 py-1 bg-slate-50 text-slate-500 rounded-full text-xs font-bold">Apparel</span>
             </div>
           </div>
           
           <div className="h-80 w-full">
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={data}>
                 <defs>
                   <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                     <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                   </linearGradient>
                   <linearGradient id="colorMar" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                     <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                   </linearGradient>
                 </defs>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                 <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 500}} dy={10} />
                 <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 500}} />
                 <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 30px -5px rgba(0,0,0,0.1)', fontFamily: 'Plus Jakarta Sans' }} 
                    cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4' }}
                 />
                 <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                 <Area type="monotone" dataKey="margin" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorMar)" />
               </AreaChart>
             </ResponsiveContainer>
           </div>
        </div>

        {/* Anomaly Detection Section - AI Integration */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-soft flex flex-col overflow-hidden">
          <div className="p-6 border-b border-slate-50 bg-gradient-to-r from-luxury-900 to-luxury-800 text-white">
             <div className="flex items-center gap-3 mb-1">
               <div className="p-2 bg-white/10 rounded-lg">
                 <AlertTriangle size={20} className="text-amber-400" />
               </div>
               <h3 className="text-lg font-bold">Threat Detection</h3>
             </div>
             <p className="text-xs text-slate-300 pl-1">Live monitoring of 1,240 data points</p>
          </div>
          
          <div className="p-6 flex-1 flex flex-col bg-slate-50/50">
            <div className="mb-6 p-4 bg-white border border-indigo-100 rounded-xl shadow-sm relative overflow-hidden">
               <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>
               <div className="flex justify-between items-center mb-2">
                 <h4 className="text-xs font-bold text-indigo-900 uppercase tracking-wider flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
                   AI Executive Summary
                 </h4>
                 <span className="text-[10px] text-slate-400">Gemini 2.5 Flash</span>
               </div>
              <p className="text-sm text-slate-700 leading-relaxed font-medium">
                {aiReport}
              </p>
            </div>

            <div className="flex-1 overflow-auto space-y-3 custom-scrollbar pr-2">
              {mockAnomalies.map(anomaly => (
                <div key={anomaly.id} className="p-4 bg-white border border-slate-100 rounded-xl hover:shadow-md transition-shadow group">
                   <div className="flex justify-between items-start mb-2">
                     <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                       anomaly.severity === 'high' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                     }`}>
                       {anomaly.type.toUpperCase()}
                     </span>
                     <span className="text-[10px] text-slate-400 font-medium">{anomaly.detectedAt}</span>
                   </div>
                   <p className="text-sm text-slate-600 group-hover:text-slate-900 transition-colors">{anomaly.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper Component for KPI
const KPICard = ({ title, value, change, trend, icon, color }: any) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-soft relative overflow-hidden group">
    <div className="flex justify-between items-start z-10 relative">
      <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">{title}</p>
          <h3 className="text-3xl font-bold text-luxury-900 tracking-tight">{value}</h3>
      </div>
      <div className={`p-3 rounded-xl shadow-lg ${color} transform group-hover:scale-110 transition-transform duration-300`}>
        {icon}
      </div>
    </div>
    <div className="mt-4 flex items-center gap-1">
      <div className={`flex items-center text-xs font-bold ${trend === 'up' ? 'text-emerald-600' : 'text-slate-500'}`}>
         {trend === 'up' && <ArrowUpRight size={14} />}
         {change}
      </div>
      <span className="text-xs text-slate-400 ml-1">vs last week</span>
    </div>
  </div>
);

export default Dashboard;