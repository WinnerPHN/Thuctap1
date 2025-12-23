
import React, { useState, useEffect } from 'react';
import { OrderType, Wallet } from '../types';

interface TradingPanelProps {
  currentPrice: number;
  wallet: Wallet;
  onExecute: (type: OrderType, amount: number, price: number) => void;
}

const TradingPanel: React.FC<TradingPanelProps> = ({ currentPrice, wallet, onExecute }) => {
  const [activeTab, setActiveTab] = useState<OrderType>(OrderType.BUY);
  const [amount, setAmount] = useState<string>("0.001");
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const totalCost = Number(amount) * currentPrice;
  const available = activeTab === OrderType.BUY ? wallet.usdt : wallet.btc;
  const unit = activeTab === OrderType.BUY ? 'USDT' : 'BTC';

  // Real-time validation
  useEffect(() => {
    const val = Number(amount);
    if (isNaN(val) || val <= 0) {
      setError("Vui lòng nhập số lượng hợp lệ");
    } else if (activeTab === OrderType.BUY && totalCost > wallet.usdt) {
      setError(`Thiếu ${(totalCost - wallet.usdt).toFixed(2)} USDT`);
    } else if (activeTab === OrderType.SELL && val > wallet.btc) {
      setError(`Thiếu ${(val - wallet.btc).toFixed(6)} BTC`);
    } else {
      setError(null);
    }
  }, [amount, activeTab, wallet, totalCost]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (error || isProcessing) return;

    setIsProcessing(true);
    onExecute(activeTab, Number(amount), currentPrice);
    
    // Tự động tắt trạng thái xử lý sau 400ms để tạo cảm giác lệnh đã đi
    setTimeout(() => setIsProcessing(false), 400);
  };

  return (
    <div className="bg-[#1e2329] p-6 rounded-2xl border border-[#2b3139] shadow-2xl relative overflow-hidden">
      {/* Background Decorative Gradient */}
      <div className={`absolute top-0 right-0 w-32 h-32 blur-[80px] opacity-20 pointer-events-none ${activeTab === OrderType.BUY ? 'bg-green-500' : 'bg-red-500'}`}></div>

      <div className="flex mb-6 bg-[#0b0e11] rounded-xl p-1 border border-[#2b3139]">
        <button 
          onClick={() => setActiveTab(OrderType.BUY)}
          className={`flex-1 py-2.5 rounded-lg text-sm font-black uppercase transition-all ${activeTab === OrderType.BUY ? 'bg-[#2ebd85] text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
        >
          Mua
        </button>
        <button 
          onClick={() => setActiveTab(OrderType.SELL)}
          className={`flex-1 py-2.5 rounded-lg text-sm font-black uppercase transition-all ${activeTab === OrderType.SELL ? 'bg-[#f6465d] text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
        >
          Bán
        </button>
      </div>

      <div className="flex justify-between items-center mb-4 text-[11px]">
        <span className="text-gray-500 font-bold uppercase tracking-widest">Khả dụng</span>
        <span className="text-gray-300 mono font-bold">
          {available.toLocaleString(undefined, { maximumFractionDigits: activeTab === OrderType.BUY ? 2 : 6 })} {unit}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[10px] text-gray-500 uppercase font-black mb-1.5 ml-1">Giá đặt lệnh</label>
          <div className="relative">
            <input 
              type="text" 
              readOnly 
              value={currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })} 
              className="w-full bg-[#2b3139] border border-[#3b4149] rounded-xl p-3.5 text-right pr-14 outline-none text-white font-bold mono"
            />
            <span className="absolute right-4 top-4 text-gray-500 text-xs font-black">USDT</span>
          </div>
        </div>

        <div>
          <label className="block text-[10px] text-gray-500 uppercase font-black mb-1.5 ml-1">Số lượng mua</label>
          <div className="relative">
            <input 
              type="number" 
              step="0.000001"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className={`w-full bg-[#0b0e11] border ${error ? 'border-red-500/50' : 'border-[#3b4149] focus:border-yellow-500'} rounded-xl p-3.5 text-right pr-14 outline-none transition-all text-white font-bold mono`}
            />
            <span className="absolute right-4 top-4 text-gray-500 text-xs font-black">BTC</span>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 mb-2">
          {[0.25, 0.5, 0.75, 1].map(p => (
            <button 
              key={p}
              type="button"
              onClick={() => {
                if(activeTab === OrderType.BUY) setAmount(((wallet.usdt * p) / currentPrice).toFixed(6));
                else setAmount((wallet.btc * p).toFixed(6));
              }}
              className="py-1.5 bg-[#2b3139] hover:bg-[#3b4149] rounded-lg text-[10px] font-black text-gray-400 transition-colors border border-transparent hover:border-gray-500"
            >
              {p*100}%
            </button>
          ))}
        </div>

        <div className="pt-4 border-t border-[#2b3139]">
          <div className="flex justify-between items-center mb-4">
            <span className="text-[10px] text-gray-500 uppercase font-black">Tổng ước tính</span>
            <span className={`text-sm font-black mono ${error ? 'text-red-500' : 'text-white'}`}>
              {totalCost.toLocaleString(undefined, { maximumFractionDigits: 2 })} USDT
            </span>
          </div>

          <button 
            type="submit"
            disabled={!!error || isProcessing}
            className={`w-full py-4 rounded-2xl font-black text-lg transition-all transform active:scale-95 shadow-xl flex items-center justify-center gap-3 ${
              activeTab === OrderType.BUY 
                ? 'bg-[#2ebd85] hover:bg-[#27a070] disabled:bg-gray-800 disabled:text-gray-600' 
                : 'bg-[#f6465d] hover:bg-[#d43d50] disabled:bg-gray-800 disabled:text-gray-600'
            }`}
          >
            {isProcessing ? (
              <div className="w-6 h-6 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
            ) : (
              error ? error : `${activeTab === OrderType.BUY ? 'MUA' : 'BÁN'} BTC`
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TradingPanel;
