import React, { useState } from 'react';
import { TransactionLog, Player } from '../types';
import { Clock, Tag, ArrowRight, DollarSign, Search, Coins } from 'lucide-react';

interface HistoryLedgerProps {
  history: TransactionLog[];
  players: Record<string, Player>;
}

export default function HistoryLedger({ history, players }: HistoryLedgerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('ALL');

  const getLogColorAccent = (type: string) => {
    switch (type) {
      case 'PROPERTY_PURCHASE': return 'border-l-[#FF4E00] bg-[#0F0F0F]/60 text-white';
      case 'RENT_PAYMENT': return 'border-l-[#FF4E00]/60 bg-[#0F0F0F]/60 text-white';
      case 'PASS_GO': return 'border-l-emerald-500 bg-[#0F0F0F]/60 text-white';
      case 'DRAW_CARD': return 'border-l-amber-500 bg-[#0F0F0F]/60 text-white';
      case 'HOUSE_BUILD': return 'border-l-cyan-500 bg-[#0F0F0F]/60 text-white';
      case 'MORTGAGE': return 'border-l-slate-500 bg-[#0F0F0F]/60 text-white';
      case 'TRADE': return 'border-l-purple-500 bg-[#0F0F0F]/60 text-white';
      case 'AUCTION': return 'border-l-pink-500 bg-[#0F0F0F]/60 text-white';
      default: return 'border-l-white/20 bg-[#0F0F0F]/40 text-white/85';
    }
  };

  const formattedTime = (timestamp: number) => {
    const d = new Date(timestamp);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const filteredLogs = history.filter(item => {
    const matchesSearch = item.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'ALL' || item.type === filterType;
    return matchesSearch && matchesFilter;
  });

  return (
    <div id="ledger-history-box" className="space-y-4">
      
      {/* LEDGER FILTERS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#151515] p-4 rounded-xl border border-white/10 shadow-lg relative">
        <div className="absolute top-0 right-0 w-3 h-3 bg-[#FF4E00]" />
        
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-white/40" />
          <input
            id="ledger-search-input"
            type="text"
            placeholder="Search financial transactions ledger..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#0F0F0F] border border-white/10 focus:outline-none focus:border-[#FF4E00] pl-10 pr-4 py-2.5 rounded-lg text-xs text-white"
          />
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-[9px] uppercase font-bold text-white/40 tracking-widest font-mono">Type:</span>
          <select
            id="ledger-type-filter"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="bg-[#0F0F0F] border border-white/10 text-white rounded-lg py-1.5 px-3 text-xs font-bold uppercase tracking-wider focus:outline-none focus:border-[#FF4E00]"
          >
            <option value="ALL">All Entries</option>
            <option value="PROPERTY_PURCHASE">Purchases</option>
            <option value="RENT_PAYMENT">Rents Paid</option>
            <option value="AUCTION">Auctions</option>
            <option value="DRAW_CARD">Card Draws</option>
            <option value="TRADE">Trades</option>
            <option value="HOUSE_BUILD">Building Projects</option>
            <option value="MORTGAGE">Mortgage states</option>
          </select>
        </div>
      </div>

      {/* LEDGER LIST */}
      <div className="overflow-hidden bg-[#151515] border border-white/10 rounded-xl shadow-lg relative">
        <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between bg-[#0F0F0F]/30">
          <h3 className="text-xs font-bold text-white uppercase tracking-widest flex items-center space-x-2 font-sans">
            <Coins className="h-4 w-4 text-[#FF4E00]" />
            <span>Interactive Auditor Journal</span>
          </h3>
          <span className="text-[9px] bg-[#FF4E00]/10 text-[#FF4E00] border border-[#FF4E00]/25 py-1 px-3 rounded font-bold uppercase tracking-widest font-mono">
            {filteredLogs.length} Records
          </span>
        </div>

        <div className="divide-y divide-white/5 max-h-[460px] overflow-y-auto">
          {filteredLogs.map(item => (
            <div
              key={item.id}
              className={`p-4 border-l-4 transition flex flex-col md:flex-row md:items-center justify-between gap-4 ${getLogColorAccent(item.type)}`}
            >
              <div className="flex items-start space-x-3.5">
                <div className="bg-[#151515]/80 p-2 rounded border border-white/10 shadow-sm shrink-0">
                  <Clock className="h-3.5 w-3.5 text-white/40" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white leading-normal uppercase select-all">
                    {item.description}
                  </p>
                  <p className="text-[9px] text-white/55 flex items-center space-x-1.5 mt-1.5 font-mono">
                    <span className="font-serif italic text-white/40">{formattedTime(item.timestamp)}</span>
                    <span>•</span>
                    <span className="uppercase font-bold tracking-widest text-[#FF4E00]">{item.type.replace('_', ' ')}</span>
                  </p>
                </div>
              </div>

              {/* CASH VALUE BADGE */}
              {item.amount > 0 && (
                <div className="flex items-center space-x-1 mt-1 md:mt-0 shrink-0">
                  <span className="text-xs font-black text-white font-mono bg-[#0F0F0F] border border-white/10 py-1 px-2.5 rounded">
                    £{item.amount}
                  </span>
                </div>
              )}
            </div>
          ))}

          {filteredLogs.length === 0 && (
            <div className="py-16 text-center">
              <p className="text-xs text-white/40 uppercase tracking-widest font-serif italic">No financial ledger audits found.</p>
              <p className="text-[10px] text-white/30 mt-1 uppercase">Adjust search filter criteria or trigger scanning activity!</p>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
