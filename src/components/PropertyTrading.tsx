import React, { useState } from 'react';
import { Player, Property, TradeRequest } from '../types';
import { ArrowRightLeft, ShieldAlert, Check, Coins, Layers, Ticket, Inbox, X, ThumbsUp, ThumbsDown, Sparkles } from 'lucide-react';

interface PropertyTradingProps {
  players: Record<string, Player>;
  properties: Record<string, Property>;
  tradeRequests: TradeRequest[];
  onProposeTrade: (req: {
    fromPlayerId: string;
    toPlayerId: string;
    cashFromA: number;
    propertiesFromA: string[];
    jailCardsFromA: number;
    cashFromB: number;
    propertiesFromB: string[];
    jailCardsFromB: number;
  }) => void;
  onAcceptTrade: (tradeId: string) => void;
  onDeclineTrade: (tradeId: string) => void;
}

export default function PropertyTrading({
  players,
  properties,
  tradeRequests,
  onProposeTrade,
  onAcceptTrade,
  onDeclineTrade
}: PropertyTradingProps) {
  const playerList = Object.values(players) as Player[];

  // Selected trade partners
  const [playerAId, setPlayerAId] = useState<string>(playerList[0]?.id || '');
  const [playerBId, setPlayerBId] = useState<string>(playerList[1]?.id || '');

  // Offerings from Trader A
  const [cashFromA, setCashFromA] = useState<number>(0);
  const [propertiesFromA, setPropertiesFromA] = useState<string[]>([]);
  const [jailCardsFromA, setJailCardsFromA] = useState<number>(0);

  // Offerings from Trader B
  const [cashFromB, setCashFromB] = useState<number>(0);
  const [propertiesFromB, setPropertiesFromB] = useState<string[]>([]);
  const [jailCardsFromB, setJailCardsFromB] = useState<number>(0);

  // Active desk sub-tab (construct vs requests)
  const [activeTab, setActiveTab2] = useState<'create' | 'inbox'>('create');

  // Validation messages/errors
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Helper helper list of properties owned by each player
  const getPlayerProperties = (pId: string): Property[] => {
    return Object.values(properties).filter(prop => prop.ownerId === pId);
  };

  const pAProps = getPlayerProperties(playerAId);
  const pBProps = getPlayerProperties(playerBId);

  // Toggle selection for Trader A's properties
  const handleToggleAProp = (propId: string) => {
    setPropertiesFromA(prev =>
      prev.includes(propId) ? prev.filter(id => id !== propId) : [...prev, propId]
    );
  };

  // Toggle selection for Trader B's properties
  const handleToggleBProp = (propId: string) => {
    setPropertiesFromB(prev =>
      prev.includes(propId) ? prev.filter(id => id !== propId) : [...prev, propId]
    );
  };

  // Switch active traders quickly
  const handleQuickSwap = () => {
    const tempA = playerAId;
    setPlayerAId(playerBId);
    setPlayerBId(tempA);
    // Reset offerings when switching roles to avoid illegal choices
    setCashFromA(0);
    setCashFromB(0);
    setPropertiesFromA([]);
    setPropertiesFromB([]);
    setJailCardsFromA(0);
    setJailCardsFromB(0);
    setErrorMsg(null);
  };

  // Handle transaction confirmation
  const handleTradeSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!playerAId || !playerBId) {
      setErrorMsg("Please select both trading parties.");
      return;
    }
    if (playerAId === playerBId) {
      setErrorMsg("A player cannot trade deeds with themselves! Select a counterparty.");
      return;
    }

    const playerA = players[playerAId];
    const playerB = players[playerBId];

    if (!playerA || !playerB) {
      setErrorMsg("Traders credentials not found in registry.");
      return;
    }

    // Cash validation
    if (cashFromA < 0 || cashFromB < 0) {
      setErrorMsg("Offer amounts must be positive integers.");
      return;
    }
    if (playerA.cash < cashFromA) {
      setErrorMsg(`${playerA.name} lacks £${cashFromA} cash to satisfy this offer.`);
      return;
    }
    if (playerB.cash < cashFromB) {
      setErrorMsg(`${playerB.name} lacks £${cashFromB} cash to satisfy this offer.`);
      return;
    }

    // Jail Free Cards validation
    if (jailCardsFromA < 0 || jailCardsFromB < 0) {
      setErrorMsg("Jail Free Cards must be non-negative integers.");
      return;
    }
    if ((playerA.jailFreeCards || 0) < jailCardsFromA) {
      setErrorMsg(`${playerA.name} only has ${playerA.jailFreeCards || 0} Jail Free Cards.`);
      return;
    }
    if ((playerB.jailFreeCards || 0) < jailCardsFromB) {
      setErrorMsg(`${playerB.name} only has ${playerB.jailFreeCards || 0} Jail Free Cards.`);
      return;
    }

    // Property ownership double checks
    const invalidAProps = propertiesFromA.filter(id => properties[id]?.ownerId !== playerAId);
    if (invalidAProps.length > 0) {
      setErrorMsg("Some properties in Trader A offer no longer belong to Trader A.");
      return;
    }
    const invalidBProps = propertiesFromB.filter(id => properties[id]?.ownerId !== playerBId);
    if (invalidBProps.length > 0) {
      setErrorMsg("Some properties in Trader B demand no longer belong to Trader B.");
      return;
    }

    // At least something must be traded
    if (cashFromA === 0 && propertiesFromA.length === 0 && jailCardsFromA === 0 && cashFromB === 0 && propertiesFromB.length === 0 && jailCardsFromB === 0) {
      setErrorMsg("Trade package is empty. Please add properties, cash, or Jail Free cards.");
      return;
    }

    // Propose instead of finishing immediately!
    onProposeTrade({
      fromPlayerId: playerAId,
      toPlayerId: playerBId,
      cashFromA,
      propertiesFromA,
      jailCardsFromA,
      cashFromB,
      propertiesFromB,
      jailCardsFromB
    });

    // Reset offers on success screen and jump to inbox
    setCashFromA(0);
    setCashFromB(0);
    setPropertiesFromA([]);
    setPropertiesFromB([]);
    setJailCardsFromA(0);
    setJailCardsFromB(0);
    setErrorMsg(null);
    setActiveTab2('inbox');
  };

  // Helper colors helper
  const getColorGroupHEX = (group: string) => {
    switch (group) {
      case 'Brown': return '#795548';
      case 'LightBlue': return '#87CEEB';
      case 'Pink': return '#E03080';
      case 'Orange': return '#FF8C00';
      case 'Red': return '#EA1E24';
      case 'Yellow': return '#FFD700';
      case 'Green': return '#10A040';
      case 'DarkBlue': return '#00008B';
      case 'Railroads': return '#222222';
      case 'Utilities': return '#7B2CBF';
      default: return '#666';
    }
  };

  // Count pending trades
  const pendingRequests = tradeRequests.filter(req => req.status === 'PENDING');

  return (
    <div id="trading-tab-root" className="space-y-6">
      
      {/* HEADER SECTION */}
      <div className="bg-[#151515] rounded-xl border border-white/10 p-6 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-3 h-3 bg-[#FF4E00]" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3.5">
            <div className="p-2 bg-[#FF4E00]/10 border border-[#FF4E00]/30 rounded-lg text-[#FF4E00]">
              <ArrowRightLeft className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white tracking-widest uppercase font-mono">Bespoke Trading Desk</h2>
              <p className="text-xs text-white/50 uppercase tracking-widest font-mono">Transact peer-to-peer title exchanges, cash adjustments, and jail free cards instantly</p>
            </div>
          </div>

          {/* DESK TABS */}
          <div className="flex space-x-1 bg-[#0F0F0F] p-1 rounded-lg border border-white/5 shrink-0 self-start md:self-auto">
            <button
              type="button"
              id="trade-btn-create-view"
              onClick={() => setActiveTab2('create')}
              className={`px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded transition cursor-pointer ${
                activeTab === 'create' ? 'bg-[#FF4E00] text-white' : 'text-white/40 hover:text-white'
              }`}
            >
              Compose Exchange
            </button>
            <button
              type="button"
              id="trade-btn-inbox-view"
              onClick={() => setActiveTab2('inbox')}
              className={`px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded transition cursor-pointer flex items-center space-x-1.5 ${
                activeTab === 'inbox' ? 'bg-[#FF4E00] text-white' : 'text-white/40 hover:text-white'
              }`}
            >
              <Inbox className="h-3 w-3" />
              <span>Pending Inbox</span>
              {pendingRequests.length > 0 && (
                <span className="bg-white text-black px-1.5 py-0.5 rounded-full text-[8px] font-bold">
                  {pendingRequests.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'inbox' ? (
        /* PENDING INBOX LIST */
        <div className="space-y-4">
          <div className="bg-[#151515] border border-white/10 rounded-xl p-6">
            <h3 className="text-xs font-bold uppercase tracking-widest font-mono text-white/50 mb-4 flex items-center space-x-2">
              <Inbox className="h-4.5 w-4.5 text-[#FF4E00]" />
              <span>Active Exchange Proposals Inbox</span>
            </h3>

            <div className="space-y-4">
              {pendingRequests.map(req => {
                const pA = players[req.fromPlayerId];
                const pB = players[req.toPlayerId];

                if (!pA || !pB) return null;

                // Validate if trade can legally be settled now
                const aHasCash = pA.cash >= req.cashFromA;
                const bHasCash = pB.cash >= req.cashFromB;
                const aHasCards = (pA.jailFreeCards || 0) >= req.jailCardsFromA;
                const bHasCards = (pB.jailFreeCards || 0) >= req.jailCardsFromB;
                
                // Validate properties
                const aHasProperties = req.propertiesFromA.every(id => properties[id]?.ownerId === req.fromPlayerId);
                const bHasProperties = req.propertiesFromB.every(id => properties[id]?.ownerId === req.toPlayerId);

                const isBlocked = !aHasCash || !bHasCash || !aHasCards || !bHasCards || !aHasProperties || !bHasProperties;

                return (
                  <div key={req.id} className="bg-[#0F0F0F] rounded-xl border border-white/5 p-5 space-y-4 relative overflow-hidden">
                    <div className="absolute top-0 left-0 bottom-0 w-1 bg-amber-500" />
                    
                    {/* Header */}
                    <div className="flex justify-between items-start flex-wrap gap-2">
                      <div>
                        <span className="text-[8px] bg-amber-500/20 text-amber-500 px-2 py-0.5 rounded font-mono font-bold tracking-widest uppercase">
                          Proposal #PENDING
                        </span>
                        <p className="text-xs text-white uppercase font-bold tracking-wider mt-1.5 font-mono">
                          {pA.token} {pA.name} proposed swap to {pB.token} {pB.name}
                        </p>
                      </div>
                      <span className="text-[9px] text-white/30 font-mono">
                        {new Date(req.timestamp).toLocaleTimeString()}
                      </span>
                    </div>

                    {/* Swap Diagram Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center bg-[#151515]/30 p-4 rounded-lg border border-white/5">
                      
                      {/* Side A offers */}
                      <div className="md:col-span-5 space-y-2">
                        <span className="text-[8px] uppercase tracking-widest font-mono text-emerald-400 font-bold block">
                          {pA.name} will Transfer:
                        </span>
                        
                        <div className="flex flex-wrap gap-1.5">
                          {req.cashFromA > 0 && (
                            <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-1 rounded font-bold">
                              £{req.cashFromA} Cash
                            </span>
                          )}
                          {req.jailCardsFromA > 0 && (
                            <span className="text-[10px] font-mono bg-[#FF4E00]/10 text-[#FF4E00] border border-[#FF4E00]/30 px-2 py-1 rounded font-bold flex items-center space-x-1">
                              <Ticket className="h-3 w-3" />
                              <span>{req.jailCardsFromA} Jail Card(s)</span>
                            </span>
                          )}
                          {req.propertiesFromA.map(id => {
                            const prop = properties[id];
                            return (
                              <span
                                key={id}
                                className="text-[10px] bg-[#0F0F0F] border border-white/10 px-2 py-1 rounded text-white font-mono font-semibold flex items-center space-x-1.5"
                              >
                                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: getColorGroupHEX(prop?.colorGroup || '') }} />
                                <span>{prop?.name || id}</span>
                              </span>
                            );
                          })}

                          {req.cashFromA === 0 && req.jailCardsFromA === 0 && req.propertiesFromA.length === 0 && (
                            <span className="text-[10px] text-white/30 italic font-mono">nothing</span>
                          )}
                        </div>
                      </div>

                      {/* Direction Icon */}
                      <div className="md:col-span-1 flex justify-center text-amber-500">
                        <ArrowRightLeft className="h-5 w-5 rotate-90 md:rotate-0" />
                      </div>

                      {/* Side B offers */}
                      <div className="md:col-span-5 space-y-2">
                        <span className="text-[8px] uppercase tracking-widest font-mono text-[#FF4E00] font-bold block">
                          In Dynamic Exchange For:
                        </span>
                        
                        <div className="flex flex-wrap gap-1.5">
                          {req.cashFromB > 0 && (
                            <span className="text-[10px] font-mono bg-[#FF4E00]/10 text-[#FF4E00] border border-[#FF4E00]/30 px-2 py-1 rounded font-bold">
                              £{req.cashFromB} Cash
                            </span>
                          )}
                          {req.jailCardsFromB > 0 && (
                            <span className="text-[10px] font-mono bg-[#FF4E00]/10 text-[#FF4E00] border border-[#FF4E00]/30 px-2 py-1 rounded font-bold flex items-center space-x-1">
                              <Ticket className="h-3 w-3" />
                              <span>{req.jailCardsFromB} Jail Card(s)</span>
                            </span>
                          )}
                          {req.propertiesFromB.map(id => {
                            const prop = properties[id];
                            return (
                              <span
                                key={id}
                                className="text-[10px] bg-[#0F0F0F] border border-white/10 px-2 py-1 rounded text-white font-mono font-semibold flex items-center space-x-1.5"
                              >
                                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: getColorGroupHEX(prop?.colorGroup || '') }} />
                                <span>{prop?.name || id}</span>
                              </span>
                            );
                          })}

                          {req.cashFromB === 0 && req.jailCardsFromB === 0 && req.propertiesFromB.length === 0 && (
                            <span className="text-[10px] text-white/30 italic font-mono">nothing</span>
                          )}
                        </div>
                      </div>

                    </div>

                    {/* Legality Validation & Actions */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                      <div>
                        {isBlocked ? (
                          <div className="text-[9px] uppercase font-mono tracking-widest font-black text-red-500 bg-red-950/20 px-2.5 py-1 rounded border border-red-9D/10 flex items-center space-x-1.5">
                            <ShieldAlert className="h-3.5 w-3.5" />
                            <span>Trade Blocked: One of the players lacks assets/balance to satisfy the swap!</span>
                          </div>
                        ) : (
                          <div className="text-[9px] uppercase font-mono tracking-widest font-bold text-emerald-400 bg-emerald-950/20 px-2.5 py-1 rounded border border-emerald-500/15">
                            ✓ Proposal meets local asset compliance
                          </div>
                        )}
                      </div>

                      <div className="flex space-x-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onDeclineTrade(req.id)}
                          className="px-4 py-2 bg-red-950/40 hover:bg-red-900 border border-red-800 text-red-400 font-bold text-[9px] font-mono tracking-widest uppercase rounded-lg transition-all cursor-pointer flex items-center space-x-1"
                        >
                          <ThumbsDown className="h-3 w-3" />
                          <span>Reject Offer</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBlocked}
                          onClick={() => onAcceptTrade(req.id)}
                          className={`px-5 py-2 font-bold text-[9px] font-mono tracking-widest uppercase rounded-lg transition-all flex items-center space-x-1 ${
                            isBlocked
                              ? 'bg-white/5 border border-white/5 text-white/20 cursor-not-allowed'
                              : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg cursor-pointer'
                          }`}
                        >
                          <ThumbsUp className="h-3 w-3" />
                          <span>Accept & Settle</span>
                        </button>
                      </div>
                    </div>

                  </div>
                );
              })}

              {pendingRequests.length === 0 && (
                <div className="py-12 text-center rounded-xl border border-white/5 border-dashed bg-[#0F0F0F]/35">
                  <Inbox className="h-8 w-8 text-white/20 mx-auto mb-2" />
                  <p className="text-xs uppercase text-white/40 tracking-widest font-mono">No pending exchange proposals found.</p>
                  <button
                    type="button"
                    onClick={() => setActiveTab2('create')}
                    className="text-[10px] text-[#FF4E00] uppercase font-bold tracking-widest font-mono underline mt-2 hover:text-white"
                  >
                    Draft a trade request
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* CREATE / PROPOSE WORKFLOW */
        <form onSubmit={handleTradeSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* PLAYER A: OFFER SIDE */}
          <div className="lg:col-span-5 bg-[#151515] border border-white/10 rounded-xl p-6 space-y-6 relative animate-fadeIn">
            <div className="absolute top-0 left-0 w-2 h-2 bg-emerald-500" />
            
            <div className="space-y-2">
              <span className="text-[9px] uppercase tracking-widest font-bold text-white/30 font-mono block">Initiator of exchange</span>
              <label id="lbl-trader-a" className="block text-xs font-bold text-white uppercase tracking-wider">Select Trader A</label>
              <select
                id="trader-a-picker"
                value={playerAId}
                onChange={(e) => {
                  setPlayerAId(e.target.value);
                  setPropertiesFromA([]);
                  setJailCardsFromA(0);
                  setErrorMsg(null);
                }}
                className="w-full bg-[#0F0F0F] border border-white/10 rounded-lg py-3 px-4 text-xs font-bold uppercase tracking-wider text-white focus:outline-none focus:border-[#FF4E00]"
              >
                {playerList.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.token} {p.name} (Balance: £{p.cash}, Cards: {p.jailFreeCards || 0})
                  </option>
                ))}
              </select>
            </div>

            <hr className="border-white/5 border-dashed" />

            {/* CASH OFFER */}
            <div className="space-y-2.5">
              <label className="text-[10px] font-bold text-white/50 tracking-widest uppercase font-mono flex items-center justify-between">
                <span>Cash offered by {players[playerAId]?.name || 'Trader A'}</span>
                <span className="text-[#FF4E00]">Max: £{players[playerAId]?.cash || 0}</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-white/40 text-xs">£</span>
                <input
                  id="trader-a-cash-offer"
                  type="number"
                  min="0"
                  max={players[playerAId]?.cash || 0}
                  value={cashFromA}
                  onChange={(e) => {
                    setCashFromA(Number(e.target.value));
                    setErrorMsg(null);
                  }}
                  className="w-full bg-[#0F0F0F] border border-white/10 rounded-lg pl-8 pr-4 py-2.5 text-xs font-mono font-bold text-white focus:outline-none focus:border-[#FF4E00]"
                  placeholder="0"
                />
              </div>
            </div>

            <hr className="border-white/5 border-dashed" />

            {/* GET OUT OF JAIL FREE CARDS OFFER */}
            <div className="space-y-2.5">
              <label className="text-[10px] font-bold text-white/50 tracking-widest uppercase font-mono flex items-center justify-between">
                <span>Jail Free Cards offered</span>
                <span className="text-emerald-400">Possessed: {players[playerAId]?.jailFreeCards || 0}</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-white/40 text-xs">🎟️</span>
                <input
                  id="trader-a-jail-offer"
                  type="number"
                  min="0"
                  max={players[playerAId]?.jailFreeCards || 0}
                  value={jailCardsFromA}
                  onChange={(e) => {
                    setJailCardsFromA(Math.max(0, Number(e.target.value)));
                    setErrorMsg(null);
                  }}
                  className="w-full bg-[#0F0F0F] border border-white/10 rounded-lg pl-8 pr-4 py-2.5 text-xs font-mono font-bold text-white focus:outline-none focus:border-emerald-500"
                  placeholder="0"
                />
              </div>
            </div>

            <hr className="border-white/5 border-dashed" />

            {/* PROPERTIES OFFER */}
            <div className="space-y-3">
              <label className="text-[10px] font-bold text-white/50 tracking-widest uppercase font-mono block">
                Properties to lease/trade ({pAProps.length} held)
              </label>
              
              <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                {pAProps.map(prop => {
                  const isChecked = propertiesFromA.includes(prop.id);
                  return (
                    <button
                      key={prop.id}
                      type="button"
                      onClick={() => handleToggleAProp(prop.id)}
                      className={`w-full flex items-center justify-between p-2.5 rounded border transition-all text-left ${
                        isChecked 
                          ? 'bg-emerald-500/10 border-emerald-500 text-white font-semibold' 
                          : 'bg-[#0F0F0F] border-white/5 hover:border-white/10 text-white/80'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5">
                        <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: getColorGroupHEX(prop.colorGroup) }} />
                        <div className="text-xs uppercase font-bold tracking-wider">
                          <span>{prop.name}</span>
                          {prop.isMortgaged && (
                            <span className="ml-2 text-[8px] bg-[#FF4E00]/20 text-[#FF4E00] px-1 py-0.5 rounded font-mono font-bold">MORTGAGED</span>
                          )}
                          {prop.housesCount > 0 && (
                            <span className="ml-2 text-[8px] bg-indigo-500/25 text-indigo-300 px-1 py-0.5 rounded font-mono font-bold">
                              {prop.housesCount === 5 ? 'HOTEL' : `${prop.housesCount}H`}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-[9px] text-white/40 font-mono">Value: £{prop.cost}</span>
                        {isChecked ? (
                          <div className="p-0.5 bg-emerald-500 rounded text-black shrink-0">
                            <Check className="h-3 w-3 inline" />
                          </div>
                        ) : (
                          <div className="w-4 h-4 border border-white/20 rounded shrink-0" />
                        )}
                      </div>
                    </button>
                  );
                })}

                {pAProps.length === 0 && (
                  <p className="text-[10px] text-white/35 italic py-4 text-center">This trader owns no physical game assets yet.</p>
                )}
              </div>
            </div>
          </div>

          {/* MIDDLE ACTIONS COLUMN */}
          <div className="lg:col-span-2 flex flex-col justify-center items-center py-4 space-y-4">
            <button
              id="btn-quick-swap-traders"
              type="button"
              onClick={handleQuickSwap}
              className="p-3 bg-[#151515] hover:bg-[#202020] border border-white/10 rounded-full text-[#FF4E00] hover:text-white transition shadow-lg shrink-0 cursor-pointer"
              title="Swap Trader Positions"
            >
              <ArrowRightLeft className="h-5 w-5" />
            </button>
            
            <div className="hidden lg:block h-32 border-l border-white/5 border-dashed" />
            <span className="text-[9px] uppercase tracking-widest font-mono text-white/30 hidden lg:block">Exchange core</span>
            <div className="hidden lg:block h-32 border-l border-white/5 border-dashed" />
          </div>

          {/* PLAYER B: DEMAND SIDE */}
          <div className="lg:col-span-5 bg-[#151515] border border-white/10 rounded-xl p-6 space-y-6 relative animate-fadeIn">
            <div className="absolute top-0 right-0 w-2 h-2 bg-[#FF4E00]" />
            
            <div className="space-y-2">
              <span className="text-[9px] uppercase tracking-widest font-bold text-white/30 font-mono block">Counterparty of exchange</span>
              <label id="lbl-trader-b" className="block text-xs font-bold text-white uppercase tracking-wider">Select Trader B</label>
              <select
                id="trader-b-picker"
                value={playerBId}
                onChange={(e) => {
                  setPlayerBId(e.target.value);
                  setPropertiesFromB([]);
                  setJailCardsFromB(0);
                  setErrorMsg(null);
                }}
                className="w-full bg-[#0F0F0F] border border-white/10 rounded-lg py-3 px-4 text-xs font-bold uppercase tracking-wider text-white focus:outline-none focus:border-[#FF4E00]"
              >
                {playerList.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.token} {p.name} (Balance: £{p.cash}, Cards: {p.jailFreeCards || 0})
                  </option>
                ))}
              </select>
            </div>

            <hr className="border-white/5 border-dashed" />

            {/* CASH DEMAND */}
            <div className="space-y-2.5">
              <label className="text-[10px] font-bold text-white/50 tracking-widest uppercase font-mono flex items-center justify-between">
                <span>Cash requested from {players[playerBId]?.name || 'Trader B'}</span>
                <span className="text-[#FF4E00]">Max: £{players[playerBId]?.cash || 0}</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-white/40 text-xs">£</span>
                <input
                  id="trader-b-cash-demand"
                  type="number"
                  min="0"
                  max={players[playerBId]?.cash || 0}
                  value={cashFromB}
                  onChange={(e) => {
                    setCashFromB(Number(e.target.value));
                    setErrorMsg(null);
                  }}
                  className="w-full bg-[#0F0F0F] border border-white/10 rounded-lg pl-8 pr-4 py-2.5 text-xs font-mono font-bold text-white focus:outline-none focus:border-[#FF4E00]"
                  placeholder="0"
                />
              </div>
            </div>

            <hr className="border-white/5 border-dashed" />

            {/* GET OUT OF JAIL FREE CARDS DEMAND */}
            <div className="space-y-2.5">
              <label className="text-[10px] font-bold text-white/50 tracking-widest uppercase font-mono flex items-center justify-between">
                <span>Jail Free Cards requested</span>
                <span className="text-[#FF4E00]">Possessed: {players[playerBId]?.jailFreeCards || 0}</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-white/40 text-xs">🎟️</span>
                <input
                  id="trader-b-jail-demand"
                  type="number"
                  min="0"
                  max={players[playerBId]?.jailFreeCards || 0}
                  value={jailCardsFromB}
                  onChange={(e) => {
                    setJailCardsFromB(Math.max(0, Number(e.target.value)));
                    setErrorMsg(null);
                  }}
                  className="w-full bg-[#0F0F0F] border border-white/10 rounded-lg pl-8 pr-4 py-2.5 text-xs font-mono font-bold text-white focus:outline-none focus:border-[#FF4E00]"
                  placeholder="0"
                />
              </div>
            </div>

            <hr className="border-white/5 border-dashed" />

            {/* PROPERTIES DEMAND */}
            <div className="space-y-3">
              <label className="text-[10px] font-bold text-white/50 tracking-widest uppercase font-mono block">
                Properties demanded ({pBProps.length} held)
              </label>
              
              <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                {pBProps.map(prop => {
                  const isChecked = propertiesFromB.includes(prop.id);
                  return (
                    <button
                      key={prop.id}
                      type="button"
                      onClick={() => handleToggleBProp(prop.id)}
                      className={`w-full flex items-center justify-between p-2.5 rounded border transition-all text-left ${
                        isChecked 
                          ? 'bg-[#FF4E00]/10 border-[#FF4E00] text-white font-semibold' 
                          : 'bg-[#0F0F0F] border-white/5 hover:border-white/10 text-white/80'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5">
                        <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: getColorGroupHEX(prop.colorGroup) }} />
                        <div className="text-xs uppercase font-bold tracking-wider">
                          <span>{prop.name}</span>
                          {prop.isMortgaged && (
                            <span className="ml-2 text-[8px] bg-[#FF4E00]/20 text-[#FF4E00] px-1 py-0.5 rounded font-mono font-bold">MORTGAGED</span>
                          )}
                          {prop.housesCount > 0 && (
                            <span className="ml-2 text-[8px] bg-indigo-500/25 text-indigo-300 px-1 py-0.5 rounded font-mono font-bold">
                              {prop.housesCount === 5 ? 'HOTEL' : `${prop.housesCount}H`}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-[9px] text-white/40 font-mono">Value: £{prop.cost}</span>
                        {isChecked ? (
                          <div className="p-0.5 bg-[#FF4E00] rounded text-white shrink-0">
                            <Check className="h-3 w-3 inline" />
                          </div>
                        ) : (
                          <div className="w-4 h-4 border border-white/20 rounded shrink-0" />
                        )}
                      </div>
                    </button>
                  );
                })}

                {pBProps.length === 0 && (
                  <p className="text-[10px] text-white/35 italic py-4 text-center">This trader owns no physical game assets yet.</p>
                )}
              </div>
            </div>
          </div>

          {/* RECAP AND ACTIONS FOOTER ROW */}
          <div className="lg:col-span-12 space-y-4">
            
            {/* Validation Warnings */}
            {errorMsg && (
              <div id="trading-error-panel" className="bg-[#FF4E00]/10 border border-[#FF4E00]/30 text-[#FF4E00] text-xs p-4 rounded-lg flex items-center space-x-3 uppercase tracking-wider font-mono">
                <ShieldAlert className="h-5 w-5 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Trade Package Overview card */}
            {(!errorMsg && (propertiesFromA.length > 0 || cashFromA > 0 || jailCardsFromA > 0 || propertiesFromB.length > 0 || cashFromB > 0 || jailCardsFromB > 0)) && (
              <div className="bg-[#0F0F0F] rounded-lg border border-white/5 p-4 space-y-2">
                <span className="text-[8px] uppercase tracking-widest font-mono text-white/40 block">Proposed Swap Ledger Detail:</span>
                <p className="text-xs leading-relaxed text-white/80 uppercase font-mono tracking-wider">
                  <span className="text-emerald-400 font-bold">{players[playerAId]?.name}</span> transfers{' '}
                  <strong>
                    {[
                      cashFromA > 0 ? `£${cashFromA}` : null,
                      jailCardsFromA > 0 ? `${jailCardsFromA} Get Out of Jail Free Card(s)` : null,
                      propertiesFromA.length > 0 ? `${propertiesFromA.map(id => properties[id]?.name || id).join(', ')}` : null
                    ].filter(Boolean).join(' & ') || 'nothing'}
                  </strong>{' '}
                  to <span className="text-[#FF4E00] font-bold">{players[playerBId]?.name}</span>.
                </p>
                <p className="text-xs leading-relaxed text-white/80 uppercase font-mono tracking-wider">
                  <span className="text-[#FF4E00] font-bold">{players[playerBId]?.name}</span> transfers{' '}
                  <strong>
                    {[
                      cashFromB > 0 ? `£${cashFromB}` : null,
                      jailCardsFromB > 0 ? `${jailCardsFromB} Get Out of Jail Free Card(s)` : null,
                      propertiesFromB.length > 0 ? `${propertiesFromB.map(id => properties[id]?.name || id).join(', ')}` : null
                    ].filter(Boolean).join(' & ') || 'nothing'}
                  </strong>{' '}
                  to <span className="text-emerald-400 font-bold">{players[playerAId]?.name}</span>.
                </p>
              </div>
            )}

            {/* Submit Trigger action */}
            <button
              id="btn-confirm-execute-trade"
              type="submit"
              className="w-full py-4 bg-[#FF4E00] hover:bg-[#FF5F15] text-white font-bold text-xs uppercase tracking-widest rounded-lg transition-all shadow-xl flex items-center justify-center space-x-2 cursor-pointer font-sans"
            >
              <ArrowRightLeft className="h-5 w-5" />
              <span>Generate & Dispatch Trade Request</span>
            </button>
          </div>

        </form>
      )}
    </div>
  );
}
