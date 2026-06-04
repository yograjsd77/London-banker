export interface Player {
  id: string;
  name: string;
  token: string;
  cash: number;
  nfcUid: string | null;
  ownedPropertyIds: string[];
  jailFreeCards: number;
  color: string;
}

export interface Property {
  id: string;
  name: string;
  cost: number;
  houseCost: number;
  mortgageValue: number;
  colorGroup: 'Brown' | 'LightBlue' | 'Pink' | 'Orange' | 'Red' | 'Yellow' | 'Green' | 'DarkBlue' | 'Railroads' | 'Utilities';
  rentTiers: number[]; // e.g. [baseRent, 1House, 2Houses, 3Houses, 4Houses, Hotel]
  ownerId: string | null;
  housesCount: number; // 0-5 (5 is Hotel)
  isMortgaged: boolean;
}

export interface Card {
  id: string;
  type: 'CHANCE' | 'CHEST';
  description: string;
  actionType: 'ADD_CASH' | 'DEDUCT_CASH' | 'JAIL_FREE' | 'INFO';
  amount: number;
}

export type TransactionType =
  | 'GAME_INIT'
  | 'BANK_TRANSFER'
  | 'RENT_PAYMENT'
  | 'PROPERTY_PURCHASE'
  | 'PASS_GO'
  | 'DRAW_CARD'
  | 'HOUSE_BUILD'
  | 'MORTGAGE'
  | 'TRADE'
  | 'AUCTION'
  | 'MANUAL_CASH_ADJUST';

export interface TransactionLog {
  id: string;
  timestamp: number;
  type: TransactionType;
  description: string;
  amount: number;
  fromPlayerId: string | null;
  toPlayerId: string | null;
}

export interface TradeRequest {
  id: string;
  fromPlayerId: string;
  toPlayerId: string;
  cashFromA: number;
  propertiesFromA: string[];
  jailCardsFromA: number;
  cashFromB: number;
  propertiesFromB: string[];
  jailCardsFromB: number;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED';
  timestamp: number;
}

