
import React, { useState, useMemo } from 'react';
import { useData } from '../../contexts/DataContext';
import { TransactionRow } from './TransactionRow';
import { Transaction } from '../../types'; // Ensure Transaction type is imported
import { Spinner } from '../ui/Spinner';

interface TransactionHistoryModalContentProps {
  accountId: string;
}

export const TransactionHistoryModalContent: React.FC<TransactionHistoryModalContentProps> = ({ accountId }) => {
  const { transactions, getAccountById } = useData();
  const [refreshKey, setRefreshKey] = useState(0); // Used to force re-render/re-fetch of transactions

  const account = getAccountById(accountId);

  const accountTransactions = useMemo(() => {
    // console.log("Recalculating transactions for modal, refreshKey:", refreshKey); // For debugging
    return transactions
      .filter(tx => tx.accountId === accountId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transactions, accountId, refreshKey]); // Add refreshKey to dependencies

  const handleTransactionUpdate = () => {
    // console.log("Transaction updated, incrementing refreshKey"); // For debugging
    setRefreshKey(prevKey => prevKey + 1);
  };

  if (!account) {
    return <Spinner />;
  }

  return (
    <div className="max-h-[70vh] overflow-y-auto">
      {accountTransactions.length === 0 ? (
        <p className="text-text_muted text-center py-4">No transactions found for this account.</p>
      ) : (
        <div className="space-y-3">
          {accountTransactions.map((tx: Transaction) => ( // Explicitly type tx
            <TransactionRow 
              key={tx.id} 
              transaction={tx} 
              onUpdate={handleTransactionUpdate} 
            />
          ))}
        </div>
      )}
    </div>
  );
};
