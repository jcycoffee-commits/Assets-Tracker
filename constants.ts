
import { ItemData, PredefinedIcon } from './types';
import { PiggyBankIcon } from './components/icons/PiggyBankIcon';
import { CreditCardIcon } from './components/icons/CreditCardIcon';
import { BuildingIcon } from './components/icons/BuildingIcon';
import { StarIcon } from './components/icons/StarIcon';
import { HeartIcon } from './components/icons/HeartIcon';
import { LightningBoltIcon } from './components/icons/LightningBoltIcon';
import { DefaultItemIcon } from './components/icons/DefaultItemIcon'; // For item picker preview

// Import new account icons
import { AnalyticsChartIcon } from './components/icons/AnalyticsChartIcon';
import { SafeIcon } from './components/icons/SafeIcon';
import { CoinsIcon } from './components/icons/CoinsIcon';
import { WalletIcon } from './components/icons/WalletIcon';
import { CarIcon } from './components/icons/CarIcon';
import { HouseIcon } from './components/icons/HouseIcon';
import { TreeIcon } from './components/icons/TreeIcon';
import { GemIcon } from './components/icons/GemIcon';
import { ComputerIcon } from './components/icons/ComputerIcon';
import { BriefcaseIcon } from './components/icons/BriefcaseIcon';
import { ArtIcon } from './components/icons/ArtIcon';
import { BoxIcon } from './components/icons/BoxIcon';
import { PlaneIcon } from './components/icons/PlaneIcon';
import { GiftIcon } from './components/icons/GiftIcon';
import { TagIcon } from './components/icons/TagIcon';
import { StockGraphUpIcon } from './components/icons/StockGraphUpIcon';
import { PercentageIcon } from './components/icons/PercentageIcon';
import { ServerIcon } from './components/icons/ServerIcon';
import { ChipIcon } from './components/icons/ChipIcon';
import { BookOpenIcon as LibraryBookIcon } from './components/icons/BookOpenIcon'; // Renaming for clarity as it's for 'library/collectibles'


export const APP_NAME = "Assets Tracker"; 
export const APP_SUBTITLE = "Offline Tracker";

export const TARGET_CURRENCY = "USD"; 

export const ACCOUNTS_STORAGE_KEY = 'itemKeeperAccounts_v2'; 
export const TRANSACTIONS_STORAGE_KEY = 'itemKeeperTransactions_v1';
export const CUSTOM_APPEARANCES_STORAGE_KEY = 'customItemAppearances_v1';
export const THEME_STORAGE_KEY = 'isDayMode_v1';
export const ACCOUNT_SORT_PREFERENCE_STORAGE_KEY = 'accountSortPreference_v1';
export const LANGUAGE_PREFERENCE_STORAGE_KEY = 'languagePreference_v1'; 
export const SAMPLE_DATA_INFO_DISMISSED_KEY = 'assetsTracker_sampleInfoDismissed_v1'; // New key

export const BACKUP_FORMAT_VERSION = 1;
export const BACKUP_FILE_EXTENSION = '.json';
export const BACKUP_FILE_NAME_PREFIX = APP_NAME.replace(/\s/g, '') + '_Backup_'; 

export const MAX_DECIMAL_PLACES = 8; 
export const MAX_IMAGE_UPLOAD_SIZE_KB = 50; // Max image upload size in KB

export const COLOR_WHITE_PALETTE = '#F8F9FA'; // A nice, soft white

export const ACCOUNT_COLORS_PALETTE: string[] = [
  '#3B82F6', '#10B981', '#06B6D4', '#F59E0B', '#F97316', '#EAB308',
  '#EF4444', '#EC4899', '#F43F5E', '#8B5CF6', '#6366F1', '#D946EF',
  '#A855F7', '#22C55E', '#84CC16', '#0EA5E9', '#14B8A6', '#7E22CE',
  '#BE123C', '#D97706', '#0284C7', '#0891B2', '#64748B', '#475569',
  '#78350F', COLOR_WHITE_PALETTE, // Added white color
];

export const CUSTOM_ITEM_ICON_COLORS_PALETTE: string[] = [
  ...new Set(ACCOUNT_COLORS_PALETTE), 
  '#A855F7', '#84CC16', '#22D3EE', '#F97316', '#EAB308',
  '#EC4899', '#14B8A6', '#0EA5E9', '#F43F5E', '#6D28D9',
  '#6B7280', 
].filter((value, index, self) => self.indexOf(value) === index); 

export const FALLBACK_DEFAULT_COLOR = '#6B7280'; // New constant for default item color

