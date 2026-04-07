
import React, { useState, useMemo, ChangeEvent } from 'react'; 
import { useData } from '../contexts/DataContext';
import { ItemAccount, GlobalItemSummary, GlobalSummarySortOption, AccountSortOption, Transaction } from '../types';
import { ItemSummaryCard } from '../components/dashboard/ItemSummaryCard';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import { PlusIcon } from '../components/icons/PlusIcon';
import { useModal } from '../contexts/ModalContext';
import { AddAccountForm } from '../components/forms/AddAccountForm';
import { AddTransactionForm } from '../components/forms/AddTransactionForm';
import { APP_NAME, TARGET_CURRENCY, MAX_DECIMAL_PLACES, UI_ICON_SIZE, ITEM_ICON_SIZE_SM, PREDEFINED_ACCOUNT_ICONS } from '../constants';
import { TransactionHistoryModalContent } from '../components/transactions/TransactionHistoryModalContent';
import { useAccountSortPreference } from '../hooks/useAccountSortPreference'; 
import { useNavigate }  from 'react-router-dom'; // Changed useHistory to useNavigate
import { ChartPieIcon } from '../components/icons/ChartPieIcon';
import { AccountsIcon } from '../components/icons/AccountsIcon';

const capitalizeWords = (str: string) => str.toLowerCase().split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

