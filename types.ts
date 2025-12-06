export interface Domain {
  name: string;
  extension: string;
  price: number;
  isAvailable: boolean;
  isPremium?: boolean;
  aiSuggestion?: boolean; // If true, suggested by Gemini
  description?: string; // AI generated reason
}

export interface RegisteredDomain {
  id: string;
  name: string;
  purchaseDate: string;
  expiryDate: string;
  autoRenew: boolean;
  status: 'active' | 'expired' | 'pending';
}

export interface CartItem extends Domain {
  years: number;
}

export enum PageView {
  HOME = 'HOME',
  DASHBOARD = 'DASHBOARD',
  CHECKOUT = 'CHECKOUT'
}
