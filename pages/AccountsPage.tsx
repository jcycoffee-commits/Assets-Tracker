
import React, { ChangeEvent } from 'react'; // Added ChangeEvent
import { useData } from '../contexts/DataContext';
import { useModal } from '../contexts/ModalContext';
import { AccountCard } from '../components/accounts/AccountCard';
import { AddAccountForm } from '../components/forms/AddAccountForm';
import { Button } from '../components/ui/Button';
import { PlusIcon } from '../components/icons/PlusIcon';
import { Select } from '../components/ui/Select';
import { ItemAccount, AccountSortOption } from '../types'; // Removed AccountType
import { UI_ICON_SIZE } from '../constants'; // Removed ACCOUNT_TYPE_ORDER
import { useAccountSortPreference } from '../hooks/useAccountSortPreference';

// Helper to capitalize first letter of each word in a string and make it plural (simple 's')
const formatAccountTypeLabel = (type: string): string => {
  if (!type) return 'Other Accounts';
  const capitalized = type.toLowerCase().split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  // Simple pluralization: add 's' if not already ending with 's' (and not empty)
  return capitalized.endsWith('s') ? capitalized : `${capitalized}s`;
};


export const AccountsPage: React.FC = () => {
  const { accounts } = useData();
  const { openModal, closeModal } = useModal();
  const [sortOption, setSortOption] = useAccountSortPreference();

  const handleOpenAddAccountModal = () => {
    openModal("Create New Account", <AddAccountForm onClose={closeModal} onSuccess={() => closeModal()} />);
  };

  const sortedAndGroupedAccounts = React.useMemo(() => {
    let sorted = [...accounts];

    switch (sortOption) {
      case AccountSortOption.NAME_ASC:
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case AccountSortOption.NAME_DESC:
        sorted.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case AccountSortOption.DATE_DESC:
        sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case AccountSortOption.DATE_ASC:
      default: // Default sort
        sorted.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        break;
    }

    if (sortOption === AccountSortOption.GROUP_TYPE_NAME_ASC || sortOption === AccountSortOption.GROUP_TYPE_DATE_ASC) {
      const grouped: { [key: string]: ItemAccount[] } = {}; // Key is accountType string
      sorted.forEach(acc => {
        const typeKey = acc.accountType || 'Other'; // Default to 'Other' if type is empty
        if (!grouped[typeKey]) {
          grouped[typeKey] = [];
        }
        grouped[typeKey]!.push(acc);
      });

      // Sort within groups
      for (const type in grouped) {
        grouped[type]?.sort((a, b) => {
          if (sortOption === AccountSortOption.GROUP_TYPE_NAME_ASC) {
            return a.name.localeCompare(b.name);
          }
          // GROUP_TYPE_DATE_ASC (Oldest first)
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        });
      }
      return grouped;
    }
    return sorted;
  }, [accounts, sortOption]);

  const sortOptionsList = [
    { value: AccountSortOption.DATE_ASC, label: 'Sort: Creation (Oldest)' },
    { value: AccountSortOption.DATE_DESC, label: 'Sort: Creation (Newest)' },
    { value: AccountSortOption.NAME_ASC, label: 'Sort: Name (A-Z)' },
    { value: AccountSortOption.NAME_DESC, label: 'Sort: Name (Z-A)' },
    { value: AccountSortOption.GROUP_TYPE_NAME_ASC, label: 'Group: Type (Name A-Z)' },
    { value: AccountSortOption.GROUP_TYPE_DATE_ASC, label: 'Group: Type (Oldest First)' },
  ];
  
  const renderAccounts = () => {
    if (accounts.length === 0) {
      return (
        <div className="text-center py-10">
          <p className="text-text_muted text-lg mb-4">No accounts yet. Create one to get started!</p>
          <Button onClick={handleOpenAddAccountModal} leftIcon={<PlusIcon className="w-5 h-5"/>}>
            Create Account
          </Button>
        </div>
      );
    }

    if (Array.isArray(sortedAndGroupedAccounts)) { // Not grouped
      return sortedAndGroupedAccounts.map(account => (
        <AccountCard key={account.id} account={account} />
      ));
    } else { // Grouped
      const sortedGroupKeys = Object.keys(sortedAndGroupedAccounts).sort((a,b) => a.localeCompare(b));
      
      return sortedGroupKeys.map(typeKey => {
        const groupAccounts = sortedAndGroupedAccounts[typeKey];
        if (!groupAccounts || groupAccounts.length === 0) return null;
        
        const accountTypeLabel = formatAccountTypeLabel(typeKey);

        return (
          <div key={typeKey} className="mb-6">
            <h3 className="text-md font-semibold text-text_muted uppercase tracking-wider mb-2 border-b border-border_main pb-1">
              {accountTypeLabel}
            </h3>
            {groupAccounts.map(account => (
              <AccountCard key={account.id} account={account} />
            ))}
          </div>
        );
      }).filter(Boolean); // Remove null entries for empty groups
    }
  };


  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4 p-4 bg-card_bg rounded-lg card-solid">
        <h2 className="text-2xl font-semibold text-accent_green text-solid">My Accounts</h2>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <Select
            id="accountSort"
            value={sortOption}
            onChange={(e: ChangeEvent<HTMLSelectElement>) => setSortOption(e.target.value as AccountSortOption)}
            options={sortOptionsList}
            wrapperClassName="mb-0 w-full sm:w-auto"
            aria-label="Sort accounts by"
          />
          <Button onClick={handleOpenAddAccountModal} leftIcon={<PlusIcon className={UI_ICON_SIZE} />} className="w-full sm:w-auto">
            New Account
          </Button>
        </div>
      </div>
      {renderAccounts()}
    </div>
  );
};
