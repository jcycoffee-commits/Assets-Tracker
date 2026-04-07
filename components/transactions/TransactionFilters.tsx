
import React from 'react';
import { ItemAccount, TransactionType } from '../../types';
import { Select } from '../ui/Select';
import { Input } from '../ui/Input';

interface TransactionFiltersProps {
  accounts: ItemAccount[];
  allItemSymbols: string[];
  filters: {
    type: 'ALL' | TransactionType;
    accountId: string; // 'ALL' or account.id
    itemSymbol: string;
  };
  onFilterChange: <K extends keyof TransactionFiltersProps['filters']>(
    key: K,
    value: TransactionFiltersProps['filters'][K]
  ) => void;
}

export const TransactionFilters: React.FC<TransactionFiltersProps> = ({
  accounts,
  allItemSymbols,
  filters,
  onFilterChange,
}) => {
  const accountOptions = [
    { value: 'ALL', label: 'All Accounts' },
    ...accounts.sort((a,b) => a.name.localeCompare(b.name)).map(acc => ({ value: acc.id, label: acc.name })),
  ];

  const typeOptions = [
    { value: 'ALL', label: 'All Types' },
    { value: TransactionType.IN, label: 'IN (Received)' },
    { value: TransactionType.OUT, label: 'OUT (Sent/Used)' },
  ];
  
  const itemSymbolDatalistId = "filter-item-symbol-suggestions";

  return (
    <div className="p-4 bg-card_bg rounded-lg card-solid mb-4 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Select
          label="Filter by Type"
          id="filterType"
          value={filters.type}
          onChange={(e) => onFilterChange('type', e.target.value as 'ALL' | TransactionType)}
          options={typeOptions}
          wrapperClassName="mb-0"
        />
        <Select
          label="Filter by Account"
          id="filterAccount"
          value={filters.accountId}
          onChange={(e) => onFilterChange('accountId', e.target.value)}
          options={accountOptions}
          wrapperClassName="mb-0"
        />
        <Input
          label="Filter by Item Symbol"
          id="filterItemSymbol"
          value={filters.itemSymbol}
          onChange={(e) => onFilterChange('itemSymbol', e.target.value)}
          placeholder="e.g., BTC, USD"
          list={itemSymbolDatalistId}
          wrapperClassName="mb-0"
        />
        <datalist id={itemSymbolDatalistId}>
            {allItemSymbols.map(symbol => <option key={symbol} value={symbol} />)}
        </datalist>
      </div>
    </div>
  );
};