export const ITEM_DATA: ItemData = {
  USD: { name: 'US Dollar', defaultColor: '#10B981' },
  EUR: { name: 'Euro', defaultColor: '#3B82F6' },
  GBP: { name: 'British Pound', defaultColor: '#8B5CF6' },
  MYR: { name: 'Malaysian Ringgit', defaultColor: '#2DD4BF' }, // New
  JPY: { name: 'Japanese Yen', defaultColor: '#EF4444' },
  BTC: { name: 'Bitcoin', defaultColor: '#F59E0B' },
  ETH: { name: 'Ethereum', defaultColor: '#6366F1' },
  USDT: { name: 'Tether', defaultColor: '#22C55E' }, // New
  GOLD: { name: 'Gold (oz)', defaultColor: '#EAB308' },
  SILVER: { name: 'Silver (oz)', defaultColor: '#9CA3AF' },
  KG: { name: 'Kilogram', defaultColor: '#06B6D4' },
  LITER: { name: 'Liter', defaultColor: '#22D3EE'},
  // DEFAULT: { name: 'Default Item', defaultColor: '#6B7280' }, // Removed
};

export const COMMON_ITEM_SUGGESTIONS: string[] = [
  "USD", "EUR", "GBP", "MYR", "JPY", "BTC", "ETH", "USDT", "GOLD", "SILVER", "KG", "LITER", "POINTS", "MILES" // Updated
];

export const COMMON_ACCOUNT_TYPE_SUGGESTIONS: string[] = [
  'Bank', 
  'Card-Credit Card', 
  'Card-Virtual Debit Card', 
  'Cash', 
  'Crypto Wallet', 
  'Crypto Exchange', 
  'Stocks',
  'Real Estate',
  'Collectibles',
  'Other 1',
  'Other 2'
];

export const PREDEFINED_ACCOUNT_ICONS: PredefinedIcon[] = [
  { key: 'piggy_bank', name: 'Piggy Bank', component: PiggyBankIcon },
  { key: 'credit_card', name: 'Card', component: CreditCardIcon },
  { key: 'building', name: 'Building', component: BuildingIcon },
  { key: 'analytics_chart', name: 'Analytics', component: AnalyticsChartIcon },
  { key: 'safe', name: 'Safe', component: SafeIcon },
  { key: 'coins', name: 'Coins', component: CoinsIcon },
  { key: 'wallet', name: 'Wallet', component: WalletIcon },
  { key: 'car', name: 'Car', component: CarIcon },
  { key: 'house', name: 'House', component: HouseIcon },
  { key: 'tree', name: 'Tree/Land', component: TreeIcon },
  { key: 'gem', name: 'Gem/Jewelry', component: GemIcon },
  { key: 'computer', name: 'Computer/Digital', component: ComputerIcon },
  { key: 'briefcase', name: 'Briefcase/Business', component: BriefcaseIcon },
  { key: 'art', name: 'Art/Palette', component: ArtIcon },
  { key: 'box', name: 'Box/Storage', component: BoxIcon },
  { key: 'plane', name: 'Plane/Travel', component: PlaneIcon },
  { key: 'gift', name: 'Gift', component: GiftIcon },
  { key: 'tag', name: 'Tag/Label', component: TagIcon },
  { key: 'stock_graph_up', name: 'Stock Chart Up', component: StockGraphUpIcon },
  { key: 'percentage', name: 'Percentage/Interest', component: PercentageIcon },
  { key: 'server', name: 'Server/Digital Asset', component: ServerIcon },
  { key: 'chip', name: 'Chip/Tech', component: ChipIcon },
  { key: 'library_book', name: 'Book/Collection', component: LibraryBookIcon },
];

export const PREDEFINED_ITEM_ICONS: PredefinedIcon[] = [
  { key: 'star', name: 'Star', component: StarIcon },
  { key: 'heart', name: 'Heart', component: HeartIcon },
  { key: 'lightning_bolt', name: 'Bolt', component: LightningBoltIcon },
  // Can add more general purpose icons for items
  // { key: 'default_circle', name: 'Color Circle', component: DefaultItemIcon } // Special case if needed
];


export const UI_ICON_SIZE = 'w-6 h-6'; 
export const ITEM_ICON_SIZE_SM = 'w-5 h-5'; 
export const ITEM_ICON_SIZE_MD = 'w-8 h-8'; 
export const ITEM_ICON_SIZE_LG = 'w-10 h-10'; // For image previews

export const NOTIFICATION_TIMEOUT = 3000; 
export const SUPPORTED_LANGUAGES = ['en']; 
export const DEFAULT_LANGUAGE = 'en';

export const PREDEFINED_DATE_RANGES = [
  { key: 'ALL_TIME', label: 'All Time' },
  { key: 'LAST_MONTH', label: 'Last Month' },
  { key: 'LAST_90_DAYS', label: 'Last 90 Days' },
  { key: 'YEAR_TO_DATE', label: 'Year to Date' },
  { key: 'CUSTOM', label: 'Custom Range' },
] as const; // `as const` ensures type safety for keys
