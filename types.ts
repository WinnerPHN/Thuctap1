
export enum OrderType {
  BUY = 'BUY',
  SELL = 'SELL'
}

export enum OrderStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED'
}

export interface Trade {
  id: string;
  timestamp: number;
  pair: string;
  type: OrderType;
  price: number;
  amount: number;
  total: number;
  status: OrderStatus;
  notes?: string;
}

export interface Wallet {
  usdt: number;
  btc: number;
}

export interface BinanceKeys {
  apiKey: string;
  secretKey: string;
}

export interface MarketData {
  price: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume: number;
}

export interface LogEntry {
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR';
  message: string;
}