export const DashboardPage: React.FC = () => {
  const { accounts, transactions, getAccountHoldings, getAccountById } = useData();
  const { openModal, closeModal } = useModal();
  const navigate = useNavigate(); // Changed history to navigate

  const [globalSort, setGlobalSort] = useState<GlobalSummarySortOption>(GlobalSummarySortOption.ITEM_SYMBOL_ASC);
  const [accountDashboardSort, setAccountDashboardSort] = useAccountSortPreference(); 
  
  const globalItemSummaries = useMemo((): GlobalItemSummary[] => {
    const summaryMap: Record<string, GlobalItemSummary> = {};

    transactions.forEach(tx => {
      const account = getAccountById(tx.accountId);
      if (!account) return;

      if (!summaryMap[tx.itemSymbol]) {
        summaryMap[tx.itemSymbol] = {
          itemSymbol: tx.itemSymbol,
          totalAmount: 0,
          accountsHolding: [],
        };
      }
      
      const amountChange = tx.type === 'IN' ? tx.amount : -tx.amount;
      summaryMap[tx.itemSymbol].totalAmount += amountChange;

      let accHoldingEntry = summaryMap[tx.itemSymbol].accountsHolding.find(ah => ah.accountId === tx.accountId);
      if (!accHoldingEntry) {
        accHoldingEntry = { 
            accountId: tx.accountId, 
            accountName: account.name, 
            accountColor: account.color, 
            accountIconKey: account.vectorIconKey, // Add icon key here
            amount: 0 
        };
        summaryMap[tx.itemSymbol].accountsHolding.push(accHoldingEntry);
      }
      accHoldingEntry.amount += amountChange;
    });
    
    return Object.values(summaryMap)
      .map(summary => ({
        ...summary,
        accountsHolding: summary.accountsHolding.filter(ah => ah.amount !== 0) 
      }))
      .filter(summary => summary.totalAmount !== 0 && summary.accountsHolding.length > 0) 
      .sort((a, b) => {
      switch (globalSort) {
        case GlobalSummarySortOption.ITEM_SYMBOL_DESC: return b.itemSymbol.localeCompare(a.itemSymbol);
        case GlobalSummarySortOption.TOTAL_AMOUNT_ASC: return a.totalAmount - b.totalAmount;
        case GlobalSummarySortOption.TOTAL_AMOUNT_DESC: return b.totalAmount - a.totalAmount;
        case GlobalSummarySortOption.NUM_ACCOUNTS_ASC: return a.accountsHolding.length - b.accountsHolding.length;
        case GlobalSummarySortOption.NUM_ACCOUNTS_DESC: return b.accountsHolding.length - a.accountsHolding.length;
        case GlobalSummarySortOption.ITEM_SYMBOL_ASC:
        default:
          return a.itemSymbol.localeCompare(b.itemSymbol);
      }
    });
  }, [transactions, accounts, globalSort, getAccountById]); 
  
  const groupedAndSortedAccounts = useMemo(() => {
    const grouped: Record<string, ItemAccount[]> = {}; 
    
    accounts.forEach(acc => {
      const typeKey = acc.accountType; 
      if (!grouped[typeKey]) {
        grouped[typeKey] = [];
      }
      grouped[typeKey]!.push(acc);
    });

    for (const type in grouped) {
      grouped[type]?.sort((a, b) => {
        switch (accountDashboardSort) {
          case AccountSortOption.NAME_ASC: return a.name.localeCompare(b.name);
          case AccountSortOption.NAME_DESC: return b.name.localeCompare(a.name);
          case AccountSortOption.DATE_DESC: return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
          case AccountSortOption.DATE_ASC:
          default:
            return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        }
      });
    }

    const orderedGroupedAccounts: Array<{ type: string, accounts: ItemAccount[], typeLabel: string }> = [];
    const sortedTypeKeys = Object.keys(grouped).sort((a, b) => a.localeCompare(b));

    sortedTypeKeys.forEach(typeKey => {
        if (grouped[typeKey] && grouped[typeKey]!.length > 0) {
            let label = capitalizeWords(typeKey);
            if (!label.endsWith('s')) { 
                label += 's';
            }
            orderedGroupedAccounts.push({
                type: typeKey,
                accounts: grouped[typeKey]!,
                typeLabel: label,
            });
        }
    });
    return orderedGroupedAccounts;
  }, [accounts, accountDashboardSort]);


  const handleOpenAddAccountModal = () => openModal("Create New Account", <AddAccountForm onClose={closeModal} onSuccess={() => closeModal()} />);
  const handleOpenAddTransactionModal = () => {
    if (accounts.length === 0) {
       if (window.confirm("You need an account to add a transaction. Create one now?")) {
            handleOpenAddAccountModal();
       }
       return;
    }
    openModal("Add New Transaction", <AddTransactionForm onClose={closeModal} onSuccess={() => closeModal()} />);
  }

  const handleAccountClick = (accountId: string) => {
    const account = getAccountById(accountId);
    if (account) {
      openModal(
        `Transactions for ${account.name}`,
        <TransactionHistoryModalContent accountId={accountId} />,
        'lg'
      );
    }
  };


  if (accounts.length === 0 && transactions.length === 0) {
    return (
      <div className="text-center py-10">
        <h2 className="text-2xl font-semibold text-accent_green text-solid mb-4">Welcome to {APP_NAME}!</h2>
        <p className="text-text_muted mb-6">Start by adding an account to track your items.</p>
        <Button onClick={handleOpenAddAccountModal} leftIcon={<PlusIcon className="w-5 h-5"/>}>
          Create First Account
        </Button>
      </div>
    );
  }


  return (
    <div className="space-y-8">
      <section>
        <div className="flex flex-col sm:flex-row justify-between items-baseline mb-4">
            <h2 className="text-xl font-semibold text-text_main text-solid mb-3 pb-2 border-b border-border_main w-full sm:w-auto flex items-center gap-x-2">
                <ChartPieIcon className={UI_ICON_SIZE} />
                Assets Summary
            </h2>
          <Select
            id="globalSort"
            value={globalSort}
            onChange={(e: ChangeEvent<HTMLSelectElement>) => setGlobalSort(e.target.value as GlobalSummarySortOption)}
            options={[
              { value: GlobalSummarySortOption.ITEM_SYMBOL_ASC, label: 'Sort by Symbol (A-Z)' },
              { value: GlobalSummarySortOption.ITEM_SYMBOL_DESC, label: 'Sort by Symbol (Z-A)' },
              { value: GlobalSummarySortOption.TOTAL_AMOUNT_DESC, label: 'Sort by Amount (Max-Min)' },
              { value: GlobalSummarySortOption.TOTAL_AMOUNT_ASC, label: 'Sort by Amount (Min-Max)' },
              { value: GlobalSummarySortOption.NUM_ACCOUNTS_DESC, label: 'Sort by Accounts (Most First)' },
              { value: GlobalSummarySortOption.NUM_ACCOUNTS_ASC, label: 'Sort by Accounts (Fewest First)' },
            ]}
            wrapperClassName="mb-0 w-full sm:w-auto sm:ml-4"
          />
        </div>
        {globalItemSummaries.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {globalItemSummaries.map(summary => (
              <ItemSummaryCard key={summary.itemSymbol} summary={summary} />
            ))}
          </div>
        ) : (
          <div className="text-center py-6 bg-card_bg rounded-lg card-solid">
            <p className="text-text_muted">No items with balance found.</p>
            <p className="text-sm text-text_muted mt-1">Add transactions to see summaries here.</p>
             <Button onClick={handleOpenAddTransactionModal} className="mt-4" variant="secondary" size="sm">Add Transaction</Button>
          </div>
        )}
      </section>

      <section>
        <div className="flex flex-col sm:flex-row justify-between items-baseline mb-1">
          <h2 className="text-xl font-semibold text-text_main text-solid mb-3 pb-2 border-b border-border_main w-full flex items-center gap-x-2">
            <AccountsIcon className={UI_ICON_SIZE} />
            Accounts Overview
            </h2>
        </div>
        <div className="mb-4">
           <Select
            id="accountDashboardSort"
            value={accountDashboardSort}
            onChange={(e: ChangeEvent<HTMLSelectElement>) => setAccountDashboardSort(e.target.value as AccountSortOption)}
            options={[
                { value: AccountSortOption.DATE_ASC, label: 'Sort by Creation (Oldest)' },
                { value: AccountSortOption.DATE_DESC, label: 'Sort by Creation (Newest)' },
                { value: AccountSortOption.NAME_ASC, label: 'Sort by Name (A-Z)' },
                { value: AccountSortOption.NAME_DESC, label: 'Sort by Name (Z-A)' },
            ]}
            wrapperClassName="mb-0 w-full sm:w-auto"
          />
        </div>

        {groupedAndSortedAccounts.length > 0 ? (
          <div className="space-y-6">
            {groupedAndSortedAccounts.map(({ type, accounts: accsInGroup, typeLabel }) => (
              <div key={type}>
                <div className="flex justify-between items-baseline border-b border-border_main pb-1 mb-3">
                    <h3 className="text-md font-semibold text-text_muted">
                        {typeLabel}
                    </h3>
                </div>
                <div className="space-y-3">
                  {accsInGroup.map(acc => {
                    const holdings = getAccountHoldings(acc.id);
                    const AccountIcon = PREDEFINED_ACCOUNT_ICONS.find(icon => icon.key === acc.vectorIconKey)?.component;
                    return (
                      <div 
                        key={acc.id} 
                        onClick={() => handleAccountClick(acc.id)}
                        className="flex items-center justify-between p-3 bg-card_bg rounded-lg card-solid hover:bg-opacity-80 transition-all duration-200 cursor-pointer"
                        role="button"
                        tabIndex={0}
                        onKeyPress={(e) => (e.key === 'Enter' || e.key === ' ') && handleAccountClick(acc.id)}
                      >
                        <div className="flex items-center min-w-0">
                          {AccountIcon ? (
                             <AccountIcon className="w-6 h-6 mr-2.5 shrink-0" color={acc.color} />
                          ) : (
                             <span className="w-3 h-3 rounded-full mr-3 shrink-0" style={{ backgroundColor: acc.color }}></span>
                          )}
                          <span className="font-medium text-text_main truncate">{acc.name}</span>
                        </div>
                        <span className="text-sm text-text_muted text-right shrink-0 ml-2">
                          {holdings.length} item{holdings.length !== 1 ? 's' : ''}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 bg-card_bg rounded-lg card-solid">
            <p className="text-text_muted">No accounts created yet.</p>
            <Button onClick={() => navigate('/accounts')} className="mt-4" variant="secondary" size="sm">Manage Accounts</Button> {/* Changed history.push to navigate */}
          </div>
        )}
      </section>
    </div>
  );
};