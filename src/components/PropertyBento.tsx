import React, { useState } from 'react';
import { Property, Player } from '../types';
import { Home, Landmark, ShieldAlert, BadgeInfo, Coins, ArrowRight, ArrowRightLeft, Sparkles, HelpCircle } from 'lucide-react';

interface PropertyBentoProps {
  properties: Record<string, Property>;
  players: Record<string, Player>;
  buyProperty: (playerId: string, propertyId: string) => void;
  auctionProperty: (playerId: string, propertyId: string, winningBid: number) => void;
  payRent: (fromPlayerId: string, propertyId: string) => void;
  buildHouse: (propertyId: string) => void;
  toggleMortgage: (propertyId: string) => void;
  executeTrade: (playerAId: string, playerBId: string, propertyId: string, price: number) => void;
  activePlayerId: string | null;
}

export default function PropertyBento({
  properties,
  players,
  buyProperty,
  auctionProperty,
  payRent,
  buildHouse,
  toggleMortgage,
  executeTrade,
  activePlayerId
}: PropertyBentoProps) {
  
  const [colorFilter, setColorFilter] = useState<string>('ALL');
  const [ownerFilter, setOwnerFilter] = useState<string>('ALL');
  const [selectedBidPropertyId, setSelectedBidPropertyId] = useState<string | null>(null);
  const [customBidPrice, setCustomBidPrice] = useState<number>(100);
  
  // Trade state
  const [tradePropertyId, setTradePropertyId] = useState<string | null>(null);
  const [tradeBuyerId, setTradeBuyerId] = useState<string>('');
  const [tradeOfferPrice, setTradeOfferPrice] = useState<number>(200);

  // Group HEX mapper
  const getColorHEX = (group: string) => {
    switch (group) {
      case 'Brown': return 'bg-[#795548] text-white';
      case 'LightBlue': return 'bg-[#87CEEB] text-slate-800';
      case 'Pink': return 'bg-[#FF69B4] text-white';
      case 'Orange': return 'bg-[#FF8C00] text-white';
      case 'Red': return 'bg-[#FF0000] text-white';
      case 'Yellow': return 'bg-[#FFD700] text-slate-900';
      case 'Green': return 'bg-[#008000] text-white';
      case 'DarkBlue': return 'bg-[#00008B] text-white';
      case 'Railroads': return 'bg-[#333333] text-white';
      case 'Utilities': return 'bg-[#7B2CBF] text-white';
      default: return 'bg-slate-400 text-white';
    }
  };

  const getBorderColor = (group: string) => {
    switch (group) {
      case 'Brown': return 'border-t-[#795548]';
      case 'LightBlue': return 'border-t-[#87CEEB]';
      case 'Pink': return 'border-t-[#FF69B4]';
      case 'Orange': return 'border-t-[#FF8C00]';
      case 'Red': return 'border-t-[#FF0000]';
      case 'Yellow': return 'border-t-[#FFD700]';
      case 'Green': return 'border-t-[#008000]';
      case 'DarkBlue': return 'border-t-[#00008B]';
      default: return 'border-t-slate-300';
    }
  };

  const filterProps = Object.values(properties).filter(p => {
    const matchColor = colorFilter === 'ALL' || p.colorGroup === colorFilter;
    const matchOwner = ownerFilter === 'ALL' || 
                       (ownerFilter === 'UNOWNED' && p.ownerId === null) ||
                       (ownerFilter === 'OWNED' && p.ownerId !== null) ||
                       (p.ownerId === ownerFilter);
    return matchColor && matchOwner;
  });

  const getOwnerName = (ownerId: string | null) => {
    if (!ownerId) return 'Unowned';
    return players[ownerId]?.name || 'Bank';
  };

  const hasHotel = (houses: number) => houses === 5;

  return (
    <div id="property-dashboard-bento" className="space-y-6">
      
      {/* CENTRAL FILTER BAR */}
      <div className="bg-[#151515] p-4 rounded-xl border border-white/10 flex flex-wrap gap-4 items-center justify-between shadow-lg relative">
        <div className="absolute top-0 right-0 w-3 h-3 bg-[#FF4E00]" />
        
        <div className="flex flex-wrap gap-3 items-center">
          <div>
            <label className="block text-[9px] uppercase font-bold text-white/40 tracking-wider mb-1.5ClassName">Color Block:</label>
            <select
              id="color-filter-select"
              value={colorFilter}
              onChange={(e) => setColorFilter(e.target.value)}
              className="bg-[#0F0F0F] border border-white/10 rounded-lg py-1.5 px-3.5 text-xs text-white font-bold uppercase tracking-wider focus:outline-none focus:border-[#FF4E00]"
            >
              <option value="ALL">All Streets & Stations</option>
              <option value="Brown">Brown (Old Kent / Whitechapel)</option>
              <option value="LightBlue">Light Blue</option>
              <option value="Pink">Pink</option>
              <option value="Orange">Orange</option>
              <option value="Red">Red</option>
              <option value="Yellow">Yellow</option>
              <option value="Green">Green</option>
              <option value="DarkBlue">Dark Blue (Mayfair / Park Lane)</option>
              <option value="Railroads">Railroads / Stations</option>
              <option value="Utilities">Utilities</option>
            </select>
          </div>

          <div>
            <label className="block text-[9px] uppercase font-bold text-white/40 tracking-wider mb-1.5ClassName">Ownership:</label>
            <select
              id="owner-filter-select"
              value={ownerFilter}
              onChange={(e) => setOwnerFilter(e.target.value)}
              className="bg-[#0F0F0F] border border-white/10 rounded-lg py-1.5 px-3.5 text-xs text-white font-bold uppercase tracking-wider focus:outline-none focus:border-[#FF4E00]"
            >
              <option value="ALL">All Owners</option>
              <option value="UNOWNED">Bank Registry (Available)</option>
              <option value="OWNED">Sold Out Details</option>
              {Object.values(players).map(p => (
                <option key={p.id} value={p.id}>{p.name}'s Portfolio</option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-[10px] text-white/40 uppercase tracking-widest font-mono">
          Showing {filterProps.length} of 28 standard London locations
        </div>
      </div>

      {/* PORTFOLIO GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filterProps.map(prop => {
          const isOwned = prop.ownerId !== null;
          const owner = isOwned ? players[prop.ownerId!] : null;
          const rentValue = prop.rentTiers[Math.min(prop.housesCount, prop.rentTiers.length - 1)];

          return (
            <div
              key={prop.id}
              id={`deed-card-${prop.id}`}
              className={`bg-[#151515] border-t-4 ${getBorderColor(prop.colorGroup)} rounded-xl border border-white/10 overflow-hidden shadow-lg hover:border-white/20 transition duration-200 flex flex-col justify-between relative`}
            >
              {/* Corner badge overlay if owned */}
              {isOwned && (
                <div className="absolute top-0 right-0 w-3 h-3" style={{ backgroundColor: owner?.color || '#FF4E00' }} />
              )}

              {/* Header section info */}
              <div className="p-5 border-b border-white/5 bg-[#0F0F0F]/30">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-white tracking-tight uppercase">{prop.name}</h4>
                    <span className="text-[9px] font-mono text-white/40 uppercase tracking-widest mt-1 inline-block">{prop.colorGroup}</span>
                  </div>
                  <span className="text-xs font-bold text-[#FF4E00] font-mono bg-[#0F0F0F] py-1 px-2.5 rounded border border-white/10">
                    {isOwned ? `Rent: £${rentValue}` : `£${prop.cost}`}
                  </span>
                </div>

                {/* Ownership info line */}
                <div className="flex items-center space-x-2 mt-4 text-xs">
                  {isOwned ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: owner?.color }} />
                      <span className="text-white/80 font-bold uppercase tracking-wider text-[10px]">Owned by {owner?.name}</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-1.5 text-white/45 italic font-serif">
                      <HelpCircle className="h-3.5 w-3.5 text-white/30" />
                      <span>Bank Vault Stock</span>
                    </div>
                  )}

                  {prop.isMortgaged && (
                    <span className="ml-auto bg-[#FF4E00]/10 text-[#FF4E00] border border-[#FF4E00]/30 px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-widest flex items-center space-x-1">
                      <ShieldAlert className="h-2.5 w-2.5" />
                      <span>Mortgaged</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Central construction stats */}
              {isOwned && prop.colorGroup !== 'Railroads' && prop.colorGroup !== 'Utilities' && (
                <div className="px-5 py-2.5 bg-[#0F0F0F]/50 border-b border-white/5 flex items-center justify-between text-[11px] text-white/60 font-mono">
                  <div className="flex items-center space-x-1.5">
                    <Home className="h-3.5 w-3.5 text-[#FF4E00]" />
                    <span>Houses: {hasHotel(prop.housesCount) ? '0' : prop.housesCount}</span>
                  </div>
                  {hasHotel(prop.housesCount) ? (
                    <span className="bg-[#FF4E00]/20 text-[#FF4E00] border border-[#FF4E00]/30 font-bold px-2 py-0.5 rounded text-[8px] uppercase tracking-widest">
                      🏨 Hotel Active
                    </span>
                  ) : (
                    <span className="bg-white/5 text-white/70 border border-white/10 px-2 rounded text-[9px] font-medium font-serif italic">
                      House Cost: £{prop.houseCost}
                    </span>
                  )}
                </div>
              )}

              {/* ACTION BUTTONS HOOK */}
              <div className="p-5 space-y-2.5 bg-[#151515]">
                {isOwned ? (
                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    {/* Build Option */}
                    {prop.housesCount < 5 && prop.colorGroup !== 'Railroads' && prop.colorGroup !== 'Utilities' && !prop.isMortgaged ? (
                      <button
                        id={`btn-build-${prop.id}`}
                        onClick={() => buildHouse(prop.id)}
                        className="py-2 px-3 border border-[#FF4E00]/50 hover:border-[#FF4E00] bg-[#FF4E00]/5 text-white font-bold rounded uppercase tracking-wider transition"
                      >
                        Build House
                      </button>
                    ) : (
                      <button
                        disabled
                        className="py-2 px-3 border border-white/5 bg-white/5 text-white/30 font-bold rounded uppercase tracking-wider text-center"
                      >
                        {prop.isMortgaged ? 'Locked' : 'Build Maxed'}
                      </button>
                    )}

                    {/* Lease Mortgage state toggle */}
                    <button
                      id={`btn-mortgage-${prop.id}`}
                      onClick={() => toggleMortgage(prop.id)}
                      className="py-2 px-3 border border-white/10 font-bold rounded uppercase tracking-wider text-white hover:bg-white/5 transition"
                    >
                      {prop.isMortgaged ? 'Unmortgage' : 'Mortgage'}
                    </button>

                    {/* Pay Rent directly */}
                    {activePlayerId && activePlayerId !== prop.ownerId && !prop.isMortgaged && (
                      <button
                        id={`btn-manual-rent-${prop.id}`}
                        onClick={() => payRent(activePlayerId, prop.id)}
                        className="col-span-2 py-2.5 px-3 bg-[#FF4E00] hover:bg-[#FF5F15] text-white font-black rounded tracking-widest text-center uppercase shadow-lg transition"
                      >
                        Enforce Rent (£{rentValue})
                      </button>
                    )}

                    {/* Open inter-player trade builder */}
                    <button
                      id={`btn-open-trade-${prop.id}`}
                      onClick={() => {
                        setTradePropertyId(prop.id);
                        // Default select a random buyer other than owner
                        const otherPlayer = Object.values(players).find(p => p.id !== prop.ownerId);
                        if (otherPlayer) setTradeBuyerId(otherPlayer.id);
                      }}
                      className="col-span-2 py-2 px-3 border border-dashed border-white/15 hover:border-[#FF4E00] rounded text-white/50 hover:text-[#FF4E00] font-bold uppercase tracking-wider flex items-center justify-center space-x-1.5 transition"
                    >
                      <ArrowRightLeft className="h-3.5 w-3.5" />
                      <span>Initiate Transfer Trade</span>
                    </button>
                  </div>
                ) : (
                  <div>
                    {activePlayerId ? (
                      <div className="space-y-2 text-[10px]">
                        {/* Direct buy Option */}
                        <button
                          id={`btn-direct-buy-${prop.id}`}
                          onClick={() => buyProperty(activePlayerId, prop.id)}
                          className="w-full py-2.5 px-4 bg-[#FF4E00] hover:bg-[#FF5F15] text-white font-bold rounded uppercase tracking-widest transition"
                        >
                          Bank Sale for £{prop.cost}
                        </button>

                        {/* Open customized Auction block */}
                        {selectedBidPropertyId === prop.id ? (
                          <div className="bg-[#0F0F0F] p-3 rounded-xl border border-white/10 flex items-center justify-between gap-2 mt-2">
                            <input
                              id={`input-auction-bid-${prop.id}`}
                              type="number"
                              value={customBidPrice}
                              onChange={(e) => setCustomBidPrice(Number(e.target.value))}
                              className="w-20 bg-[#151515] border border-white/15 text-xs text-white px-2 py-1.5 rounded font-mono font-bold"
                            />
                            <button
                              id={`btn-submit-auction-${prop.id}`}
                              onClick={() => {
                                auctionProperty(activePlayerId, prop.id, customBidPrice);
                                setSelectedBidPropertyId(null);
                              }}
                              className="bg-[#FF4E00] text-white font-bold px-3 py-1.5 rounded hover:bg-[#FF5F15] uppercase tracking-wider"
                            >
                              Settle
                            </button>
                            <button
                              id={`btn-cancel-auction-${prop.id}`}
                              onClick={() => setSelectedBidPropertyId(null)}
                              className="text-xs text-white/40 hover:text-white"
                            >
                              X
                            </button>
                          </div>
                        ) : (
                          <button
                            id={`btn-open-auction-${prop.id}`}
                            onClick={() => {
                              setSelectedBidPropertyId(prop.id);
                              setCustomBidPrice(Math.round(prop.cost * 0.75));
                            }}
                            className="w-full py-2 px-4 border border-dashed border-white/15 hover:border-[#FF4E00] text-white/70 hover:text-[#FF4E00] font-bold rounded uppercase tracking-wider text-center transition"
                          >
                            Open Banker Auction
                          </button>
                        )}
                      </div>
                    ) : (
                      <p className="text-center text-white/40 text-[9px] uppercase tracking-widest py-2">
                        Select Player registry at left to unlock purchases
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* DYNAMIC TRADE BUILDER POPUP MODAL */}
      {tradePropertyId && (
        <div id="trade-modal-window" className="fixed inset-0 bg-[#0F0F0F]/85 py-10 px-4 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-[#151515] rounded-xl overflow-hidden max-w-sm w-full border border-white/15 shadow-2xl relative">
            <div className="absolute top-0 right-0 w-4 h-4 bg-[#FF4E00]" />
            
            <div className="bg-[#0F0F0F] px-6 py-4 border-b border-white/10 text-white flex items-center space-x-3">
              <ArrowRightLeft className="h-5 w-5 text-[#FF4E00]" />
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider">Consubstantiate Property Trade</h3>
                <p className="text-[10px] text-white/50 uppercase tracking-widest mt-0.5">{properties[tradePropertyId].name}</p>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-[9px] uppercase font-bold text-white/40 tracking-wider mb-2">Transfer Destination Buyer:</label>
                <select
                  id="trade-buyer-selector"
                  value={tradeBuyerId}
                  onChange={(e) => setTradeBuyerId(e.target.value)}
                  className="w-full bg-[#0F0F0F] border border-white/10 rounded-xl py-3 px-4 text-xs text-white font-semibold focus:outline-none focus:border-[#FF4E00]"
                >
                  <option value="">Select Buyer (to subtract money)</option>
                  {Object.values(players)
                    .filter(p => p.id !== properties[tradePropertyId].ownerId)
                    .map(p => (
                      <option key={p.id} value={p.id}>{p.name} (Balance: £{p.cash})</option>
                    ))
                  }
                </select>
              </div>

              <div>
                <label className="block text-[9px] uppercase font-bold text-white/40 tracking-wider mb-2">Exchange Settlement Price (£):</label>
                <div className="relative">
                  <span className="absolute left-4 top-3.5 font-bold text-white/30">£</span>
                  <input
                    id="trade-offer-input"
                    type="number"
                    value={tradeOfferPrice}
                    onChange={(e) => setTradeOfferPrice(Number(e.target.value))}
                    className="w-full bg-[#0F0F0F] border border-white/10 rounded-xl py-3 pl-8 pr-4 text-xs text-white focus:outline-none focus:border-[#FF4E00] font-mono font-bold"
                  />
                </div>
              </div>

              <div className="bg-[#0F0F0F] text-white/60 p-3 rounded-lg text-[10px] leading-relaxed border border-white/5 font-mono">
                Executing trade will automatically subtract <strong className="text-[#FF4E00]">£{tradeOfferPrice}</strong> from the Buyer and add it to the Seller, transferring physical ownership deeds.
              </div>

              <div className="flex space-x-3 pt-2">
                <button
                  id="trade-submit-button"
                  onClick={() => {
                    if (tradeBuyerId) {
                      executeTrade(tradeBuyerId, properties[tradePropertyId].ownerId!, tradePropertyId, tradeOfferPrice);
                      setTradePropertyId(null);
                    }
                  }}
                  className="flex-1 py-3 px-4 bg-[#FF4E00] hover:bg-[#FF5F15] text-white font-bold rounded uppercase tracking-wider text-xs transition"
                >
                  Conclude Deal
                </button>
                <button
                  id="trade-cancel-button"
                  onClick={() => setTradePropertyId(null)}
                  className="flex-1 py-3 px-4 bg-white/5 hover:bg-white/10 text-white font-bold rounded uppercase tracking-wider text-xs transition border border-white/10"
                >
                  Cancel File
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
