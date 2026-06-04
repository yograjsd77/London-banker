import { Card } from '../types';

export const cardLookupData: Record<string, Card> = {
  CARD_CHANCE_GO: {
    id: "CARD_CHANCE_GO",
    type: "CHANCE",
    description: "Advance to GO. Collect £200.",
    actionType: "ADD_CASH",
    amount: 200
  },
  CARD_CHANCE_SPEEDING: {
    id: "CARD_CHANCE_SPEEDING",
    type: "CHANCE",
    description: "Speeding fine £15.",
    actionType: "DEDUCT_CASH",
    amount: 15
  },
  CARD_CHANCE_JAIL_FREE: {
    id: "CARD_CHANCE_JAIL_FREE",
    type: "CHANCE",
    description: "Get Out Of Jail Free",
    actionType: "JAIL_FREE",
    amount: 0
  },
  CARD_CHANCE_SCHOOL: {
    id: "CARD_CHANCE_SCHOOL",
    type: "CHANCE",
    description: "Pay school fees of £150.",
    actionType: "DEDUCT_CASH",
    amount: 150
  },
  CARD_CHANCE_DIVIDEND: {
    id: "CARD_CHANCE_DIVIDEND",
    type: "CHANCE",
    description: "Bank pays you dividend of £50.",
    actionType: "ADD_CASH",
    amount: 50
  },
  CARD_CHANCE_LOAN: {
    id: "CARD_CHANCE_LOAN",
    type: "CHANCE",
    description: "Your building loan matures. Receive £150.",
    actionType: "ADD_CASH",
    amount: 150
  },
  CARD_CHANCE_DRUNK: {
    id: "CARD_CHANCE_DRUNK",
    type: "CHANCE",
    description: "Drunk in charge fine £20.",
    actionType: "DEDUCT_CASH",
    amount: 20
  },
  CARD_CHANCE_CROSSWORD: {
    id: "CARD_CHANCE_CROSSWORD",
    type: "CHANCE",
    description: "Won crossword competition. Collect £100.",
    actionType: "ADD_CASH",
    amount: 100
  },
  CARD_CHANCE_MAYFAIR: {
    id: "CARD_CHANCE_MAYFAIR",
    type: "CHANCE",
    description: "Advance to Mayfair.",
    actionType: "INFO",
    amount: 0
  },
  CARD_CHANCE_TRAFALGAR: {
    id: "CARD_CHANCE_TRAFALGAR",
    type: "CHANCE",
    description: "Advance to Trafalgar Square. If you pass GO, collect £200.",
    actionType: "INFO",
    amount: 0
  },
  CARD_CHANCE_MARYLEBONE: {
    id: "CARD_CHANCE_MARYLEBONE",
    type: "CHANCE",
    description: "Take a trip to Marylebone Station.",
    actionType: "INFO",
    amount: 0
  },
  CARD_CHANCE_PALL_MALL: {
    id: "CARD_CHANCE_PALL_MALL",
    type: "CHANCE",
    description: "Advance to Pall Mall.",
    actionType: "INFO",
    amount: 0
  },
  CARD_CHANCE_JAIL: {
    id: "CARD_CHANCE_JAIL",
    type: "CHANCE",
    description: "Go directly to Jail. Do not pass GO.",
    actionType: "INFO",
    amount: 0
  },
  CARD_CHANCE_BACK3: {
    id: "CARD_CHANCE_BACK3",
    type: "CHANCE",
    description: "Go back 3 spaces.",
    actionType: "INFO",
    amount: 0
  },
  CARD_CHEST_BEAUTY: {
    id: "CARD_CHEST_BEAUTY",
    type: "CHEST",
    description: "Second prize in beauty contest. Collect £10.",
    actionType: "ADD_CASH",
    amount: 10
  },
  CARD_CHEST_TAX_REFUND: {
    id: "CARD_CHEST_TAX_REFUND",
    type: "CHEST",
    description: "Income tax refund. Collect £20.",
    actionType: "ADD_CASH",
    amount: 20
  },
  CARD_CHEST_INSURANCE: {
    id: "CARD_CHEST_INSURANCE",
    type: "CHEST",
    description: "Pay insurance premium £50.",
    actionType: "DEDUCT_CASH",
    amount: 50
  },
  CARD_CHEST_ERROR: {
    id: "CARD_CHEST_ERROR",
    type: "CHEST",
    description: "Bank error in your favour. Collect £200.",
    actionType: "ADD_CASH",
    amount: 200
  },
  CARD_CHEST_INHERIT: {
    id: "CARD_CHEST_INHERIT",
    type: "CHEST",
    description: "You inherit £100.",
    actionType: "ADD_CASH",
    amount: 100
  },
  CARD_CHEST_ANNUITY: {
    id: "CARD_CHEST_ANNUITY",
    type: "CHEST",
    description: "Annuity matures. Collect £100.",
    actionType: "ADD_CASH",
    amount: 100
  },
  CARD_CHEST_STOCK: {
    id: "CARD_CHEST_STOCK",
    type: "CHEST",
    description: "Sale of stock. You get £50.",
    actionType: "ADD_CASH",
    amount: 50
  },
  CARD_CHEST_HOSPITAL: {
    id: "CARD_CHEST_HOSPITAL",
    type: "CHEST",
    description: "Pay hospital £100.",
    actionType: "DEDUCT_CASH",
    amount: 100
  },
  CARD_CHEST_DOCTOR: {
    id: "CARD_CHEST_DOCTOR",
    type: "CHEST",
    description: "Doctor's fee. Pay £50.",
    actionType: "DEDUCT_CASH",
    amount: 50
  },
  CARD_CHEST_PREFERENCE: {
    id: "CARD_CHEST_PREFERENCE",
    type: "CHEST",
    description: "Interest on 7% preference shares £25.",
    actionType: "ADD_CASH",
    amount: 25
  },
  CARD_CHEST_JAIL_FREE: {
    id: "CARD_CHEST_JAIL_FREE",
    type: "CHEST",
    description: "Get Out Of Jail Free",
    actionType: "JAIL_FREE",
    amount: 0
  },
  CARD_CHEST_JAIL: {
    id: "CARD_CHEST_JAIL",
    type: "CHEST",
    description: "Go directly to Jail. Do not pass GO.",
    actionType: "INFO",
    amount: 0
  },
  CARD_CHEST_OLD_KENT: {
    id: "CARD_CHEST_OLD_KENT",
    type: "CHEST",
    description: "Go back to Old Kent Road.",
    actionType: "INFO",
    amount: 0
  },
  CARD_CHEST_FINE: {
    id: "CARD_CHEST_FINE",
    type: "CHEST",
    description: "Pay a £10 fine or take a Chance card.",
    actionType: "INFO",
    amount: 0
  }
};
