
import React from 'react'; // Added: Import React for FunctionComponent type

export enum AccountType {
  BANK = 'BANK',
  CRYPTO_WALLET = 'CRYPTO_WALLET',
  CRYPTO_EXCHANGE = 'CRYPTO_EXCHANGE',
  CASH = 'CASH',
  OTHER = 'OTHER',
}

export interface ItemAccount {
  id: string;
  name: string;
  color: string;
  createdAt: string; // ISO date string
  accountType: string; // Changed from AccountType enum to string
  vectorIconKey?: string; // Key for predefined vector icon for the account
}

export enum TransactionType {
  IN = 'IN',
  OUT = 'OUT',
}

export interface Transaction {
  id: string;
  accountId: string;
  itemSymbol: string; // e.g., "USD", "SKU101", "BTC". Always stored in uppercase
  date: string; // ISO date string
  amount: number; // positive value
  type: TransactionType;
  note?: string;
}

export interface CustomItemAppearanceData {
  color?: string; // Fallback circle color, or tint for vector icons
  imageDataUrl?: string; // base64 data URL for user-uploaded image
  vectorIconKey?: string; // Key to identify a predefined vector icon for an item
}

export type CustomItemAppearanceMap = Record<string, CustomItemAppearanceData>;

export interface BackupData {
  backupFormatVersion: number;
  accounts: ItemAccount[];
  transactions: Transaction[];
  customItemAppearances: CustomItemAppearanceMap;
}

export interface ItemInfo {
  name: string;
  defaultColor: string;
}

export type ItemData = Record<string, ItemInfo>;

export enum AccountSortOption {
  DATE_ASC = 'DATE_ASC', 
  DATE_DESC = 'DATE_DESC',
  NAME_ASC = 'NAME_ASC',
  NAME_DESC = 'NAME_DESC',
  GROUP_TYPE_NAME_ASC = 'GROUP_TYPE_NAME_ASC',
  GROUP_TYPE_DATE_ASC = 'GROUP_TYPE_DATE_ASC',
}

export enum GlobalSummarySortOption {
  ITEM_SYMBOL_ASC = 'ITEM_SYMBOL_ASC', 
  ITEM_SYMBOL_DESC = 'ITEM_SYMBOL_DESC',
  TOTAL_AMOUNT_DESC = 'TOTAL_AMOUNT_DESC',
  TOTAL_AMOUNT_ASC = 'TOTAL_AMOUNT_ASC',  
  NUM_ACCOUNTS_DESC = 'NUM_ACCOUNTS_DESC',
  NUM_ACCOUNTS_ASC = 'NUM_ACCOUNTS_ASC',  
}

export interface AccountHolding {
  itemSymbol: string;
  amount: number;
}

export interface GlobalItemSummary {
  itemSymbol: string;
  totalAmount: number;
  accountsHolding: Array<{ accountId: string; accountName: string; accountColor: string; accountIconKey?: string; amount: number }>;
}

export interface NotificationMessage {
  id:string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export interface ModalState {
  isOpen: boolean;
  title?: string;
  content?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export enum SearchResultType {
  ACCOUNT = 'ACCOUNT',
  TRANSACTION = 'TRANSACTION',
  GLOBAL_ITEM = 'GLOBAL_ITEM',
}

export interface SearchResultAccount {
  type: SearchResultType.ACCOUNT;
  id: string; 
  name: string;
  accountType: string; 
  color: string;
  vectorIconKey?: string;
  matchReason?: string; 
}

export interface SearchResultTransaction {
  type: SearchResultType.TRANSACTION;
  id: string; 
  accountId: string;
  accountName: string;
  accountColor: string;
  itemSymbol: string;
  amount: number;
  transactionType: TransactionType; 
  date: string;
  note?: string;
  matchReason?: string; 
}

export interface SearchResultGlobalItem {
  type: SearchResultType.GLOBAL_ITEM;
  itemSymbol: string;
  totalAmount: number;
  numAccounts: number;
  matchReason?: string;
}

export type SearchResult = SearchResultAccount | SearchResultTransaction | SearchResultGlobalItem;

export interface CategorizedSearchResults {
  accounts: SearchResultAccount[];
  transactions: SearchResultTransaction[];
  globalItems: SearchResultGlobalItem[];
}

// For predefined icons (both account and item, structure is same)
export interface PredefinedIcon {
  key: string;
  name: string;
  // Use a direct function signature for component type to avoid React.FC conflicts - Comment updated/obsolete by this change
  // component: (props: React.SVGProps<SVGSVGElement> & { color?: string }) => JSX.Element | null; // Old
  component: React.FunctionComponent<React.SVGProps<SVGSVGElement> & { color?: string }>; // New
}
