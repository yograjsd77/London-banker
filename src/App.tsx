import React, { useState, useEffect } from 'react';
import { Player, Property, Card, TransactionLog, TradeRequest } from './types';
import { propertyLookupData } from './data/properties';
import { cardLookupData } from './data/cards';
import ScannerOverlay from './components/ScannerOverlay';
import HistoryLedger from './components/HistoryLedger';
import PropertyBento from './components/PropertyBento';
import CardGenerator from './components/CardGenerator';
import PropertyTrading from './components/PropertyTrading';
import { playSuccessBeep, playFailBeep, playCoinsSound } from './utils/audio';
import {
  Coins, 
  HelpCircle, 
  Landmark, 
  Layers, 
  UserPlus, 
  CheckCircle, 
  Zap, 
  RotateCcw, 
  ArrowRightLeft, 
  FileText, 
  Printer, 
  UserCheck, 
  QrCode, 
  UserX,
  Volume2,
  Calendar,
  AlertCircle,
  Trash2,
  Plus,
  Play,
  Trophy,
  CreditCard
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // PWA & IFrame helper states
  const [isIframe, setIsIframe] = useState<boolean>(false);
  const [showInstallTip, setShowInstallTip] = useState<boolean>(true);

  useEffect(() => {
    try {
      setIsIframe(window.self !== window.top);
    } catch (e) {
      setIsIframe(true);
    }
  }, []);

  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'cockpit' | 'properties' | 'trading' | 'ledger' | 'generator'>('cockpit');

  // Core database replicas in mutable local state
  const [players, setPlayers] = useState<Record<string, Player>>({});
  const [gameSetupFinished, setGameSetupFinished] = useState<boolean>(false);
  const [startingCashSetting, setStartingCashSetting] = useState<number>(1500);

  const [properties, setProperties] = useState<Record<string, Property>>(propertyLookupData);
  const [activePlayerId, setActivePlayerId] = useState<string | null>(null);
  const [history, setHistory] = useState<TransactionLog[]>([]);

  // Dice state
  const [diceRoll, setDiceRoll] = useState<[number, number]>([3, 4]);
  const [rolling, setRolling] = useState(false);
  const [diceHistory, setDiceHistory] = useState<string[]>(['3 + 4 = 7']);

  // Admin adjustments
  const [newPlayerName, setNewPlayerName] = useState('');
  const [newPlayerToken, setNewPlayerToken] = useState('🏎️');
  const [newPlayerColor, setNewPlayerColor] = useState('#7B2CBF');
  
  // Custom transaction state
  const [customCashAmount, setCustomCashAmount] = useState<number>(200);

  // Active Scanned Key workflow
  const [activeScannedKey, setActiveScannedKey] = useState<string | null>(null);
  const [auctionBidPrice, setAuctionBidPrice] = useState<number>(100);
  const [scannedFeedbackMessage, setScannedFeedbackMessage] = useState<string | null>(null);

  // Draw Card visual state
  const [randomDrawnCard, setRandomDrawnCard] = useState<Card | null>(null);

  // Trade propositions database
  const [tradeRequests, setTradeRequests] = useState<TradeRequest[]>([]);

  // End Game state
  const [isGameFinished, setIsGameFinished] = useState<boolean>(false);

  // Success Pop-ups logger
  const [globalBannerMessage, setGlobalBannerMessage] = useState<string | null>(null);

  const showBanner = (msg: string) => {
    setGlobalBannerMessage(msg);
    setTimeout(() => {
      setGlobalBannerMessage(null);
    }, 4000);
  };

  // Sound triggers
  const triggerBeep = (type: 'success' | 'fail' | 'coins') => {
    if (type === 'success') playSuccessBeep();
    if (type === 'fail') playFailBeep();
    if (type === 'coins') playCoinsSound();
  };

  // Helper log event generator
  const logEvent = (type: any, desc: string, amount: number, from: string | null = null, to: string | null = null) => {
    const newLog: TransactionLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      timestamp: Date.now(),
      type,
      description: desc,
      amount,
      fromPlayerId: from,
      toPlayerId: to
    };
    setHistory(prev => [newLog, ...prev]);
  };

  // Add customized players
  const handleAddNewPlayer = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newPlayerName.trim()) return;
    const nextId = String(Object.keys(players).length + 1);
    const newPlayer: Player = {
      id: nextId,
      name: newPlayerName.trim(),
      token: newPlayerToken,
      cash: startingCashSetting,
      nfcUid: null,
      ownedPropertyIds: [],
      jailFreeCards: 0,
      color: newPlayerColor
    };
    setPlayers(prev => ({ ...prev, [nextId]: newPlayer }));
    setNewPlayerName('');
    showBanner(`Successfully enrolled player ${newPlayerName.trim()}!`);
    triggerBeep('success');
  };

  const handleRemoveSetupPlayer = (id: string) => {
    setPlayers(prev => {
      const clone = { ...prev };
      delete clone[id];
      // Reindex remaining so we don't have broken indices
      const reindexed: Record<string, Player> = {};
      const actualList = Object.values(clone) as Player[];
      actualList.forEach((p, idx) => {
        const newId = String(idx + 1);
        reindexed[newId] = { ...p, id: newId };
      });
      return reindexed;
    });
    triggerBeep('fail');
  };

  const handleLaunchGame = () => {
    const playerList = Object.values(players) as Player[];
    if (playerList.length < 2) {
      showBanner("Setup Error: Require at least 2 players!");
      triggerBeep('fail');
      return;
    }
    
    // Set first player active
    const firstPlayerId = playerList[0].id;
    setActivePlayerId(firstPlayerId);

    // Make sure each player has the exact startingCashSetting
    const updatedPlayers = { ...players };
    Object.keys(updatedPlayers).forEach(id => {
      updatedPlayers[id].cash = startingCashSetting;
    });
    setPlayers(updatedPlayers);

    // Log the starting event
    const namesList = playerList.map(p => `${p.token} ${p.name}`).join(', ');
    const initLog: TransactionLog = {
      id: `init_${Date.now()}`,
      timestamp: Date.now(),
      type: 'GAME_INIT',
      description: `🏦 BANK OF LONDON ESTABLISHED: Dynamic setup completed! Registered candidates: [ ${namesList} ]. Settled with initial capital of £${startingCashSetting} each.`,
      amount: 0,
      fromPlayerId: null,
      toPlayerId: null
    };

    setHistory([initLog]);
    setGameSetupFinished(true);
    showBanner("London Monopoly companions activated!");
    triggerBeep('success');
  };

  // BANK FUNCTIONS
  // Direct Buy Property
  const buyProperty = (playerId: string, propertyId: string) => {
    const buyer = players[playerId];
    const prop = properties[propertyId];

    if (!buyer || !prop) return;
    if (prop.ownerId !== null) {
      triggerBeep('fail');
      showBanner("Property represents a locked title.");
      return;
    }
    if (buyer.cash < prop.cost) {
      triggerBeep('fail');
      showBanner(`Bankruptcy Shield: ${buyer.name} lacks £${prop.cost}.`);
      return;
    }

    // Process Purchase
    setPlayers(prev => {
      const clone = { ...prev };
      clone[playerId].cash -= prop.cost;
      clone[playerId].ownedPropertyIds.push(propertyId);
      return clone;
    });

    setProperties(prev => {
      const clone = { ...prev };
      clone[propertyId].ownerId = playerId;
      return clone;
    });

    logEvent(
      'PROPERTY_PURCHASE',
      `🏡 ${buyer.token} ${buyer.name} purchased title deeds of ${prop.name} from Bank of London.`,
      prop.cost,
      playerId,
      null
    );
    showBanner(`${buyer.name} acquired ${prop.name}!`);
    setActiveScannedKey(null);
    triggerBeep('coins');
  };

  // Direct Auction Property Settle
  const auctionProperty = (playerId: string, propertyId: string, winningBid: number) => {
    const buyer = players[playerId];
    const prop = properties[propertyId];

    if (!buyer || !prop || prop.ownerId !== null) return;
    if (buyer.cash < winningBid) {
      triggerBeep('fail');
      showBanner(`Insufficient assets for bid payout of £${winningBid}`);
      return;
    }

    setPlayers(prev => {
      const clone = { ...prev };
      clone[playerId].cash -= winningBid;
      clone[playerId].ownedPropertyIds.push(propertyId);
      return clone;
    });

    setProperties(prev => {
      const clone = { ...prev };
      clone[propertyId].ownerId = playerId;
      return clone;
    });

    logEvent(
      'AUCTION',
      `🔨 ${buyer.token} ${buyer.name} won physical banker auction for ${prop.name} at a final bid of £${winningBid}.`,
      winningBid,
      playerId,
      null
    );
    showBanner(`${buyer.name} won auction for ${prop.name}!`);
    setActiveScannedKey(null);
    triggerBeep('coins');
  };

  // Direct Pay Rent
  const payRent = (fromPlayerId: string, propertyId: string) => {
    const prop = properties[propertyId];
    if (!prop || !prop.ownerId || prop.ownerId === fromPlayerId || prop.isMortgaged) return;

    const baseRent = prop.rentTiers[Math.min(prop.housesCount, prop.rentTiers.length - 1)];
    const renter = players[fromPlayerId];
    const owner = players[prop.ownerId];

    if (!renter || !owner) return;

    setPlayers(prev => {
      const clone = { ...prev };
      clone[fromPlayerId].cash -= baseRent;
      clone[prop.ownerId!].cash += baseRent;
      return clone;
    });

    logEvent(
      'RENT_PAYMENT',
      `💷 ${renter.token} ${renter.name} landed on ${prop.name} and transferred rent of £${baseRent} to ${owner.name}.`,
      baseRent,
      fromPlayerId,
      prop.ownerId
    );
    showBanner(`Rent transfer of £${baseRent} established!`);
    setActiveScannedKey(null);
    triggerBeep('coins');
  };

  // Build House / Hotel
  const buildHouse = (propertyId: string) => {
    const prop = properties[propertyId];
    if (!prop || !prop.ownerId || prop.isMortgaged || prop.housesCount >= 5) return;

    const owner = players[prop.ownerId];
    if (owner.cash < prop.houseCost) {
      triggerBeep('fail');
      showBanner(`Asset limitation: ${owner.name} could not build.`);
      return;
    }

    setPlayers(prev => {
      const clone = { ...prev };
      clone[prop.ownerId!].cash -= prop.houseCost;
      return clone;
    });

    setProperties(prev => {
      const clone = { ...prev };
      clone[propertyId].housesCount += 1;
      return clone;
    });

    const isHotel = prop.housesCount + 1 === 5;
    logEvent(
      'HOUSE_BUILD',
      `🛠️ ${owner.token} ${owner.name} constructed a ${isHotel ? 'HOTEL 🏨' : 'house 🏠'} on ${prop.name}. Development cost: £${prop.houseCost}.`,
      prop.houseCost,
      prop.ownerId,
      null
    );
    showBanner(`House built on ${prop.name}!`);
    triggerBeep('success');
  };

  // Mortgage flip
  const toggleMortgage = (propertyId: string) => {
    const prop = properties[propertyId];
    if (!prop || !prop.ownerId || prop.housesCount > 0) return;

    const owner = players[prop.ownerId];

    if (prop.isMortgaged) {
      // Unmortgage costs mortgage value + 10%
      const unmortgageCost = Math.round(prop.mortgageValue * 1.1);
      if (owner.cash < unmortgageCost) {
        triggerBeep('fail');
        showBanner(`Cannot unmortgage: ${owner.name} requires £${unmortgageCost}`);
        return;
      }
      setPlayers(prev => {
        const clone = { ...prev };
        clone[prop.ownerId!].cash -= unmortgageCost;
        return clone;
      });
      setProperties(prev => {
        const clone = { ...prev };
        clone[propertyId].isMortgaged = false;
        return clone;
      });
      logEvent(
        'MORTGAGE',
        `🔓 ${owner.token} ${owner.name} unmortgaged ${prop.name} after a processing fee of £${unmortgageCost}.`,
        unmortgageCost,
        prop.ownerId,
        null
      );
      showBanner(`${prop.name} released from bank mortgage!`);
    } else {
      // Mortgage gain
      setPlayers(prev => {
        const clone = { ...prev };
        clone[prop.ownerId!].cash += prop.mortgageValue;
        return clone;
      });
      setProperties(prev => {
        const clone = { ...prev };
        clone[propertyId].isMortgaged = true;
        return clone;
      });
      logEvent(
        'MORTGAGE',
        `🔒 ${owner.token} ${owner.name} mortgaged ${prop.name}, collecting liquid assets of £${prop.mortgageValue}.`,
        prop.mortgageValue,
        null,
        prop.ownerId
      );
      showBanner(`${prop.name} mortgaged to Bank of London.`);
    }
    triggerBeep('coins');
  };

  // Trade Execution
  const executeTrade = (buyerId: string, sellerId: string, propertyId: string, price: number) => {
    const buyer = players[buyerId];
    const seller = players[sellerId];
    const prop = properties[propertyId];

    if (!buyer || !seller || !prop) return;
    if (buyer.cash < price) {
      triggerBeep('fail');
      showBanner(`Bankruptcy warning: ${buyer.name} lacks £${price}`);
      return;
    }

    setPlayers(prev => {
      const clone = { ...prev };
      // Exchange cash
      clone[buyerId].cash -= price;
      clone[sellerId].cash += price;
      // Transfer lists
      clone[sellerId].ownedPropertyIds = clone[sellerId].ownedPropertyIds.filter(id => id !== propertyId);
      clone[buyerId].ownedPropertyIds.push(propertyId);
      return clone;
    });

    setProperties(prev => {
      const clone = { ...prev };
      clone[propertyId].ownerId = buyerId;
      return clone;
    });

    logEvent(
      'TRADE',
      `🤝 ${buyer.name} bought property title ${prop.name} from ${seller.name} for £${price}.`,
      price,
      buyerId,
      sellerId
    );
    showBanner(`Exchange complete: ${prop.name} transferred!`);
    triggerBeep('coins');
  };

  const handleComprehensiveTrade = (
    playerAId: string,
    playerBId: string,
    cashFromA: number,
    propertiesFromA: string[],
    jailCardsFromA: number,
    cashFromB: number,
    propertiesFromB: string[],
    jailCardsFromB: number
  ) => {
    const playerA = players[playerAId];
    const playerB = players[playerBId];

    if (!playerA || !playerB) return;

    // Apply state changes to players
    setPlayers(prev => {
      const clone = { ...prev };
      
      // Update cash balances
      clone[playerAId].cash = clone[playerAId].cash - cashFromA + cashFromB;
      clone[playerBId].cash = clone[playerBId].cash - cashFromB + cashFromA;

      // Update Jail Free Cards
      clone[playerAId].jailFreeCards = (clone[playerAId].jailFreeCards || 0) - jailCardsFromA + jailCardsFromB;
      clone[playerBId].jailFreeCards = (clone[playerBId].jailFreeCards || 0) - jailCardsFromB + jailCardsFromA;
      
      // Remove traded properties from A, add to B
      if (propertiesFromA.length > 0) {
        clone[playerAId].ownedPropertyIds = clone[playerAId].ownedPropertyIds.filter(
          id => !propertiesFromA.includes(id)
        );
        clone[playerBId].ownedPropertyIds = [
          ...clone[playerBId].ownedPropertyIds,
          ...propertiesFromA
        ];
      }

      // Remove traded properties from B, add to A
      if (propertiesFromB.length > 0) {
        clone[playerBId].ownedPropertyIds = clone[playerBId].ownedPropertyIds.filter(
          id => !propertiesFromB.includes(id)
        );
        clone[playerAId].ownedPropertyIds = [
          ...clone[playerAId].ownedPropertyIds,
          ...propertiesFromB
        ];
      }

      return clone;
    });

    // Apply state changes to properties
    setProperties(prev => {
      const clone = { ...prev };
      propertiesFromA.forEach(id => {
        if (clone[id]) clone[id].ownerId = playerBId;
      });
      propertiesFromB.forEach(id => {
        if (clone[id]) clone[id].ownerId = playerAId;
      });
      return clone;
    });

    // Generate descriptive log
    const aOfferDesc = [
      cashFromA > 0 ? `£${cashFromA}` : null,
      jailCardsFromA > 0 ? `${jailCardsFromA} Jail Card(s)` : null,
      propertiesFromA.length > 0 ? `${propertiesFromA.map(id => properties[id]?.name || id).join(', ')}` : null
    ].filter(Boolean).join(' and ');

    const bOfferDesc = [
      cashFromB > 0 ? `£${cashFromB}` : null,
      jailCardsFromB > 0 ? `${jailCardsFromB} Jail Card(s)` : null,
      propertiesFromB.length > 0 ? `${propertiesFromB.map(id => properties[id]?.name || id).join(', ')}` : null
    ].filter(Boolean).join(' and ');

    const description = `🤝 TRADE MUTUAL SETTLEMENT: ${playerA.token} ${playerA.name} and ${playerB.token} ${playerB.name} executed a peer-to-peer swap. ` +
      `${playerA.name} transferred [${aOfferDesc || 'no assets'}] to ${playerB.name}, receiving [${bOfferDesc || 'no assets'}] in dynamic exchange value.`;

    logEvent('TRADE', description, Math.abs(cashFromA - cashFromB), playerAId, playerBId);
    showBanner(`Peer asset trading swap successfully settled!`);
    triggerBeep('coins');
  };

  // DRAW VIRTUAL CARD
  const handleDrawDigitalCard = (deckType: 'CHANCE'| 'CHEST') => {
    const deck = Object.values(cardLookupData).filter(c => c.type === deckType);
    const randomIndex = Math.floor(Math.random() * deck.length);
    const card = deck[randomIndex];
    setRandomDrawnCard(card);
    triggerBeep('success');

    if (!activePlayerId) return;
    const player = players[activePlayerId];

    if (card.actionType === 'ADD_CASH') {
      setPlayers(prev => {
        const clone = { ...prev };
        clone[activePlayerId].cash += card.amount;
        return clone;
      });
      logEvent('DRAW_CARD', `🃏 ${player.token} ${player.name} drew: "${card.description}" -> Collected £${card.amount}`, card.amount);
    } else if (card.actionType === 'DEDUCT_CASH') {
      setPlayers(prev => {
        const clone = { ...prev };
        clone[activePlayerId].cash -= card.amount;
        return clone;
      });
      logEvent('DRAW_CARD', `🃏 ${player.token} ${player.name} drew: "${card.description}" -> Paid £${card.amount}`, card.amount);
    } else if (card.actionType === 'JAIL_FREE') {
      setPlayers(prev => {
        const clone = { ...prev };
        clone[activePlayerId].jailFreeCards += 1;
        return clone;
      });
      logEvent('DRAW_CARD', `🎟️ ${player.token} ${player.name} drew: "${card.description}" -> Added Get Out of Jail ticket.`, 0);
    } else {
      logEvent('DRAW_CARD', `ℹ️ ${player.token} ${player.name} drew: "${card.description}"`, 0);
    }
  };

  // Process manual card execution on Scan
  const processCardOnScan = (playerId: string, cardId: string) => {
    const card = cardLookupData[cardId];
    const player = players[playerId];
    if (!card || !player) return;

    if (card.actionType === 'ADD_CASH') {
      setPlayers(prev => {
        const clone = { ...prev };
        clone[playerId].cash += card.amount;
        return clone;
      });
      logEvent('DRAW_CARD', `📦 [Companion Scan] ${player.token} ${player.name} drew: "${card.description}" -> Credit +£${card.amount}.`, card.amount);
    } else if (card.actionType === 'DEDUCT_CASH') {
      setPlayers(prev => {
        const clone = { ...prev };
        clone[playerId].cash -= card.amount;
        return clone;
      });
      logEvent('DRAW_CARD', `📦 [Companion Scan] ${player.token} ${player.name} drew: "${card.description}" -> Fine -£${card.amount}.`, card.amount);
    } else if (card.actionType === 'JAIL_FREE') {
      setPlayers(prev => {
        const clone = { ...prev };
        clone[playerId].jailFreeCards += 1;
        return clone;
      });
      logEvent('DRAW_CARD', `🎟️ [Companion Scan] ${player.token} ${player.name} drew: "${card.description}" -> Locked Escape card.`, 0);
    } else {
      logEvent('DRAW_CARD', `ℹ️ [Companion Scan] ${player.token} ${player.name} drew: "${card.description}"`, 0);
    }
    showBanner(`Card processed! Player affected: ${player.name}`);
    setActiveScannedKey(null);
    triggerBeep('coins');
  };

  // Scan success router
  const handleScanSuccess = (data: string) => {
    // 1. Check if this UID matches any player's linked NFC Debit Card
    const matchedPlayer = (Object.values(players) as Player[]).find(p => p.nfcUid === data);
    if (matchedPlayer) {
      setActivePlayerId(matchedPlayer.id);
      showBanner(`💳 Contactless check-in: Swiped debit card! Logged in as ${matchedPlayer.name}`);
      triggerBeep('coins');
      logEvent('BANK_TRANSFER', `💳 ${matchedPlayer.token} ${matchedPlayer.name} authenticated contactless Debit Card session check-in.`, 0, matchedPlayer.id, null);
      setActiveScannedKey(null);
      setScannedFeedbackMessage(null);
      return;
    }

    setActiveScannedKey(data);
    
    // Lookups
    if (data.startsWith('PROP_')) {
      const prop = properties[data];
      if (prop) {
        setScannedFeedbackMessage(`Scan Registered: Found location "${prop.name}"! Choose payout or property building state below.`);
      }
    } else if (data.startsWith('CARD_')) {
      const card = cardLookupData[data];
      if (card) {
        setScannedFeedbackMessage(`Scan Registered: Card [${card.type}] detected: "${card.description}"`);
      }
    } else {
      setScannedFeedbackMessage(`Scan Registered: Unknown raw NFC tag [${data}]. To use this as a secure contactless card for one of your players, link it to their account below.`);
    }
  };

  // Cash Fine adjust tools
  const handleCollectBankCash = (type: 'GO' | 'TAX' | 'CUSTOM') => {
    if (!activePlayerId) return;
    const player = players[activePlayerId];

    if (type === 'GO') {
      setPlayers(prev => {
        const clone = { ...prev };
        clone[activePlayerId].cash += 200;
        return clone;
      });
      logEvent('PASS_GO', `⛲ ${player.token} ${player.name} passed GO and collected salary of £200.`, 200);
      showBanner(`${player.name} passed GO!`);
    } else if (type === 'TAX') {
      setPlayers(prev => {
        const clone = { ...prev };
        clone[activePlayerId].cash -= 150;
        return clone;
      });
      logEvent('BANK_TRANSFER', `⚖️ ${player.token} ${player.name} paid automated government luxury and property taxes of £150.`, 150);
      showBanner(`${player.name} paid £150 tax!`);
    } else {
      setPlayers(prev => {
        const clone = { ...prev };
        clone[activePlayerId].cash += customCashAmount;
        return clone;
      });
      logEvent('MANUAL_CASH_ADJUST', `🏦 Auditor manual audit adjust: transferred £${customCashAmount} cash balance for ${player.name}.`, Math.abs(customCashAmount));
      showBanner(`Account balance modified!`);
    }
    triggerBeep('coins');
  };

  // Reset Game completely
  const handleResetGame = () => {
    if (confirm("Reset current Monopoly ledger session? Unsaved transactions will vanish and you can register new players.")) {
      setPlayers({});
      setGameSetupFinished(false);
      
      const freshProps = { ...propertyLookupData };
      Object.keys(freshProps).forEach(k => {
        freshProps[k] = { ...freshProps[k], ownerId: null, housesCount: 0, isMortgaged: false };
      });
      setProperties(freshProps);
      
      setHistory([]);
      setActivePlayerId(null);
      setDiceHistory(['Game restarted']);
      setRandomDrawnCard(null);
      setActiveScannedKey(null);
      showBanner("Vault reset successfully. Please register players.");
      triggerBeep('success');
    }
  };

  // Dynamic Dice Roller logic
  const handleRollDice = () => {
    if (rolling) return;
    setRolling(true);
    let counter = 0;
    const interval = setInterval(() => {
      const d1 = Math.floor(Math.random() * 6) + 1;
      const d2 = Math.floor(Math.random() * 6) + 1;
      setDiceRoll([d1, d2]);
      counter++;
      if (counter > 10) {
        clearInterval(interval);
        const finalD1 = Math.floor(Math.random() * 6) + 1;
        const finalD2 = Math.floor(Math.random() * 6) + 1;
        setDiceRoll([finalD1, finalD2]);
        const sum = finalD1 + finalD2;
        const note = `${finalD1} + ${finalD2} = ${sum}` + (finalD1 === finalD2 ? ' (DOUBLES! 🎲🎲)' : '');
        setDiceHistory(prev => [note, ...prev.slice(0, 4)]);
        setRolling(false);
        triggerBeep('success');
      }
    }, 70);
  };

  return (
    <div id="london-banker-app" className="min-h-screen bg-[#0F0F0F] font-sans text-white flex flex-col justify-between selection:bg-[#FF4E00] selection:text-white pb-10">
      
      {/* DIRECT PWA INSTALL HELPER BANNER FOR ANDROID CHROME */}
      {isIframe && showInstallTip && (
        <div className="bg-[#1C110C] border-b border-[#FF4E00]/30 text-white px-5 py-3.5 text-center text-xs font-mono font-medium tracking-wide relative flex flex-col sm:flex-row items-center justify-center gap-3 shadow-lg z-[90]">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF4E00] animate-pulse shrink-0" />
            <span className="text-[#FFB380] uppercase font-black text-[10px] tracking-widest shrink-0">Android / Mobile Alert:</span>
            <span className="text-white/80 shrink">To install this companion directly as a phone app, exit the sandbox frame.</span>
          </div>
          <div className="flex items-center space-x-3 shrink-0">
            <button
              type="button"
              onClick={() => window.open(window.location.href, '_blank')}
              className="bg-[#FF4E00] hover:bg-[#FF5F15] text-white px-3.5 py-1.5 rounded text-[10px] font-extrabold uppercase tracking-widest transition duration-150 shadow-md cursor-pointer inline-flex items-center space-x-1"
            >
              <span>Unlock App Download ↗</span>
            </button>
            <button
              type="button"
              onClick={() => setShowInstallTip(false)}
              className="text-white/40 hover:text-white text-xs px-2 py-1 bg-white/5 hover:bg-white/10 rounded font-sans transition cursor-pointer"
              title="Dismiss"
            >
              ✕ Dismiss
            </button>
          </div>
        </div>
      )}

      {/* GLOBAL POPUP NOTIFICATION BANNERS */}
      <AnimatePresence>
        {globalBannerMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            id="global-success-banner"
            className="fixed top-6 left-1/2 -translate-x-1/2 bg-[#151515] border border-[#FF4E00] rounded-xl px-6 py-4 shadow-2xl z-[9999] flex items-center space-x-3.5 text-xs font-bold text-white max-w-sm tracking-wide"
          >
            <CheckCircle className="h-5 w-5 text-[#FF4E00] shrink-0" />
            <span className="uppercase tracking-wider">{globalBannerMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TOP DEK & HEADER BLOCK */}
      <header className="bg-[#151515]/90 backdrop-blur border-b border-white/10 sticky top-0 z-40 shadow-xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-[#FF4E00] rounded-lg text-white shadow-lg">
              <Landmark className="h-5.5 w-5.5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white flex items-center space-x-2 font-serif font-serif-italic">
                <span>London Banker</span>
              </h1>
              <p className="text-[9px] text-white/40 font-mono tracking-widest uppercase">Electronic Portfolio Companion • Edition 1.0</p>
            </div>
          </div>

          {/* ACTIVE PORTFOLIO TABS */}
          {gameSetupFinished ? (
            <div className="flex flex-wrap items-center gap-3">
              <nav className="flex space-x-1 bg-[#0F0F0F] p-1 rounded-lg border border-white/10">
                <button
                  id="tab-cockpit"
                  type="button"
                  onClick={() => { setActiveTab('cockpit'); setIsGameFinished(false); }}
                  className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded transition cursor-pointer ${
                    activeTab === 'cockpit' && !isGameFinished ? 'bg-[#FF4E00] text-white shadow' : 'text-white/40 hover:text-white'
                  }`}
                >
                  Scanner Cockpit
                </button>
                <button
                  id="tab-properties"
                  type="button"
                  onClick={() => { setActiveTab('properties'); setIsGameFinished(false); }}
                  className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded transition cursor-pointer ${
                    activeTab === 'properties' && !isGameFinished ? 'bg-[#FF4E00] text-white shadow' : 'text-white/40 hover:text-white'
                  }`}
                >
                  Registry Board (Bento)
                </button>
                <button
                  id="tab-trading"
                  type="button"
                  onClick={() => { setActiveTab('trading'); setIsGameFinished(false); }}
                  className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded transition cursor-pointer ${
                    activeTab === 'trading' && !isGameFinished ? 'bg-[#FF4E00] text-white shadow' : 'text-white/40 hover:text-white'
                  }`}
                >
                  Trading Desk
                </button>
                <button
                  id="tab-ledger"
                  type="button"
                  onClick={() => { setActiveTab('ledger'); setIsGameFinished(false); }}
                  className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded transition cursor-pointer ${
                    activeTab === 'ledger' && !isGameFinished ? 'bg-[#FF4E00] text-white shadow' : 'text-white/40 hover:text-white'
                  }`}
                >
                  Auditor ledger
                </button>
                <button
                  id="tab-generator"
                  type="button"
                  onClick={() => { setActiveTab('generator'); setIsGameFinished(false); }}
                  className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded transition cursor-pointer ${
                    activeTab === 'generator' && !isGameFinished ? 'bg-[#FF4E00] text-white shadow' : 'text-white/40 hover:text-white'
                  }`}
                >
                  Stickers Maker (QR)
                </button>
              </nav>

              <div className="flex items-center space-x-1 bg-[#0F0F0F] p-1 rounded-lg border border-white/10 font-mono">
                <button
                  id="btn-trigger-endgame"
                  type="button"
                  onClick={() => {
                    if (confirm("Are you sure you want to declare end of game and assess final financial standing?")) {
                      setIsGameFinished(true);
                      triggerBeep('success');
                    }
                  }}
                  className={`px-3 py-1.5 text-[9px] font-black uppercase tracking-wider rounded transition cursor-pointer flex items-center space-x-1 ${
                    isGameFinished ? 'bg-amber-600 text-white' : 'bg-amber-950/50 hover:bg-amber-600 hover:text-white text-amber-400 border border-amber-800/20'
                  }`}
                >
                  <Trophy className="h-3 w-3 shrink-0 text-yellow-400" />
                  <span>End Game</span>
                </button>
                <button
                  id="btn-header-reset"
                  type="button"
                  onClick={handleResetGame}
                  className="px-3 py-1.5 bg-red-950/80 hover:bg-red-900 border border-red-800 text-red-350 text-[9px] font-bold uppercase tracking-wider rounded transition cursor-pointer select-none"
                >
                  Reset
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center space-x-2 bg-[#FF4E00]/10 border border-[#FF4E00]/30 px-3 py-1.5 rounded-lg text-[#FF4E00] text-[9px] font-mono tracking-widest font-black uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF4E00] shrink-0" />
              <span>LOBBY SETUP IN PROCESS</span>
            </div>
          )}
        </div>
      </header>

      {/* CORE WEB VIEWPORT CONTENT AREA */}
      <main className="max-w-7xl mx-auto px-6 py-8 flex-1 w-full text-white">
        
        {isGameFinished ? (
          <div className="max-w-2xl mx-auto space-y-8 my-6 animate-fadeIn">
            {/* Trophy presentation banner */}
            <div className="bg-[#151515] rounded-xl border border-yellow-500/30 p-8 shadow-2xl relative overflow-hidden text-center">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-yellow-500 via-[#FF4E00] to-yellow-300" />
              <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-full text-yellow-400 inline-block mb-4 animate-bounce">
                <Trophy className="h-10 w-10" />
              </div>
              <h2 className="text-xl font-bold uppercase tracking-widest font-mono text-white">Certified Ledger Assessment</h2>
              <p className="text-xs text-white/50 tracking-wider uppercase font-mono mt-2 max-w-lg mx-auto leading-relaxed">
                Electronic asset registry finalized. The Auditing Board has assessed active property deeds and cash holdings.
              </p>
            </div>

            {/* Leaderboard standings */}
            <div className="bg-[#151515] border border-white/10 p-6 rounded-xl shadow-lg space-y-5">
              <h3 className="text-xs uppercase font-extrabold text-white tracking-widest font-mono flex items-center space-x-2 border-b border-white/5 pb-3">
                <Trophy className="h-4.5 w-4.5 text-yellow-500 mr-1" />
                <span>Leaderboard: Certified Net Worth</span>
              </h3>

              <div className="space-y-3.5">
                {(() => {
                  const sorted = (Object.values(players) as Player[]).map(p => {
                    const propsValue = (Object.values(properties) as Property[])
                      .filter(pr => pr.ownerId === p.id)
                      .reduce((sum, pr) => {
                        const mortgageWorth = pr.isMortgaged ? pr.mortgageValue : pr.cost;
                        const housesWorth = pr.housesCount * pr.houseCost;
                        return sum + mortgageWorth + housesWorth;
                      }, 0);
                    
                    const netWorth = p.cash + propsValue;
                    return { ...p, propsValue, netWorth };
                  }).sort((a, b) => b.netWorth - a.netWorth);

                  return sorted.map((p, index) => (
                    <div
                      key={p.id}
                      className={`flex flex-col md:flex-row md:items-center justify-between p-5 rounded-lg border transition-all ${
                        index === 0
                          ? 'bg-yellow-500/15 border-yellow-500/40 shadow-lg'
                          : 'bg-[#0F0F0F]/60 border-white/5'
                      }`}
                    >
                      <div className="flex items-center space-x-4 mb-3 md:mb-0">
                        {/* Rank logo */}
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-mono font-black text-xs ${
                          index === 0 ? 'bg-yellow-400 text-black' : 'bg-white/10 text-white'
                        }`}>
                          #{index + 1}
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-bold text-white uppercase tracking-wider">{p.token} {p.name}</span>
                            {index === 0 && (
                              <span className="bg-yellow-500 text-black text-[8px] font-mono tracking-widest font-black px-1.5 py-0.5 rounded uppercase flex items-center">
                                Champion
                              </span>
                            )}
                          </div>
                          
                          <div className="flex flex-wrap items-center mt-1.5 gap-x-4 gap-y-1 text-[10px] font-mono text-white/50 uppercase tracking-wide">
                            <span>Balance: <strong className="text-white">£{p.cash}</strong></span>
                            <span>Deeds: <strong className="text-white">£{p.propsValue}</strong></span>
                            <span>Cards: <strong className="text-white">{p.jailFreeCards}</strong></span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right border-t border-white/5 pt-2 md:pt-0 md:border-t-0 font-mono">
                        <span className="text-[9px] text-white/40 block uppercase tracking-wider font-bold">Consolidated Wealth:</span>
                        <span className={`text-base font-black ${
                          index === 0 ? 'text-yellow-400' : 'text-emerald-400'
                        }`}>
                          £{p.netWorth}
                        </span>
                      </div>
                    </div>
                  ));
                })()}
              </div>
            </div>

            {/* End Game Controls */}
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                type="button"
                id="btn-return-to-game"
                onClick={() => setIsGameFinished(false)}
                className="flex-1 py-3.5 bg-[#0F0F0F] hover:bg-[#1C1C1C] text-white/70 hover:text-white text-[10px] font-bold uppercase tracking-widest rounded-lg transition border border-white/10 cursor-pointer text-center"
              >
                ◀ Resume Active Game
              </button>
              <button
                type="button"
                id="btn-reset-and-lobby"
                onClick={handleResetGame}
                className="flex-1 py-3.5 bg-[#FF4E00] hover:bg-[#FF5F15] text-white text-[10px] font-extrabold uppercase tracking-widest rounded-lg transition shadow-xl cursor-pointer text-center"
              >
                🔄 Terminate & Setup New Lobby
              </button>
            </div>
          </div>
        ) : !gameSetupFinished ? (
          <div className="max-w-3xl mx-auto space-y-8 my-6">
            
            {/* LOBBY HEADER BLOCK */}
            <div className="bg-[#151515] rounded-xl border border-white/10 p-8 shadow-2xl relative overflow-hidden text-center">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#FF4E00] to-yellow-500" />
              <div className="p-3.5 bg-[#FF4E00]/10 border border-[#FF4E00]/30 rounded-full text-[#FF4E00] inline-block mb-4">
                <Landmark className="h-8 w-8" />
              </div>
              <h2 className="text-xl font-bold uppercase tracking-widest font-mono text-white">London Vault Lobby Registration</h2>
              <p className="text-xs text-white/50 tracking-wider uppercase font-mono mt-1 max-w-lg mx-auto">
                No active session is loaded. To initiate companion portfolio banking tools, enroll players and specify mutual start finances.
              </p>
            </div>

            {/* SELECTION CONFIGS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* ENROLL FORM CARD */}
              <div className="bg-[#151515] border border-white/10 p-6 rounded-xl shadow-lg space-y-5 relative">
                <div className="absolute top-0 right-0 w-3 h-3 bg-[#FF4E00]" />
                <h3 className="text-xs uppercase font-extrabold text-white tracking-widest font-mono flex items-center space-x-2">
                  <UserPlus className="h-4.5 w-4.5 text-[#FF4E00]" />
                  <span>Register Participant</span>
                </h3>

                <form onSubmit={handleAddNewPlayer} className="space-y-4">
                  
                  {/* Name field */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-bold text-white/40 tracking-wider font-mono">Full Player Name</label>
                    <input
                      id="lobby-player-name"
                      type="text"
                      placeholder="e.g. Charlotte, Alexander"
                      value={newPlayerName}
                      onChange={(e) => setNewPlayerName(e.target.value)}
                      className="w-full bg-[#0F0F0F] border border-white/10 rounded-lg py-3 px-4 text-xs text-white focus:outline-none focus:border-[#FF4E00]"
                      required
                    />
                  </div>

                  {/* Token chooser */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-bold text-white/40 tracking-wider font-mono">Digital Token Icon</label>
                    <div className="grid grid-cols-5 gap-2">
                      {['🎩', '🐕', '🚗', '🏎️', '🚢', '🦖', '🐈', '👢', '🛸', '🍕'].map(emoji => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => setNewPlayerToken(emoji)}
                          className={`py-2 text-lg bg-[#0F0F0F] hover:bg-[#0F0F0F]/80 rounded border transition cursor-pointer select-none ${
                            newPlayerToken === emoji ? 'border-[#FF4E00] bg-[#FF4E00]/10 text-white' : 'border-white/5 hover:border-white/10'
                          }`}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Color selector */}
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold text-white/40 tracking-wider font-mono block">Accent Color Schema</label>
                    <div className="flex space-x-2.5 bg-[#0F0F0F] p-3 rounded-lg border border-white/5 justify-around">
                      {['#EA1E24', '#10A040', '#C25900', '#7B2CBF', '#0077B6', '#E03080'].map(col => (
                        <button
                          key={col}
                          type="button"
                          onClick={() => setNewPlayerColor(col)}
                          className={`w-5 h-5 rounded-full border border-white/20 relative transition cursor-pointer hover:scale-110 ${
                            newPlayerColor === col ? 'ring-2 ring-white scale-110' : ''
                          }`}
                          style={{ backgroundColor: col }}
                        />
                      ))}
                    </div>
                  </div>

                  <button
                    id="btn-lobby-enroll"
                    type="submit"
                    className="w-full py-3 bg-[#FF4E00] hover:bg-[#FF5F15] text-white text-xs font-bold uppercase tracking-widest rounded-lg transition-all shadow-xl flex items-center justify-center space-x-2 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Enroll Participant</span>
                  </button>

                </form>
              </div>

              {/* LOBBY ACTIVE ROSTER LIST */}
              <div className="bg-[#151515] border border-white/10 p-6 rounded-xl shadow-lg flex flex-col justify-between space-y-5">
                <div className="space-y-4">
                  <h3 className="text-xs uppercase font-extrabold text-white tracking-widest font-mono flex items-center justify-between">
                    <span className="flex items-center space-x-2">
                      <UserCheck className="h-4.5 w-4.5 text-emerald-400" />
                      <span>Pending Candidate Ledger</span>
                    </span>
                    <span className="text-[9px] bg-[#0F0F0F] px-2 py-0.5 rounded border border-white/5 font-mono text-emerald-400 font-bold">
                      {Object.keys(players).length} Enrolled
                    </span>
                  </h3>

                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {Object.values(players).map((p: any) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-[#0F0F0F] border border-white/5"
                      >
                        <div className="flex items-center space-x-3">
                          <div
                            className="w-2.5 h-2.5 rounded-full shadow-inner"
                            style={{ backgroundColor: p.color }}
                          />
                          <span className="text-xs text-white uppercase tracking-wider font-bold">{p.token} {p.name}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveSetupPlayer(p.id)}
                          className="p-1 px-2 text-[9px] font-mono hover:bg-[#FF4E00]/10 hover:text-[#FF4E00] border border-dotted border-white/10 hover:border-[#FF4E00]/30 rounded text-white/40 tracking-widest uppercase transition cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))}

                    {Object.keys(players).length === 0 && (
                      <p className="text-[10px] text-white/30 italic text-center py-10 font-mono tracking-widest uppercase">
                        No active participants registered.<br />Enroll starting candidates on the left.
                      </p>
                    )}
                  </div>
                </div>

                {/* START CASH CONFIGURATION */}
                <div className="space-y-3 bg-[#0F0F0F] p-4 rounded-lg border border-white/5">
                  <label className="text-[10px] uppercase font-bold text-white/40 tracking-wider font-mono flex justify-between">
                    <span>Vault Initial Cash Amount</span>
                    <span className="text-emerald-400 font-bold">£{startingCashSetting}</span>
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[1000, 1500, 2000, 2500].map(amt => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setStartingCashSetting(amt)}
                        className={`py-1.5 text-[10px] font-mono font-bold tracking-widest rounded border cursor-pointer ${
                          startingCashSetting === amt ? 'bg-emerald-400/10 border-emerald-500 text-emerald-400 shadow' : 'bg-[#151515] border-white/5 text-white/50'
                        }`}
                      >
                        £{amt}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

            </div>

            {/* ERROR / START ACTIONS FOOTER */}
            <div className="space-y-3">
              {Object.keys(players).length < 2 ? (
                <div className="bg-[#FF4E00]/10 border border-[#FF4E00]/25 text-[#FF4E00] text-[10px] uppercase tracking-wider font-mono p-4 rounded-xl text-center">
                  ⚠️ Require at least two (2) candidates to instantiate the bank companion flow.
                </div>
              ) : (
                <button
                  id="btn-launch-vault"
                  onClick={handleLaunchGame}
                  className="w-full py-5 bg-[#FF4E00] hover:bg-[#FF5F15] text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all shadow-2xl flex items-center justify-center space-x-3.5 cursor-pointer border border-[#FF4E00] group"
                >
                  <Play className="h-5 w-5 animate-pulse" />
                  <span>Launch Session & Active Bank Vault Now 🚀</span>
                </button>
              )}
            </div>

          </div>
        ) : (
          <>
            {activeTab === 'cockpit' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* COLUMN LEFT: ACCOUNT BALANCES & DICE & CONTROLS */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* LEDGER CARD GROUP: BANK BALANCES */}
              <div className="bg-[#151515] border border-white/10 p-6 rounded-xl shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-3 h-3 bg-[#FF4E00]" />
                
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-[10px] uppercase font-bold text-white/40 tracking-widest font-mono">Asset Registries</h3>
                  <span className="text-[8px] bg-[#FF4E00]/10 text-[#FF4E00] border border-[#FF4E00]/25 px-2.5 py-1 rounded font-bold uppercase tracking-widest font-mono">BANK ACTIVE</span>
                </div>

                <div className="space-y-3">
                  {(Object.values(players) as Player[]).map((p: Player) => (
                    <button
                      key={p.id}
                      id={`player-card-trigger-${p.id}`}
                      onClick={() => {
                        setActivePlayerId(p.id);
                        triggerBeep('success');
                      }}
                      className={`w-full flex items-center justify-between p-3 rounded-lg border transition text-left relative group cursor-pointer ${
                        activePlayerId === p.id 
                          ? 'bg-[#0F0F0F] border-[#FF4E00] shadow' 
                          : 'bg-[#0F0F0F]/45 border-white/5 hover:bg-[#0F0F0F]/80'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div
                          className="w-3.5 h-3.5 rounded-full shadow-inner shrink-0"
                          style={{ backgroundColor: p.color }}
                        />
                        <div>
                          <p className="text-xs font-bold text-white flex items-center space-x-1.5 leading-none uppercase">
                            <span>{p.token} {p.name}</span>
                            {activePlayerId === p.id && (
                              <span className="text-[8px] bg-[#FF4E00] text-white font-bold px-1.5 py-0.5 rounded uppercase tracking-wider font-mono">
                                Active
                              </span>
                            )}
                          </p>
                          <div className="flex items-center space-x-2 mt-2">
                            <span className="text-[9px] text-[#FF4E00]/60 font-mono uppercase tracking-wider">
                              Deeds: {p.ownedPropertyIds.length}
                            </span>
                            {p.nfcUid ? (
                              <span className="text-[8px] bg-indigo-500/15 text-indigo-400 border border-indigo-500/25 px-1 py-0.5 rounded font-mono font-bold uppercase tracking-wide flex items-center space-x-0.5">
                                <span className="w-1 h-1 rounded-full bg-indigo-400 animate-pulse" />
                                <span>Card active</span>
                              </span>
                            ) : (
                              <span className="text-[8px] bg-white/5 text-white/30 px-1 py-0.5 rounded font-mono font-medium uppercase tracking-wide">
                                No Card
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-xs font-bold text-white font-mono uppercase tracking-widest">
                          £{p.cash}
                        </p>
                        {p.jailFreeCards > 0 && (
                          <span className="text-[8px] text-amber-400 uppercase tracking-widest font-bold mt-1 inline-block font-mono">
                            🎟️ Jail card x{p.jailFreeCards}
                          </span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>

                {/* PASS GO QUICK SHORTCUTS COMPANION BAR */}
                {activePlayerId && (
                  <div className="grid grid-cols-2 gap-2 mt-5 bg-[#0F0F0F] p-2.5 rounded-lg border border-white/5">
                    <button
                      id="shortcut-pass-go"
                      onClick={() => handleCollectBankCash('GO')}
                      className="py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[9px] font-bold uppercase tracking-wider rounded transition cursor-pointer"
                    >
                      Collect £200 (GO)
                    </button>
                    <button
                      id="shortcut-pay-tax"
                      onClick={() => handleCollectBankCash('TAX')}
                      className="py-2.5 bg-[#FF4E00] hover:bg-[#FF5F15] text-white text-[9px] font-bold uppercase tracking-wider rounded transition cursor-pointer"
                    >
                      Pay £150 Tax
                    </button>
                  </div>
                )}
              </div>

            </div>

            {/* COLUMN RIGHT: NFC / DEED BAR SCANNER & DISPATCH CONSOLE */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* SCANNER WRAPPER WITH ACTION ROUTING DISPATCH PANEL */}
              <ScannerOverlay
                onScanSuccess={handleScanSuccess}
                activePlayerName={activePlayerId ? players[activePlayerId]?.name : null}
                players={players}
              />

              {/* ACTION DISPATCH SHEET - TRIGGERED UPON SUCCESS SCANNED CODES */}
              <AnimatePresence>
                {activeScannedKey && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    id="scan-result-dispatch-panel"
                    className="bg-[#151515] border border-[#FF4E00] p-6 rounded-xl shadow-2xl relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-3.5 h-3.5 bg-[#FF4E00]" />

                    <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
                      <div>
                        <span className="text-[8px] font-bold uppercase text-white/40 tracking-widest font-mono">scanned target:</span>
                        <h3 className="text-sm font-bold font-mono text-white tracking-wider uppercase mt-1 select-all">{activeScannedKey}</h3>
                      </div>
                      <button
                        id="dismiss-scanned-panel"
                        onClick={() => {
                          setActiveScannedKey(null);
                          setScannedFeedbackMessage(null);
                        }}
                        className="text-[9px] uppercase tracking-wider bg-[#0F0F0F] hover:bg-[#151515] text-white/50 hover:text-white font-bold p-2.5 rounded border border-white/10 transition cursor-pointer"
                      >
                        Dismiss Window
                      </button>
                    </div>

                    {scannedFeedbackMessage && (
                      <p className="text-xs text-white/80 bg-[#FF4E00]/10 border border-[#FF4E00]/20 p-3 rounded-lg mb-4 leading-normal flex items-start space-x-2">
                        <AlertCircle className="h-4 w-4 text-[#FF4E00] shrink-0 mt-0.5" />
                        <span>{scannedFeedbackMessage}</span>
                      </p>
                    )}

                    {/* ROUTERS depending on Property vs Card */}
                    {activeScannedKey.startsWith('PROP_') && properties[activeScannedKey] && (
                      <div className="space-y-4">
                        {/* If unowned property */}
                        {properties[activeScannedKey].ownerId === null ? (
                          <div className="space-y-4 bg-[#0F0F0F] p-4 rounded-xl border border-white/5">
                            <p className="text-xs text-white/50 font-serif italic">Property deed is currently unowned in the vault bank. Direct buy or start Auction.</p>
                            
                            <div className="flex flex-col md:flex-row gap-3">
                              {activePlayerId ? (
                                <button
                                  id="action-scan-buy-prop"
                                  onClick={() => buyProperty(activePlayerId, activeScannedKey)}
                                  className="flex-1 py-3 px-4 bg-[#FF4E00] hover:bg-[#FF5F15] font-bold text-xs rounded uppercase tracking-wider text-white transition shadow cursor-pointer"
                                >
                                  Direct Bank buy for £{properties[activeScannedKey].cost}
                                </button>
                              ) : (
                                <p className="text-[10px] text-amber-500 font-mono">Pick an active registry account on left side table.</p>
                              )}

                              <div className="flex-1 flex gap-2">
                                <input
                                  id="auction-bid-scaler-input"
                                  type="number"
                                  value={auctionBidPrice}
                                  onChange={(e) => setAuctionBidPrice(Number(e.target.value))}
                                  className="w-1/3 bg-[#151515] border border-white/10 text-white px-3 py-2 text-xs rounded font-mono font-bold focus:outline-none focus:border-[#FF4E00]"
                                  placeholder="Bid £"
                                />
                                {activePlayerId && (
                                  <button
                                    id="action-scan-auction-prop"
                                    onClick={() => auctionProperty(activePlayerId, activeScannedKey, auctionBidPrice)}
                                    className="flex-1 py-3 px-4 border border-dashed border-[#FF4E00] text-white hover:bg-[#FF4E00]/5 font-bold text-xs rounded uppercase tracking-wider transition cursor-pointer"
                                  >
                                    Win Banker Auction
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        ) : (
                          /* If property is owned */
                          <div className="space-y-4 bg-[#0F0F0F] p-4 rounded-xl border border-white/5">
                            <p className="text-xs text-white/50 uppercase tracking-widest font-mono">
                              Deed belongs to client:{' '}
                              <strong className="text-[#FF4E00] font-sans">
                                {players[properties[activeScannedKey].ownerId!]?.name}
                              </strong>
                            </p>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[10px]">
                              {/* If owned by active player */}
                              {properties[activeScannedKey].ownerId === activePlayerId ? (
                                <>
                                  <button
                                    id="action-scan-build-house"
                                    onClick={() => buildHouse(activeScannedKey)}
                                    className="py-3 bg-[#FF4E00] hover:bg-[#FF5F15] text-white font-extrabold rounded uppercase tracking-wider transition cursor-pointer"
                                  >
                                    Development: Build House (Cost £{properties[activeScannedKey].houseCost})
                                  </button>
                                  <button
                                    id="action-scan-toggle-mort"
                                    onClick={() => toggleMortgage(activeScannedKey)}
                                    className="py-3 bg-white/5 hover:bg-white/10 text-white border border-white/15 font-extrabold rounded uppercase tracking-wider transition cursor-pointer"
                                  >
                                    {properties[activeScannedKey].isMortgaged ? 'Assemble Unmortgage' : 'Contract Mortgage'}
                                  </button>
                                </>
                              ) : (
                                /* If owned by another player */
                                <>
                                  {activePlayerId && !properties[activeScannedKey].isMortgaged ? (
                                    <button
                                      id="action-scan-pay-rent"
                                      onClick={() => payRent(activePlayerId, activeScannedKey)}
                                      className="py-3.5 bg-[#FF4E00] hover:bg-[#FF5F15] text-white font-black rounded uppercase tracking-widest col-span-2 transition cursor-pointer"
                                    >
                                      Transact rent payout of £
                                      {properties[activeScannedKey].rentTiers[
                                        Math.min(properties[activeScannedKey].housesCount, properties[activeScannedKey].rentTiers.length - 1)
                                      ]}
                                    </button>
                                  ) : (
                                    <p className="text-[10px] text-white/40 italic font-serif col-span-2 text-center">Deed is currently mortgaged. Rent calculations bypassed!</p>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {activeScannedKey.startsWith('CARD_') && cardLookupData[activeScannedKey] && (
                      <div className="bg-[#0F0F0F] p-4 rounded-xl border border-white/5 text-xs flex flex-col md:flex-row items-center justify-between gap-4">
                        <div>
                          <p className="text-white/40 font-mono text-[9px] uppercase tracking-widest">Execute sticker accounting payout:</p>
                          <p className="text-white font-serif italic mt-1.5 font-semibold">"{cardLookupData[activeScannedKey].description}"</p>
                        </div>
                        {activePlayerId ? (
                          <button
                            id="action-scan-execute-card"
                            onClick={() => processCardOnScan(activePlayerId, activeScannedKey)}
                            className="bg-[#FF4E00] hover:bg-[#FF5F15] text-white font-bold px-4.5 py-3 rounded uppercase tracking-wider text-[10px] shrink-0 transition cursor-pointer"
                          >
                            Execute Card
                          </button>
                        ) : (
                          <p className="text-[10px] text-amber-500 font-mono">Pick active registry account on left side listing.</p>
                        )}
                      </div>
                    )}

                    {!activeScannedKey.startsWith('PROP_') && !activeScannedKey.startsWith('CARD_') && (
                      <div className="bg-[#0F0F0F]/90 p-5 rounded-xl border border-indigo-500/20 space-y-4">
                        <div className="space-y-1">
                          <p className="text-indigo-400 font-mono text-[9px] uppercase tracking-widest font-black flex items-center space-x-2">
                            <CreditCard className="h-4 w-4 shrink-0" />
                            <span>Contactless Debit Card Binding Tool</span>
                          </p>
                          <p className="text-white/60 text-xs font-sans leading-relaxed">
                            To link this contactless card with a player's profile, choose their name below. Swiping this card in the future will automatically log them in and switch profiles!
                          </p>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                          {(Object.values(players) as Player[]).map(p => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => {
                                setPlayers(prev => {
                                  const clone = { ...prev };
                                  // Clear this NFC UID from other players to guarantee uniqueness
                                  Object.keys(clone).forEach(pid => {
                                    if (clone[pid].nfcUid === activeScannedKey) {
                                      clone[pid].nfcUid = null;
                                    }
                                  });
                                  clone[p.id].nfcUid = activeScannedKey;
                                  return clone;
                                });
                                showBanner(`✓ Success! Contactless debit card linked to ${p.name}`);
                                triggerBeep('success');
                                logEvent('BANK_TRANSFER', `🔗 Associated NFC contactless card credential with player ${p.token} ${p.name}. (ID: "${activeScannedKey}")`, 0, p.id, null);
                                setActiveScannedKey(null);
                                setScannedFeedbackMessage(null);
                              }}
                              className="flex items-center justify-between p-3 rounded-lg border border-white/5 bg-[#151515] hover:border-indigo-500 hover:bg-[#0F0F0F] transition text-left group cursor-pointer"
                            >
                              <div className="flex items-center space-x-2.5">
                                <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
                                <span className="text-xs font-bold text-white uppercase tracking-wider">{p.token} {p.name}</span>
                              </div>
                              <span className="text-[9px] font-mono font-bold text-indigo-400 opacity-0 group-hover:opacity-100 uppercase tracking-widest transition">
                                Link Card ➜
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* AUDITOR CONTROL DESK & DYNAMIC USER MODIFIERS */}
              <div className="bg-[#151515] border border-white/10 p-6 rounded-xl shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-3 h-3 bg-[#FF4E00]" />
                
                <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-3">
                  <h3 className="text-[10px] uppercase font-bold text-white/40 tracking-widest font-mono">Manual Bank Desk</h3>
                  <button
                    id="reset-session-trigger"
                    onClick={handleResetGame}
                    className="text-[9px] bg-red-950/70 text-red-400 hover:bg-red-900 font-bold px-3 py-1.5 rounded border border-red-800 uppercase tracking-widest font-mono transition cursor-pointer"
                  >
                    Reset session
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* ADJUST FUNDS FORM */}
                  <div className="space-y-3.5">
                    <label className="block text-[9px] uppercase font-bold text-white/40 tracking-widest font-mono">Direct adjustments (Active Target)</label>
                    <div className="flex gap-2">
                      <input
                        id="manual-cash-adjust-input"
                        type="number"
                        value={customCashAmount}
                        onChange={(e) => setCustomCashAmount(Number(e.target.value))}
                        className="flex-1 bg-[#0F0F0F] border border-white/10 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#FF4E00] font-mono font-bold"
                        placeholder="Amt £ (e.g. -50 to fine)"
                      />
                      <button
                        id="btn-apply-manual-adjust"
                        onClick={() => handleCollectBankCash('CUSTOM')}
                        className="bg-[#FF4E00] hover:bg-[#FF5F15] text-white font-bold text-xs uppercase tracking-wider px-4 rounded transition cursor-pointer"
                      >
                        Settle
                      </button>
                    </div>
                    <p className="text-[9px] text-white/45 leading-normal uppercase tracking-wider font-mono">
                      Input positive value to credit funds, or negative value to enforce custom fines / utility fees.
                    </p>
                  </div>

                  {/* ADD NEW PLAYER CONFIG */}
                  <form onSubmit={handleAddNewPlayer} className="space-y-3">
                    <label className="block text-[9px] uppercase font-bold text-white/40 tracking-widest font-mono">Enroll new registry holder</label>
                    <div className="flex gap-2 font-sans">
                      <input
                        id="new-player-name-input"
                        type="text"
                        placeholder="Player Name (e.g. Winston)"
                        value={newPlayerName}
                        onChange={(e) => setNewPlayerName(e.target.value)}
                        className="flex-1 bg-[#0F0F0F] border border-white/10 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#FF4E00]"
                      />
                      <select
                        id="new-player-token-picker"
                        value={newPlayerToken}
                        onChange={(e) => setNewPlayerToken(e.target.value)}
                        className="bg-[#0F0F0F] border border-white/10 text-xs px-2.5 rounded-lg text-slate-200 cursor-pointer focus:outline-none"
                      >
                        <option value="🏎️">🏎️ Racer</option>
                        <option value="🛸">🛸 Saucer</option>
                        <option value="🦕">🦕 Rex</option>
                        <option value="🚢">🚢 Battleship</option>
                        <option value="🐈">🐈 Cat</option>
                        <option value="👢">Boot</option>
                      </select>
                    </div>
                    <div className="flex justify-between items-center bg-[#0F0F0F] p-2 rounded-lg border border-white/5">
                      <span className="text-[9px] text-white/40 font-mono uppercase tracking-widest">Color Tag:</span>
                      <div className="flex space-x-1.5">
                        {['#EA1E24', '#1B5E20', '#C25900', '#7B2CBF', '#0077B6'].map(col => (
                          <button
                            key={col}
                            type="button"
                            onClick={() => setNewPlayerColor(col)}
                            className={`w-4 h-4 rounded-full border border-white/20 relative cursor-pointer ${
                              newPlayerColor === col ? 'ring-2 ring-[#FF4E00] scale-110' : ''
                            }`}
                            style={{ backgroundColor: col }}
                          />
                        ))}
                      </div>
                      <button
                        id="btn-submit-new-player"
                        type="submit"
                        className="bg-[#151515] hover:bg-white/5 font-bold text-[9px] text-[#FF4E00] py-1.5 px-3 rounded uppercase border border-white/5 tracking-widest transition cursor-pointer"
                      >
                        Enroll User
                      </button>
                    </div>
                  </form>

                </div>
              </div>

              {/* REAL-TIME LEDGER OVERVIEW AT BOTTOM */}
              <div className="bg-[#151515] border border-white/10 p-6 rounded-xl shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-3 h-3 bg-[#FF4E00]" />
                
                <div className="flex items-center justify-between border-b border-white/5 pb-3.5 mb-3.5">
                  <h3 className="text-[10px] uppercase font-bold text-white/40 tracking-widest font-mono">Live Bank Journal</h3>
                  <button
                    id="shortcut-switch-ledger"
                    onClick={() => setActiveTab('ledger')}
                    className="text-[9px] font-bold uppercase tracking-widest text-[#FF4E00] hover:underline cursor-pointer"
                  >
                    Open Auditor Desk
                  </button>
                </div>

                <div className="divide-y divide-white/5 max-h-40 overflow-y-auto pr-1">
                  {history.slice(0, 4).map(item => (
                    <div key={item.id} className="py-2.5 text-xs flex justify-between gap-3 text-white/85">
                      <span className="line-clamp-1 select-all uppercase text-[11px] font-mono tracking-wide">{item.description}</span>
                      <span className="text-[9px] font-mono text-white/40 shrink-0 select-none">
                        {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        )}

        {/* TAB 2: PROPERTIES BENTO */}
        {activeTab === 'properties' && (
          <PropertyBento
            properties={properties}
            players={players}
            buyProperty={buyProperty}
            auctionProperty={auctionProperty}
            payRent={payRent}
            buildHouse={buildHouse}
            toggleMortgage={toggleMortgage}
            executeTrade={executeTrade}
            activePlayerId={activePlayerId}
          />
        )}

        {/* TAB 5: PEER TRADING DESK */}
        {activeTab === 'trading' && (
          <PropertyTrading
            players={players}
            properties={properties}
            tradeRequests={tradeRequests}
            onProposeTrade={(req) => {
              const newReq: TradeRequest = {
                ...req,
                id: `trade_${Date.now()}`,
                status: 'PENDING' as const,
                timestamp: Date.now()
              };
              setTradeRequests(prev => [newReq, ...prev]);
              showBanner(`📩 Proposal registered and sent to ${players[req.toPlayerId]?.name}!`);
              triggerBeep('success');
              logEvent('TRADE', `📩 [Trade Proposal] ${players[req.fromPlayerId]?.name} proposed asset swap to ${players[req.toPlayerId]?.name}.`, 0, req.fromPlayerId, req.toPlayerId);
            }}
            onAcceptTrade={(tradeId) => {
              const req = tradeRequests.find(t => t.id === tradeId);
              if (!req) return;
              
              // Apply real dynamic trade swap changes
              handleComprehensiveTrade(
                req.fromPlayerId,
                req.toPlayerId,
                req.cashFromA,
                req.propertiesFromA,
                req.jailCardsFromA,
                req.cashFromB,
                req.propertiesFromB,
                req.jailCardsFromB
              );

              // Update status
              setTradeRequests(prev => prev.map(t => t.id === tradeId ? { ...t, status: 'ACCEPTED' as const } : t));
            }}
            onDeclineTrade={(tradeId) => {
              const req = tradeRequests.find(t => t.id === tradeId);
              if (!req) return;
              setTradeRequests(prev => prev.map(t => t.id === tradeId ? { ...t, status: 'DECLINED' as const } : t));
              logEvent('TRADE', `❌ [Trade Declined] ${players[req.toPlayerId]?.name} declined the offer from ${players[req.fromPlayerId]?.name}.`, 0, req.fromPlayerId, req.toPlayerId);
              showBanner("Trade proposal declined.");
              triggerBeep('fail');
            }}
          />
        )}

        {/* TAB 3: TRANSACTION AUDITOR HISTORY */}
        {activeTab === 'ledger' && (
          <HistoryLedger
            history={history}
            players={players}
          />
        )}

        {/* TAB 4: CARD GENERATOR PRINT SHEETS */}
        {activeTab === 'generator' && (
          <CardGenerator />
        )}

          </>
        )}

      </main>

      {/* FOOTER BAR */}
      <footer className="border-t border-white/10 pt-6 max-w-7xl mx-auto w-full px-6 text-center text-[9px] text-white/30 flex flex-col md:flex-row justify-between gap-4 font-mono uppercase tracking-widest select-none">
        <div>
          <span>© 2026 British Board Authority. Licensed for private physical gameplay companion use.</span>
        </div>
        <div className="flex justify-center space-x-3.5">
          <span className="hover:text-white transition text-[#FF4E00] cursor-pointer">Official Rules Enforced</span>
          <span>•</span>
          <span className="hover:text-white transition text-[#FF4E00] cursor-pointer">Sticker calibration sheet active</span>
        </div>
      </footer>

    </div>
  );
}
