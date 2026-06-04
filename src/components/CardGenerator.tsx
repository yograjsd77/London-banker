import React, { useState } from 'react';
import { propertyLookupData } from '../data/properties';
import { cardLookupData } from '../data/cards';
import { Printer, Plus, Trash2, Check } from 'lucide-react';

export default function CardGenerator() {
  const [activeTab, setActiveTab] = useState<'props' | 'cards'>('props');
  const [selectedPropId, setSelectedPropId] = useState<string>('PROP_MAYFAIR');
  const [selectedCardId, setSelectedCardId] = useState<string>('CARD_CHANCE_GO');
  
  // Print sheet list
  const [printSheet, setPrintSheet] = useState<Array<{ id: string, name: string, type: 'property' | 'card', color?: string }>>([
    { id: 'PROP_MAYFAIR', name: 'Mayfair', type: 'property', color: '#00008B' },
    { id: 'PROP_OLD_KENT_ROAD', name: 'Old Kent Road', type: 'property', color: '#795548' },
    { id: 'CARD_CHANCE_GO', name: 'Chance: Go', type: 'card' }
  ]);

  const activeProp = propertyLookupData[selectedPropId];
  const activeCard = cardLookupData[selectedCardId];

  const addToPrintSheet = (id: string, name: string, type: 'property' | 'card', color?: string) => {
    if (!printSheet.some(item => item.id === id)) {
      setPrintSheet([...printSheet, { id, name, type, color }]);
    }
  };

  const removeFromPrintSheet = (id: string) => {
    setPrintSheet(printSheet.filter(item => item.id !== id));
  };

  const printDocument = () => {
    window.print();
  };

  // Helper colors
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

  return (
    <div id="card-generator-root" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      
      {/* LEFT COLUMN: SELECTION & CARD PREVIEW */}
      <div className="lg:col-span-7 space-y-6">
        <div className="bg-[#151515] rounded-xl border border-white/10 p-6 shadow-lg relative">
          <div className="absolute top-0 right-0 w-3 h-3 bg-[#FF4E00]" />
          
          <h2 className="text-sm font-bold text-white tracking-widest uppercase mb-2 animate-pulse-subtle">QR Code & Sticker Generator</h2>
          <p className="text-xs text-white/50 mb-6 leading-relaxed uppercase tracking-wider font-mono">
            Generate and print physical QR stamps to place on your physical game items. Scan them below to auto-calculate finances.
          </p>

          <div className="flex space-x-2 bg-[#0F0F0F] p-1.5 rounded-lg border border-white/10 mb-6 font-sans">
            <button
              id="gen-tab-props"
              onClick={() => setActiveTab('props')}
              className={`flex-1 py-2 text-xs font-bold uppercase rounded-md transition cursor-pointer ${
                activeTab === 'props' ? 'bg-[#FF4E00] text-white shadow' : 'text-white/40 hover:text-white'
              }`}
            >
              Properties & Stations
            </button>
            <button
              id="gen-tab-cards"
              onClick={() => setActiveTab('cards')}
              className={`flex-1 py-2 text-xs font-bold uppercase rounded-md transition cursor-pointer ${
                activeTab === 'cards' ? 'bg-[#FF4E00] text-white shadow' : 'text-white/40 hover:text-white'
              }`}
            >
              Chance & Chest Cards
            </button>
          </div>

          {activeTab === 'props' ? (
            <div className="space-y-4">
              <label id="select-prop-label" className="block text-[9px] font-bold text-white/40 uppercase tracking-widest font-mono">
                Select London Game Location
              </label>
              <select
                id="prop-picker"
                value={selectedPropId}
                onChange={(e) => setSelectedPropId(e.target.value)}
                className="w-full bg-[#0F0F0F] border border-white/10 rounded-xl py-3 px-4 text-xs text-white font-bold uppercase tracking-wider focus:outline-none focus:border-[#FF4E00] transition cursor-pointer"
              >
                {Object.values(propertyLookupData).map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} (£{p.cost} - {p.colorGroup})
                  </option>
                ))}
              </select>

              <button
                id="add-prop-print"
                onClick={() => addToPrintSheet(activeProp.id, activeProp.name, 'property', getColorGroupHEX(activeProp.colorGroup))}
                className="w-full mt-2 bg-[#FF4E00] hover:bg-[#FF5F15] text-white font-bold py-3.5 px-4 rounded-lg text-xs uppercase tracking-widest flex items-center justify-center space-x-2 transition cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Add this Location to Print Bag ({printSheet.length} items loaded)</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <label id="select-card-label" className="block text-[9px] font-bold text-white/40 uppercase tracking-widest font-mono">
                Select Card Event
              </label>
              <select
                id="card-picker"
                value={selectedCardId}
                onChange={(e) => setSelectedCardId(e.target.value)}
                className="w-full bg-[#0F0F0F] border border-white/10 rounded-xl py-3 px-4 text-xs text-white font-bold uppercase tracking-wider focus:outline-none focus:border-[#FF4E00] transition cursor-pointer"
              >
                {Object.values(cardLookupData).map(c => (
                  <option key={c.id} value={c.id}>
                    [{c.type}] {c.description.substring(0, 50)}...
                  </option>
                ))}
              </select>

              <button
                id="add-card-print"
                onClick={() => addToPrintSheet(activeCard.id, activeCard.description.substring(0, 30), 'card')}
                className="w-full mt-2 bg-[#FF4E00] hover:bg-[#FF5F15] text-white font-bold py-3.5 px-4 rounded-lg text-xs uppercase tracking-widest flex items-center justify-center space-x-2 transition cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Add this Card sticker to Print Bag</span>
              </button>
            </div>
          )}
        </div>

        {/* PHYSICAL CARD REPLICA GRAPHIC */}
        {activeTab === 'props' && activeProp && (
          <div id="property-mock-card" className="max-w-sm mx-auto bg-[#151515] border-2 border-[#FF4E00] p-6 rounded-xl shadow-2xl font-mono text-xs text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-4 h-4 bg-[#FF4E00]" />
            
            {/* Color Strip Header */}
            <div
              className="text-center py-4 rounded text-white font-sans text-base font-black tracking-widest border border-white/10 uppercase mb-4 shadow"
              style={{ backgroundColor: getColorGroupHEX(activeProp.colorGroup) }}
            >
              {activeProp.name}
            </div>

            <div className="text-center font-bold font-sans uppercase tracking-widest text-[#FF4E00] mb-1">
              Title Deed State Companion
            </div>
            <div className="text-center text-white/50 font-serif font-serif-italic text-sm mb-4">
              Value: £{activeProp.cost}
            </div>

            <hr className="border-white/10 border-dashed mb-4" />

            {/* QR Stamp Container */}
            <div className="flex justify-center p-3 mb-4 bg-[#0F0F0F] border border-white/5 rounded-lg">
              <div className="bg-white p-2.5 border border-white/10 rounded">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(activeProp.id)}`}
                  alt={activeProp.id}
                  className="w-28 h-28"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

            <div className="space-y-1.5 bg-[#0F0F0F] p-3.5 rounded-lg border border-white/5 text-[10px] uppercase tracking-wider">
              <div className="flex justify-between font-bold text-white font-sans">
                <span>Base Rent:</span>
                <span className="text-[#FF4E00]">£{activeProp.rentTiers[0]}</span>
              </div>
              {activeProp.colorGroup !== 'Railroads' && activeProp.colorGroup !== 'Utilities' && (
                <>
                  <div className="flex justify-between text-white/70">
                    <span>Rent with 1 House:</span>
                    <span>£{activeProp.rentTiers[1]}</span>
                  </div>
                  <div className="flex justify-between text-white/70">
                    <span>Rent with 2 Houses:</span>
                    <span>£{activeProp.rentTiers[2]}</span>
                  </div>
                  <div className="flex justify-between text-white/70">
                    <span>Rent with 3 Houses:</span>
                    <span>£{activeProp.rentTiers[3]}</span>
                  </div>
                  <div className="flex justify-between font-bold text-[#FF4E00] border-t border-white/5 pt-1.5 mt-1 font-sans">
                    <span>Rent with HOTEL:</span>
                    <span>£{activeProp.rentTiers[5]}</span>
                  </div>
                </>
              )}
              {activeProp.colorGroup === 'Railroads' && (
                <>
                  <div className="flex justify-between text-white/70">
                    <span>Rent with 2 Stations:</span>
                    <span>£{activeProp.rentTiers[1]}</span>
                  </div>
                  <div className="flex justify-between text-white/70">
                    <span>Rent with 3 Stations:</span>
                    <span>£{activeProp.rentTiers[2]}</span>
                  </div>
                  <div className="flex justify-between font-bold text-[#FF4E00] border-t border-white/5 pt-1.5 mt-1 font-sans">
                    <span>Rent with 4 Stations:</span>
                    <span>£{activeProp.rentTiers[3]}</span>
                  </div>
                </>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 text-[9px] text-white/40 text-center uppercase tracking-widest font-mono">
              Sticker ID Code: {activeProp.id}
            </div>
          </div>
        )}

        {/* PHYSICAL CARD REPLICA: EVENT CARD */}
        {activeTab === 'cards' && activeCard && (
          <div id="deck-mock-card" className="max-w-sm mx-auto bg-[#151515] border-2 border-[#FF4E00] p-6 rounded-xl shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-4 h-4 bg-[#FF4E00]" />
            
            {/* Stamp logo on corner */}
            <div className="text-center font-sans text-[#FF4E00] font-extrabold tracking-widest uppercase mb-1.5 flex items-center justify-center">
              <span>{activeCard.type === 'CHANCE' ? "❓ CHANCE DECK ❓" : "📦 COMMUNITY CHEST 📦"}</span>
            </div>
            <div className="text-center text-[9px] text-white/40 mb-6 uppercase tracking-widest font-mono">
              London Edition Companion
            </div>

            <p className="text-xs text-white/85 italic font-serif leading-relaxed text-center mb-6 px-4">
              "{activeCard.description}"
            </p>

            <div className="flex justify-center p-3 mb-6 bg-[#0F0F0F] border border-white/5 rounded-lg">
              <div className="bg-white p-2.5 border border-white/10 rounded">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(activeCard.id)}`}
                  alt={activeCard.id}
                  className="w-24 h-24"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

            <div className="text-center text-[10px] text-white/50 uppercase tracking-widest font-mono">
              Value Factor: {activeCard.actionType === 'JAIL_FREE' ? 'Jail Escape Ticket' : activeCard.amount === 0 ? 'Positional Action' : `£${activeCard.amount}`}
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 text-[8px] text-white/40 text-center font-mono">
              SCANNER CODE: {activeCard.id}
            </div>
          </div>
        )}
      </div>

      {/* RIGHT COLUMN: PRINT BAG & INSTRUCTION SHEET */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-[#151515] rounded-xl border border-white/10 p-6 shadow-lg relative">
          <div className="absolute top-0 right-0 w-3 h-3 bg-[#FF4E00]" />
          
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-white">Print Bag ({printSheet.length} Loaded)</h3>
            <span className="text-[9px] text-[#FF4E00] bg-[#FF4E00]/10 border border-[#FF4E00]/25 font-bold uppercase tracking-widest px-2.5 py-1 rounded">Stickers Ready</span>
          </div>

          <p className="text-xs text-white/50 mb-4 leading-relaxed uppercase tracking-wider font-mono">
            These stickers are loaded for a quick printer layout checkout. When you print, the pages will automatically format to stick directly on cards.
          </p>

          <div className="space-y-2 mb-6 max-h-60 overflow-y-auto pr-1">
            {printSheet.map(item => (
              <div key={item.id} className="flex items-center justify-between p-2.5 bg-[#0F0F0F] border border-white/10 rounded-lg hover:border-[#FF4E00]/40 transition">
                <div className="flex items-center space-x-3">
                  {item.type === 'property' ? (
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  ) : (
                    <div className="w-3 h-3 rounded-full bg-[#FF4E00]" />
                  )}
                  <div>
                    <p className="text-xs font-bold text-white uppercase">{item.name}</p>
                    <p className="text-[10px] text-white/40 font-mono">{item.id}</p>
                  </div>
                </div>
                <button
                  id={`remove-print-${item.id}`}
                  onClick={() => removeFromPrintSheet(item.id)}
                  className="text-white/40 hover:text-[#FF4E00] p-1 transition cursor-pointer font-sans"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}

            {printSheet.length === 0 && (
              <div className="text-center py-8 text-xs text-white/35 font-serif italic">
                Choose cards from the left selection to stack a printable grid of micro QR codes!
              </div>
            )}
          </div>

          <button
            id="print-sheet-trigger"
            onClick={printDocument}
            disabled={printSheet.length === 0}
            className="w-full bg-[#FF4E00] hover:bg-[#FF5F15] disabled:bg-white/5 disabled:text-white/20 text-white font-bold py-3.5 px-4 rounded-lg text-xs uppercase tracking-widest flex items-center justify-center space-x-2 transition cursor-pointer font-sans"
          >
            <Printer className="h-4 w-4" />
            <span>Generate & Print Printable Sheet</span>
          </button>
        </div>

        {/* PRINT LAYOUT HELPER */}
        <div className="bg-[#0F0F0F] rounded-xl border border-white/10 p-6">
          <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-3 flex items-center space-x-2">
            <Check className="h-4 w-4 text-[#FF4E00]" />
            <span>Printed Sticker Directions</span>
          </h4>
          <ol className="list-decimal text-xs text-white/50 space-y-2.5 pl-4 leading-relaxed font-mono uppercase tracking-wider">
            <li>Press the <strong>Generate & Print Printable Sheet</strong> trigger button.</li>
            <li>In the print browser setup window, configure page scaling to fit standard sticker templates.</li>
            <li>Cut out individual squares and fix them onto properties or cards.</li>
            <li>Scan stickers using standard <strong>Web Camera</strong> modes or <strong>Digital companion emulator keys!</strong></li>
          </ol>
        </div>
      </div>

      {/* SPECIAL PRINT HIDDEN CONTAINER: Isolated using CSS standard media prints */}
      <div className="hidden print:block fixed inset-0 bg-white z-[9999] p-10 font-sans text-slate-900">
        <div className="text-center mb-10 border-b pb-4">
          <h1 className="text-3xl font-extrabold uppercase tracking-widest text-[#B71C1C]">🏦 BANK OF LONDON</h1>
          <p className="text-sm text-slate-600">Monopoly QR Code Sheet - Paste these onto your physical properties and play cards</p>
        </div>
        
        <div className="grid grid-cols-4 gap-6">
          {printSheet.map(item => (
            <div key={item.id} className="border-2 border-slate-400 p-4 rounded-lg flex flex-col items-center justify-between text-center bg-white">
              <div className="w-full text-center py-1 rounded text-white text-[10px] uppercase font-bold tracking-tight mb-2" style={{ backgroundColor: item.color || '#F0AD4E' }}>
                {item.name}
              </div>
              
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(item.id)}`}
                alt={item.id}
                className="w-32 h-32 my-2 border p-1"
                referrerPolicy="no-referrer"
              />
              
              <div className="text-[10px] font-mono font-medium text-slate-500 break-all w-full mt-2">
                ID: {item.id}
              </div>
            </div>
          ))}
        </div>
      </div>
      
    </div>
  );
}
