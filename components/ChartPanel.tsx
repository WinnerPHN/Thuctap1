
import React from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

interface ChartPanelProps {
  data: { time: string; price: number }[];
}

const ChartPanel: React.FC<ChartPanelProps> = ({ data }) => {
  return (
    <div className="bg-[#1e2329] p-4 rounded-xl border border-[#2b3139] h-[400px]">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <span className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></span>
          BTC / USDT Live
        </h3>
        <div className="flex gap-2">
          {['1M', '5M', '15M', '1H', '4H', '1D'].map(tf => (
            <button key={tf} className="px-2 py-1 text-xs rounded hover:bg-[#2b3139] text-gray-400">
              {tf}
            </button>
          ))}
        </div>
      </div>
      <ResponsiveContainer width="100%" height="85%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f0b90b" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#f0b90b" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#2b3139" vertical={false} />
          <XAxis 
            dataKey="time" 
            stroke="#474d57" 
            fontSize={10} 
            tickLine={false} 
            axisLine={false}
          />
          <YAxis 
            domain={['auto', 'auto']} 
            stroke="#474d57" 
            fontSize={10} 
            tickLine={false} 
            axisLine={false}
            tickFormatter={(val) => `$${val.toLocaleString()}`}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e2329', border: '1px solid #2b3139', borderRadius: '8px' }}
            itemStyle={{ color: '#f0b90b' }}
          />
          <Area 
            type="monotone" 
            dataKey="price" 
            stroke="#f0b90b" 
            fillOpacity={1} 
            fill="url(#colorPrice)" 
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ChartPanel;
