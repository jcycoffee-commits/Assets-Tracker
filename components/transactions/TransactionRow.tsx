import React from 'react';
import { Transaction, TransactionType } from '../../types';
import { useData } from '../../contexts/DataContext';
import { useModal } from '../../contexts/ModalContext';
import { ItemIcon } from '../items/ItemIcon';
import { PencilIcon } from '../icons/PencilIcon';
import { TrashIcon } from '../icons/TrashIcon';
import { EditTransactionForm } from '../forms/EditTransactionForm';
import { formatDate, formatDateTime } from '../../utils/dateUtils';
import { UI_ICON_SIZE, MAX_DECIMAL_PLACES } from '../../constants';
import { Tooltip } from '../ui/Tooltip';
import { Button } from '../ui/Button';
import { getContrastTextColor } from '../../utils/colorUtils';


interface TransactionRowProps {
  transaction: Transaction;
  showAccountName?: boolean; // Useful for combined views
  onUpdate?: () => void; // Callback after successful update
}

export const TransactionRow: React.FC<TransactionRowProps> = ({ transaction, showAccountName = false, onUpdate }) => {
  const { deleteTransaction, getAccountById } = useData();
  const { openModal, closeModal } = useModal();

  const account = getAccountById(transaction.accountId);

  const handleEdit = () => {
    openModal(
      `Edit Transaction`,
      <EditTransactionForm 
        transaction={transaction} 
        onClose={closeModal} 
        onSuccess={() => {
          if (onUpdate) onUpdate();
          closeModal();
        }}
      />
    );
  };

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete this transaction of ${transaction.amount} ${transaction.itemSymbol}?`)) {
      deleteTransaction(transaction.id);
       if (onUpdate) onUpdate();
    }
  };

  const amountColor = transaction.type === TransactionType.IN ? 'text-accent_green' : 'text-accent_coral';
  const amountPrefix = transaction.type === TransactionType.IN ? '+' : '-';

  return (
    <div className="bg-card_bg p-3 rounded-lg card-solid mb-3">
      <div className="flex items-start justify-between"> {/* Changed items-center to items-start for better alignment if text wraps */}
        <div className="flex items-center flex-grow mr-2 min-w-0"> {/* Added min-w-0 for flex children */}
          <ItemIcon itemSymbol={transaction.itemSymbol} className="mr-3 w-8 h-8 shrink-0" />
          <div className="flex-grow min-w-0"> {/* Added min-w-0 */}
            {/* Line 1: Amount/Symbol vs Date */}
            <div className="flex justify-between items-baseline">
              <div className="flex items-baseline mr-1 overflow-hidden min-w-0"> {/* Amount & Symbol part, added min-w-0 */}
                <span className={`font-semibold text-lg ${amountColor}`}>
                  {amountPrefix}
                  {parseFloat(transaction.amount.toFixed(MAX_DECIMAL_PLACES))}
                </span>
                <span className="ml-1 text-sm text-text_main truncate" title={transaction.itemSymbol}>{transaction.itemSymbol}</span>
              </div>
              <p className="text-xs text-text_muted whitespace-nowrap ml-2 shrink-0" title={formatDateTime(transaction.date)}>
                {formatDate(transaction.date)}
              </p>
            </div>
            {/* Line 2 (optional): Account Name. This should NOT show if showAccountName is false. */}
            {showAccountName && account && (
              <div className="mt-0.5">
                 <span 
                    className="text-xs font-medium px-1.5 py-0.5 rounded inline-block"
                    style={{ 
                        backgroundColor: account.color, 
                        color: getContrastTextColor(account.color) === 'light' ? 'var(--color-text-main)' : 'var(--color-text-inverted)'
                    }}
                  >
                    {account.name}
                </span>
              </div>
            )}
          </div>
        </div>
        <div className="flex space-x-1 shrink-0"> {/* Action Buttons */}
          <Tooltip text="Edit Transaction">
            <Button variant="ghost" size="sm" onClick={handleEdit} aria-label="Edit transaction">
                <PencilIcon className={UI_ICON_SIZE} />
            </Button>
          </Tooltip>
          <Tooltip text="Delete Transaction">
            <Button variant="ghost" size="sm" onClick={handleDelete} aria-label="Delete transaction">
              <TrashIcon className={`${UI_ICON_SIZE} text-accent_coral`} />
            </Button>
          </Tooltip>
        </div>
      </div>
      {transaction.note && (
        <p className="mt-2 text-xs text-text_muted bg-primary p-2 rounded input-inset">{transaction.note}</p>
      )}
    </div>
  );
};