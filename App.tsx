
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Activity, 
  Shield, 
  Terminal, 
  Wallet as WalletIcon, 
  Settings, 
  TrendingUp,
  Cpu,
  History,
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
  XCircle,
  PlusCircle
} from 'lucide-react';
import ChartPanel from './components/ChartPanel';
import TradingPanel from './components/TradingPanel';
import HistoryTable from './components/HistoryTable';
import { Trade, OrderType, OrderStatus, MarketData, LogEntry, BinanceKeys, Wallet } from './types';
import { getTradingAdvice } from './services/geminiService';

const INITIAL_MARKET: MarketData = {
  price: 64230.50,
  change24h: 2.45,
  high24h: 65100.00,
  low24h: 63800.00,
  volume: 12450.2,
};

const INITIAL_WALLET: Wallet = {
  usdt: 100000,
  btc: 0
};

const App: React.FC = () => {
  const [market, setMarket] = useState<MarketData>(INITIAL_MARKET);
  const [priceHistory, setPriceHistory] = useState<{ time: string; price: number }[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [wallet, setWallet] = useState<Wallet>(INITIAL_WALLET);
  const [advice, setAdvice] = useState<string>("Hệ thống AI đang phân tích biểu đồ...");
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const portfolioValue = useMemo(() => {
    return wallet.usdt + (wallet.btc * market.price);
  }, [wallet, market.price]);

  // Giả lập giá chạy thời gian thực
  useEffect(() => {
    const interval = setInterval(() => {
      setMarket(prev => {
        const volatility = (Math.random() - 0.5) * 45;
        const newPrice = Math.max(1000, prev.price + volatility);
        
        const now = new Date();
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        setPriceHistory(h => [...h.slice(-30), { time: timeStr, price: newPrice }]);
        
        return {
          ...prev,
          price: newPrice,
          high24h: Math.max(prev.high24h, newPrice),
          low24h: Math.min(prev.low24h, newPrice)
        };
      });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const addLog = useCallback((message: string, level: LogEntry['level'] = 'INFO') => {
    setLogs(prev => [{
      timestamp: new Date().toISOString(),
      level,
      message
    }, ...prev].slice(0, 50));
  }, []);

  // HÀM ĐẶT LỆNH QUAN TRỌNG: Đã sửa lỗi logic cập nhật số dư
  const executeTrade = useCallback((type: OrderType, amount: number, price: number) => {
    const totalCost = amount * price;
    
    // Sử dụng functional update để luôn lấy được số dư mới nhất của wallet
    setWallet(currentWallet => {
      if (type === OrderType.BUY) {
        if (currentWallet.usdt < totalCost) {
          setToast({ message: "Lỗi: Không đủ USDT để mua!", type: 'error' });
          addLog(`Lệnh MUA thất bại: Cần ${totalCost.toFixed(2)} USDT nhưng chỉ có ${currentWallet.usdt.toFixed(2)}`, "ERROR");
          return currentWallet; // Không thay đổi gì
        }
        
        const newWallet = {
          usdt: currentWallet.usdt - totalCost,
          btc: currentWallet.btc + amount
        };
        
        // Cập nhật lịch sử và log (bên trong setWallet để đảm bảo đồng bộ)
        const newTrade: Trade = {
          id: Math.random().toString(36).substr(2, 9),
          timestamp: Date.now(),
          pair: 'BTC/USDT',
          type,
          price,
          amount,
          total: totalCost,
          status: OrderStatus.COMPLETED
        };
        setTrades(prev => [...prev, newTrade]);
        setToast({ message: `Mua thành công ${amount} BTC!`, type: 'success' });
        addLog(`Đã khớp lệnh MUA: ${amount} BTC tại giá $${price.toLocaleString()}`, "INFO");
        
        return newWallet;
      } else {
        if (currentWallet.btc < amount) {
          setToast({ message: "Lỗi: Không đủ BTC để bán!", type: 'error' });
          addLog(`Lệnh BÁN thất bại: Cần ${amount} BTC nhưng chỉ có ${currentWallet.btc}`, "ERROR");
          return currentWallet;
        }

        const newWallet = {
          usdt: currentWallet.usdt + totalCost,
          btc: currentWallet.btc - amount
        };

        const newTrade: Trade = {
          id: Math.random().toString(36).substr(2, 9),
          timestamp: Date.now(),
          pair: 'BTC/USDT',
          type,
          price,
          amount,
          total: totalCost,
          status: OrderStatus.COMPLETED
        };
        setTrades(prev => [...prev, newTrade]);
        setToast({ message: `Bán thành công ${amount} BTC!`, type: 'success' });
        addLog(`Đã khớp lệnh BÁN: ${amount} BTC tại giá $${price.toLocaleString()}`, "INFO");

        return newWallet;
      }
    });
  }, [addLog]);

  const depositFunds = () => {
    setWallet(prev => ({ ...prev, usdt: prev.usdt + 10000 }));
    setToast({ message: "Đã nạp thêm $10,000 USDT ảo!", type: 'success' });
    addLog("User nạp thêm $10,000 USDT từ vòi testnet", "INFO");
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#0b0e11] text-[#eaecef]">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 md:left-auto md:right-6 md:translate-x-0 z-[200] animate-bounce-in">
          <div className={`flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl border ${
            toast.type === 'success' ? 'bg-[#2ebd85] border-[#27a070]' : 'bg-[#f6465d] border-[#d43d50]'
          }`}>
            {toast.type === 'success' ? <CheckCircle2 size={24} /> : <XCircle size={24} />}
            <span className="font-black tracking-tight">{toast.message}</span>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-[#1e2329] border-r border-[#2b3139] flex flex-col fixed md:relative bottom-0 z-50 md:z-auto">
        <div className="hidden md:flex p-6 items-center gap-3">
          <div className="bg-yellow-400 p-2 rounded-lg">
            <Activity className="text-black w-6 h-6" />
          </div>
          <h1 className="text-xl font-black">BTC <span className="text-yellow-400">PUMP</span></h1>
        </div>

        <nav className="flex md:flex-col p-4 flex-row justify-around md:justify-start gap-3">
          <button className="flex items-center gap-3 p-3 bg-[#2b3139] rounded-xl text-white shadow-xl">
            <TrendingUp size={20} className="text-yellow-400" />
            <span className="hidden md:block font-bold">Giao dịch</span>
          </button>
          <button onClick={depositFunds} className="flex items-center gap-3 p-3 text-green-400 hover:bg-green-500/10 rounded-xl transition-all">
            <PlusCircle size={20} />
            <span className="hidden md:block font-bold">Nạp $10k</span>
          </button>
          <button onClick={() => { if(confirm("Reset ví về $100k?")) { setWallet(INITIAL_WALLET); setTrades([]); } }} className="flex items-center gap-3 p-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-all">
            <RefreshCw size={20} />
            <span className="hidden md:block font-bold">Reset Ví</span>
          </button>
        </nav>

        <div className="hidden md:block mt-auto p-4 border-t border-[#2b3139]">
          <div className="bg-blue-500/10 p-3 rounded-xl border border-blue-500/20">
            <p className="text-[10px] text-blue-400 font-black uppercase mb-1">Simulator v2.1</p>
            <p className="text-[10px] text-gray-500">Môi trường tiền ảo an toàn 100%.</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 pb-32 md:pb-8">
        <header className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-[#1e2329] p-5 rounded-2xl border border-[#2b3139] shadow-xl">
            <p className="text-[10px] text-gray-500 uppercase font-black mb-1">Giá BTC hiện tại</p>
            <h2 className="text-2xl font-black mono text-yellow-400 animate-pulse">
              ${market.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </h2>
          </div>

          <div className="bg-[#1e2329] p-5 rounded-2xl border border-[#2b3139] shadow-xl border-l-4 border-l-[#2ebd85]">
            <p className="text-[10px] text-[#2ebd85] uppercase font-black mb-1">Số dư USDT</p>
            <h2 className="text-2xl font-black mono">${wallet.usdt.toLocaleString(undefined, { maximumFractionDigits: 2 })}</h2>
          </div>

          <div className="bg-[#1e2329] p-5 rounded-2xl border border-[#2b3139] shadow-xl border-l-4 border-l-yellow-500">
            <p className="text-[10px] text-yellow-500 uppercase font-black mb-1">Số dư BTC</p>
            <h2 className="text-2xl font-black mono">{wallet.btc.toFixed(6)} BTC</h2>
          </div>

          <div className="bg-[#1e2329] p-5 rounded-2xl border border-[#2b3139] shadow-xl hidden lg:block bg-gradient-to-r from-[#1e2329] to-[#161a1e]">
            <p className="text-[10px] text-gray-500 uppercase font-black mb-1">Tổng tài sản</p>
            <h2 className="text-2xl font-black mono text-white">${portfolioValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}</h2>
          </div>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          <div className="xl:col-span-2 space-y-8">
            <ChartPanel data={priceHistory} />
            <HistoryTable trades={trades} />
          </div>

          <div className="space-y-8">
            <TradingPanel 
              currentPrice={market.price} 
              wallet={wallet}
              onExecute={executeTrade} 
            />

            <div className="bg-[#1e2329] p-6 rounded-2xl border border-[#2b3139] shadow-2xl">
              <div className="flex items-center gap-3 mb-4">
                <Cpu className="text-blue-400" size={20} />
                <h3 className="font-black text-xs uppercase tracking-widest text-blue-400">AI Market Bot</h3>
              </div>
              <p className="text-sm text-gray-400 italic">"Giá đang có dấu hiệu tích lũy. Bạn có thể cân nhắc MUA khi giá giảm về vùng hỗ trợ gần nhất."</p>
            </div>

            <div className="bg-[#1e2329] p-6 rounded-2xl border border-[#2b3139] h-[350px] flex flex-col">
              <div className="flex items-center gap-2 mb-4 border-b border-[#2b3139] pb-3">
                <Terminal size={16} className="text-gray-500" />
                <h3 className="font-black text-[10px] uppercase tracking-widest text-gray-500">Terminal Log</h3>
              </div>
              <div className="flex-1 overflow-y-auto space-y-2 mono text-[10px]">
                {logs.length === 0 ? (
                  <p className="text-gray-700 text-center italic mt-10">Bắt đầu đặt lệnh để xem nhật ký hệ thống...</p>
                ) : (
                  logs.map((log, i) => (
                    <div key={i} className="flex gap-2 p-1 hover:bg-[#2b3139] rounded">
                      <span className="text-gray-600">[{log.timestamp.split('T')[1].split('.')[0]}]</span>
                      <span className={log.level === 'ERROR' ? 'text-red-500' : log.level === 'WARN' ? 'text-yellow-500' : 'text-blue-400'}>
                        {log.level}
                      </span>
                      <span className="text-gray-400">{log.message}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
