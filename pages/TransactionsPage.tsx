
import React, { useState, useMemo } from 'react';
import { useData } from '../contexts/DataContext';
import { TransactionRow } from '../components/transactions/TransactionRow';
import { TransactionFilters } from '../components/transactions/TransactionFilters';
import { Button } from '../components/ui/Button';
import { PlusIcon } from '../components/icons/PlusIcon';
import { FilterIcon } from '../components/icons/FilterIcon'; // Corrected import for FilterIcon
import { useModal } from '../contexts/ModalContext';
import { AddTransactionForm } from '../components/forms/AddTransactionForm';
import { AddAccountForm } from '../components/forms/AddAccountForm'; // Added import for AddAccountForm
import { Transaction, TransactionType, ItemAccount } from '../types';
import { UI_ICON_SIZE } from '../constants';
import { getContrastTextColor } from '../utils/colorUtils';

export const TransactionsPage: React.FC = () => {
  const { accounts, transactions, getAllUniqueItemSymbols, getAccountById } = useData();
  const { openModal, closeModal } = useModal();

  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<{
    type: 'ALL' | TransactionType;
    accountId: string; // 'ALL' or account.id
    itemSymbol: string;
  }>({
    type: 'ALL',
    accountId: 'ALL',
    itemSymbol: '',
  });
  
  const [refreshKey, setRefreshKey] = useState(0); // Key to force re-render/re-filter

  const allItemSymbols = getAllUniqueItemSymbols();

  const handleFilterChange = <K extends keyof typeof filters>(key: K, value: typeof filters[K]
  ) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };
  
  const handleTransactionUpdate = () => {
    setRefreshKey(prev => prev + 1); // Increment key to trigger re-memoization
  };

  const filteredTransactions = useMemo(() => {
    // console.log("Filtering transactions, refreshKey:", refreshKey); // For debugging
    return transactions.filter(tx => {
      if (filters.type !== 'ALL' && tx.type !== filters.type) return false;
      if (filters.accountId !== 'ALL' && tx.accountId !== filters.accountId) return false;
      if (filters.itemSymbol && !tx.itemSymbol.toLowerCase().includes(filters.itemSymbol.toLowerCase())) return false;
      return true;
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transactions, filters, refreshKey]);

  // Group transactions by account
  const groupedTransactions = useMemo(() => {
    const groups: Record<string, Transaction[]> = {};
    filteredTransactions.forEach(tx => {
      if (!groups[tx.accountId]) {
        groups[tx.accountId] = [];
      }
      groups[tx.accountId].push(tx);
    });
    
    // Sort groups by account name if "All Accounts" is selected, otherwise only one group.
    // Then sort transactions within each group by date (newest first).
    const sortedGroupKeys = Object.keys(groups).sort((aKey, bKey) => {
        if (filters.accountId === 'ALL') {
            const accA = getAccountById(aKey);
            const accB = getAccountById(bKey);
            return (accA?.name || '').localeCompare(accB?.name || '');
        }
        return 0; // Only one group, no need to sort keys
    });

    const result: Array<{ account: ItemAccount | undefined, transactions: Transaction[] }> = [];
    sortedGroupKeys.forEach(accountId => {
        const account = getAccountById(accountId);
        const txsInGroup = groups[accountId].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        result.push({ account, transactions: txsInGroup });
    });
    return result;

  }, [filteredTransactions, filters.accountId, getAccountById]);


  const handleOpenAddTransactionModal = () => {
     if (accounts.length === 0) {
       if (window.confirm("You need an account to add a transaction. Create one now?")) {
            openModal("Create New Account", <AddAccountForm onClose={closeModal} onSuccess={() => closeModal()} />);
       }
       return;
    }
    openModal("Add New Transaction", <AddTransactionForm onClose={closeModal} onSuccess={() => { handleTransactionUpdate(); closeModal(); }} />);
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4 p-4 bg-card_bg rounded-lg card-solid">
        <h2 className="text-2xl font-semibold text-accent_green text-solid">Transactions</h2>
        <div className="flex gap-2 w-full sm:w-auto">
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            leftIcon={<FilterIcon className={UI_ICON_SIZE} />}
            aria-expanded={showFilters}
            className="w-full sm:w-auto"
          >
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </Button>
          <Button onClick={handleOpenAddTransactionModal} leftIcon={<PlusIcon className={UI_ICON_SIZE} />} className="w-full sm:w-auto">
            New Transaction
          </Button>
        </div>
      </div>

      {showFilters && (
        <TransactionFilters
          accounts={accounts}
          allItemSymbols={allItemSymbols}
          filters={filters}
          onFilterChange={handleFilterChange}
        />
      )}

      {accounts.length === 0 && transactions.length === 0 ? (
         <div className="text-center py-10">
            <p className="text-text_muted text-lg mb-4">No transactions recorded yet.</p>
            <Button onClick={handleOpenAddTransactionModal} leftIcon={<PlusIcon className="w-5 h-5"/>}>
              Add First Transaction
            </Button>
        </div>
      ) : filteredTransactions.length === 0 ? (
        <div className="text-center py-10 bg-card_bg rounded-lg card-solid">
          <p className="text-text_muted text-lg">No transactions match your current filters.</p>
          {filters.itemSymbol && <p className="text-sm text-text_muted">Try adjusting your search for "{filters.itemSymbol}".</p>}
        </div>
      ) : (
        <div className="space-y-6">
          {groupedTransactions.map(({ account, transactions: txsInGroup }) => (
            account ? (
              <div key={account.id}>
                <div 
                  className="sticky top-0 bg-opacity-90 backdrop-blur-sm z-10 p-2 rounded-t-md mb-1 card-solid" // Adjusted sticky properties, added card-solid
                  style={{ 
                    backgroundColor: account.color, 
                    color: getContrastTextColor(account.color) === 'light' ? 'var(--color-text-main)' : 'var(--color-text-inverted)' 
                  }}
                >
                  <h3 className="text-md font-semibold">{account.name}</h3>
                </div>
                <div className="space-y-3">
                  {txsInGroup.map(tx => (
                    <TransactionRow 
                        key={tx.id} 
                        transaction={tx} 
                        showAccountName={false} // Account name is in group header, so hide in row
                        onUpdate={handleTransactionUpdate}
                    />
                  ))}
                </div>
              </div>
            ) : null // Should not happen if data is consistent
          ))}
        </div>
      )}
    </div>
  );
};
