
import React, { useState } from 'react';
import { ItemAccount, AccountHolding } from '../../types';
import { useData } from '../../contexts/DataContext';
import { useModal } from '../../contexts/ModalContext';
import { Button } from '../ui/Button';
import { Tooltip } from '../ui/Tooltip';
import { PencilIcon } from '../icons/PencilIcon';
import { TrashIcon } from '../icons/TrashIcon';
import { PlusIcon } from '../icons/PlusIcon';
import { ChevronDownIcon } from '../icons/ChevronDownIcon';
import { ChevronUpIcon } from '../icons/ChevronUpIcon';
import { DownloadIcon } from '../icons/DownloadIcon'; // Changed from ExportIcon
import { ItemIcon } from '../items/ItemIcon'; // For holdings
import { EditAccountForm } from '../forms/EditAccountForm';
import { AddTransactionForm } from '../forms/AddTransactionForm';
import { UI_ICON_SIZE, MAX_DECIMAL_PLACES, PREDEFINED_ACCOUNT_ICONS } from '../../constants';
import { formatDate } from '../../utils/dateUtils';
import { TransactionHistoryModalContent } from '../transactions/TransactionHistoryModalContent';
import { ExportTransactionsModal } from '../modals/ExportTransactionsModal'; 

interface AccountCardProps {
  account: ItemAccount;
}

export const AccountCard: React.FC<AccountCardProps> = ({ account }) => {
  const { deleteAccount, getAccountHoldings } = useData();
  const { openModal, closeModal } = useModal();
  const [isExpanded, setIsExpanded] = useState(false);

  const holdings = getAccountHoldings(account.id);
  const accountTypeName = account.accountType.charAt(0).toUpperCase() + account.accountType.slice(1);

  const AccountIconComponent = PREDEFINED_ACCOUNT_ICONS.find(icon => icon.key === account.vectorIconKey)?.component;

  const handleEdit = () => {
    openModal(
      `Edit Account: ${account.name}`,
      <EditAccountForm account={account} onClose={closeModal} />
    );
  };

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete account "${account.name}" and all its transactions? This action cannot be undone.`)) {
      deleteAccount(account.id);
    }
  };

  const handleAddTransaction = () => {
    openModal(
      `Add Transaction to ${account.name}`,
      <AddTransactionForm initialAccountId={account.id} onClose={closeModal} />
    );
  };

  const handleViewTransactions = () => {
    openModal(
      `Transactions for ${account.name}`,
      <TransactionHistoryModalContent accountId={account.id} />,
      'lg'
    );
  };

  const handleExportTransactions = () => {
    openModal(
      `Export Transactions for ${account.name}`,
      <ExportTransactionsModal account={account} onClose={closeModal} />,
      'md' 
    );
  };

  return (
    <div 
      className="bg-card_bg rounded-xl mb-4 card-solid border-l-4 transition-all duration-300 ease-in-out" 
      style={{ borderLeftColor: account.color }}
    >
      <div 
        className="flex items-center justify-between p-4 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
        role="button"
        tabIndex={0}
        onKeyPress={(e) => (e.key === 'Enter' || e.key === ' ') && setIsExpanded(!isExpanded)}
        aria-expanded={isExpanded}
        aria-controls={`account-details-${account.id}`}
      >
        <div className="flex-grow flex items-center min-w-0">
          {AccountIconComponent ? (
            <AccountIconComponent className="w-8 h-8 mr-3 shrink-0" color={account.color} />
          ) : (
            <span className="w-3 h-3 rounded-full mr-3 shrink-0" style={{ backgroundColor: account.color }}></span>
          )}
          <div className="flex-grow min-w-0">
            <h3 className="text-lg font-semibold truncate" style={{ color: account.color }}>{account.name}</h3>
            <p className="text-xs text-text_muted">{accountTypeName} &bull; {holdings.length} item(s)</p>
            <p className="text-xs text-text_muted">Created: {formatDate(account.createdAt)}</p>
          </div>
        </div>
        <div className="flex items-center space-x-1 sm:space-x-2 shrink-0 ml-2">
          <Tooltip text="Add Transaction">
            <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); handleAddTransaction();}} aria-label={`Add transaction to ${account.name}`}>
              <PlusIcon className={UI_ICON_SIZE} />
            </Button>
          </Tooltip>
          <Tooltip text="Export Transactions">
            <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); handleExportTransactions();}} aria-label={`Export transactions for ${account.name}`}>
              <DownloadIcon className={UI_ICON_SIZE} />
            </Button>
          </Tooltip>
          <Tooltip text="Edit Account">
            <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); handleEdit();}} aria-label={`Edit ${account.name}`}>
              <PencilIcon className={UI_ICON_SIZE} />
            </Button>
          </Tooltip>
          <Tooltip text="Delete Account">
            <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); handleDelete();}} aria-label={`Delete ${account.name}`}>
              <TrashIcon className={`${UI_ICON_SIZE} text-accent_coral`} />
            </Button>
          </Tooltip>
           {isExpanded ? <ChevronUpIcon className={UI_ICON_SIZE} /> : <ChevronDownIcon className={UI_ICON_SIZE} />}
        </div>
      </div>
      {isExpanded && (
        <div id={`account-details-${account.id}`} className="p-4 border-t border-border_main">
          {holdings.length > 0 ? (
            <ul className="space-y-2">
              {holdings.map(holding => (
                <li key={holding.itemSymbol} className="flex items-center justify-between text-sm p-2 bg-primary rounded">
                  <div className="flex items-center">
                    <ItemIcon itemSymbol={holding.itemSymbol} className="mr-2" />
                    <span className="font-medium text-text_main">{holding.itemSymbol}</span>
                  </div>
                  <span className="text-text_main">{parseFloat(holding.amount.toFixed(MAX_DECIMAL_PLACES))}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-text_muted text-center py-2">No items in this account.</p>
          )}
          <Button variant="outline" size="sm" onClick={handleViewTransactions} className="mt-4 w-full sm:w-auto">
            View Transaction History
          </Button>
        </div>
      )}
    </div>
  );
};
