
import React from 'react';
import { Trade, OrderType, OrderStatus } from '../types';

interface HistoryTableProps {
  trades: Trade[];
}

const HistoryTable: React.FC<HistoryTableProps> = ({ trades }) => {
  return (
    <div className="bg-[#1e2329] rounded-xl border border-[#2b3139] overflow-hidden">
      <div className="p-4 border-b border-[#2b3139] flex justify-between items-center">
        <h3 className="font-semibold">Trade History</h3>
        <span className="text-xs text-gray-500">{trades.length} Orders</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-gray-500 bg-[#161a1e]">
            <tr>
              <th className="px-4 py-3 font-medium">Time</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Price</th>
              <th className="px-4 py-3 font-medium">Amount</th>
              <th className="px-4 py-3 font-medium">Total</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2b3139]">
            {trades.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-gray-500">
                  No trades executed yet
                </td>
              </tr>
            ) : (
              trades.slice().reverse().map((trade) => (
                <tr key={trade.id} className="hover:bg-[#2b3139] transition-colors">
                  <td className="px-4 py-3 text-xs text-gray-400">
                    {new Date(trade.timestamp).toLocaleTimeString()}
                  </td>
                  <td className={`px-4 py-3 font-medium ${trade.type === OrderType.BUY ? 'text-[#2ebd85]' : 'text-[#f6465d]'}`}>
                    {trade.type}
                  </td>
                  <td className="px-4 py-3 mono">${trade.price.toLocaleString()}</td>
                  <td className="px-4 py-3 mono">{trade.amount} BTC</td>
                  <td className="px-4 py-3 mono">${trade.total.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold ${
                      trade.status === OrderStatus.COMPLETED ? 'bg-[#2ebd851a] text-[#2ebd85]' :
                      trade.status === OrderStatus.PENDING ? 'bg-yellow-500/10 text-yellow-500' :
                      'bg-red-500/10 text-red-500'
                    }`}>
                      {trade.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default HistoryTable;
