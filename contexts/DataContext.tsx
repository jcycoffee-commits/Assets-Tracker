
import React, { createContext, useContext, useEffect, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { 
  ItemAccount, 
  Transaction, 
  TransactionType,
  AccountHolding,
} from '../types';
import { ACCOUNTS_STORAGE_KEY, TRANSACTIONS_STORAGE_KEY, ACCOUNT_COLORS_PALETTE, ITEM_DATA, PREDEFINED_ACCOUNT_ICONS } from '../constants';
import { generateId } from '../utils/idGenerator';
import { getNextAccountColor } from '../utils/colorUtils';
import { useNotification } from './NotificationContext';

interface DataContextType {
  accounts: ItemAccount[];
  transactions: Transaction[];
  addAccount: (name: string, accountType: string, color?: string, vectorIconKey?: string) => ItemAccount | null;
  updateAccount: (id: string, updates: Partial<Omit<ItemAccount, 'id' | 'createdAt'>>) => boolean;
  deleteAccount: (id: string) => void;
  getAccountById: (id: string) => ItemAccount | undefined;
  addTransaction: (transactionData: Omit<Transaction, 'id' | 'date'> & { date?: string }) => Transaction | null;
  updateTransaction: (id: string, updates: Partial<Omit<Transaction, 'id' | 'accountId' | 'date'>>) => Transaction | null;
  deleteTransaction: (id: string) => void;
  getTransactionById: (id: string) => Transaction | undefined;
  getAccountHoldings: (accountId: string) => AccountHolding[];
  getAccountBalanceForItem: (accountId: string, itemSymbol: string, excludeTransactionId?: string) => number;
  getAllUniqueItemSymbols: () => string[];
  getAllUniqueAccountTypes: () => string[];
  clearAllData: () => void;
  loadBackupData: (data: { accounts: ItemAccount[], transactions: Transaction[] }) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const createSampleData = (
  addAccountInternal: (name: string, accountType: string, color?: string, vectorIconKey?: string, createdAt?: string) => ItemAccount | null,
  addTransactionInternal: (data: Omit<Transaction, 'id'>) => Transaction | null
) => {
  const now = new Date();
  const daysAgo = (days: number): string => {
    const d = new Date(now);
    d.setDate(now.getDate() - days);
    return d.toISOString();
  };

  // --- Bank Accounts ---
  const bank1 = addAccountInternal("Bank 1", "Bank", ACCOUNT_COLORS_PALETTE[6], "wallet", daysAgo(30));
  if (bank1) {
    addTransactionInternal({ accountId: bank1.id, itemSymbol: "USD", amount: 1000, type: TransactionType.IN, date: daysAgo(29), note: "Initial deposit" });
    addTransactionInternal({ accountId: bank1.id, itemSymbol: "EUR", amount: 200, type: TransactionType.IN, date: daysAgo(28), note: "Received EUR" });
    addTransactionInternal({ accountId: bank1.id, itemSymbol: "MYR", amount: 300, type: TransactionType.IN, date: daysAgo(27), note: "MYR deposit" });
  }

  const bank2 = addAccountInternal("Bank 2", "Bank", ACCOUNT_COLORS_PALETTE[0], "wallet", daysAgo(25));
  if (bank2) {
    addTransactionInternal({ accountId: bank2.id, itemSymbol: "USD", amount: 50, type: TransactionType.IN, date: daysAgo(24), note: "Small USD deposit" });
    addTransactionInternal({ accountId: bank2.id, itemSymbol: "EUR", amount: 150, type: TransactionType.IN, date: daysAgo(23), note: "EUR transfer in" });
  }

  const bank3 = addAccountInternal("Bank 3", "Bank", ACCOUNT_COLORS_PALETTE[1], "wallet", daysAgo(20));
  if (bank3) {
    addTransactionInternal({ accountId: bank3.id, itemSymbol: "MYR", amount: 2000, type: TransactionType.IN, date: daysAgo(19), note: "Large MYR deposit" });
    addTransactionInternal({ accountId: bank3.id, itemSymbol: "USD", amount: 40, type: TransactionType.OUT, date: daysAgo(18), note: "Cash withdrawal" });
  }

  // --- Crypto Wallets ---
  const tangem = addAccountInternal("Tangem", "Crypto Wallet", ACCOUNT_COLORS_PALETTE[3], "coins", daysAgo(15));
  if (tangem) {
    addTransactionInternal({ accountId: tangem.id, itemSymbol: "BTC", amount: 0.001, type: TransactionType.IN, date: daysAgo(14), note: "Bought BTC" });
    addTransactionInternal({ accountId: tangem.id, itemSymbol: "ETH", amount: 1.5, type: TransactionType.IN, date: daysAgo(13), note: "Received ETH" });
    addTransactionInternal({ accountId: tangem.id, itemSymbol: "USDT", amount: 400, type: TransactionType.IN, date: daysAgo(12), note: "USDT top-up" });
  }

  const trezor = addAccountInternal("Trezor", "Crypto Wallet", ACCOUNT_COLORS_PALETTE[7], "coins", daysAgo(11));
  if (trezor) {
    addTransactionInternal({ accountId: trezor.id, itemSymbol: "USDT", amount: 500, type: TransactionType.IN, date: daysAgo(10), note: "Staked USDT" });
    addTransactionInternal({ accountId: trezor.id, itemSymbol: "BTC", amount: 0.0001, type: TransactionType.IN, date: daysAgo(9), note: "BTC from mining" }); // Image said BTH, assuming BTC
    addTransactionInternal({ accountId: trezor.id, itemSymbol: "ETH", amount: 2.003, type: TransactionType.IN, date: daysAgo(8), note: "Airdrop ETH" });
  }

  // --- Crypto Exchanges ---
  const binance = addAccountInternal("Binance", "Crypto Exchange", ACCOUNT_COLORS_PALETTE[13], "server", daysAgo(7)); // Another green
  if (binance) {
    addTransactionInternal({ accountId: binance.id, itemSymbol: "BTC", amount: 0.0001, type: TransactionType.IN, date: daysAgo(6), note: "Exchange deposit BTC" });
    addTransactionInternal({ accountId: binance.id, itemSymbol: "ETH", amount: 0.0004, type: TransactionType.IN, date: daysAgo(5), note: "Exchange deposit ETH" });
    addTransactionInternal({ accountId: binance.id, itemSymbol: "USDT", amount: 350, type: TransactionType.IN, date: daysAgo(4), note: "Exchange deposit USDT" });
  }

  const coinbase = addAccountInternal("Coinbase", "Crypto Exchange", ACCOUNT_COLORS_PALETTE[4], "server", daysAgo(3)); // Orange for variety
  if (coinbase) {
    addTransactionInternal({ accountId: coinbase.id, itemSymbol: "USDT", amount: 230, type: TransactionType.IN, date: daysAgo(2), note: "USDT purchase" });
  }

  // --- Cards ---
  const redot = addAccountInternal("REDOT", "Card-Virtual Debit Card", ACCOUNT_COLORS_PALETTE[0], "credit_card", daysAgo(10)); // Blue, as primary
  if (redot) {
    addTransactionInternal({ accountId: redot.id, itemSymbol: "USD", amount: 20, type: TransactionType.IN, date: daysAgo(9), note: "Card top-up USD" });
    addTransactionInternal({ accountId: redot.id, itemSymbol: "USDT", amount: 400, type: TransactionType.IN, date: daysAgo(8), note: "Card top-up USDT" });
    addTransactionInternal({ accountId: redot.id, itemSymbol: "USDT", amount: 120, type: TransactionType.OUT, date: daysAgo(7), note: "Online purchase" });
    addTransactionInternal({ accountId: redot.id, itemSymbol: "MYR", amount: 100, type: TransactionType.IN, date: daysAgo(6), note: "Card top-up MYR" });
  }

  const bank1Visa = addAccountInternal("Bank 1 - VISA", "Card-Credit Card", ACCOUNT_COLORS_PALETTE[22], "credit_card", daysAgo(5)); // Grey
  if (bank1Visa) {
    addTransactionInternal({ accountId: bank1Visa.id, itemSymbol: "MYR", amount: 300, type: TransactionType.OUT, date: daysAgo(4), note: "Credit card payment" });
  }
};


export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [accounts, setAccounts] = useLocalStorage<ItemAccount[]>(ACCOUNTS_STORAGE_KEY, []);
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>(TRANSACTIONS_STORAGE_KEY, []);
  const { addNotification } = useNotification();

  // Internal addAccount for sample data generation (bypasses notifications and some checks)
  const addAccountInternal = useCallback((name: string, accountType: string, color?: string, vectorIconKey?: string, createdAt?: string): ItemAccount | null => {
    const newAccount: ItemAccount = {
      id: generateId(),
      name: name,
      accountType: accountType,
      color: color || getNextAccountColor(accounts.map(acc => acc.color)),
      createdAt: createdAt || new Date().toISOString(),
      vectorIconKey: vectorIconKey || undefined,
    };
    setAccounts(prev => [...prev, newAccount]);
    return newAccount;
  }, [setAccounts, accounts]);
  
  // Internal addTransaction for sample data (bypasses some checks, allows custom date)
  const addTransactionInternal = useCallback((transactionData: Omit<Transaction, 'id'>): Transaction | null => {
    const newTransaction: Transaction = {
      ...transactionData,
      id: generateId(),
      date: transactionData.date || new Date().toISOString(), // Use provided date or now
      itemSymbol: transactionData.itemSymbol.toUpperCase().trim(),
      amount: Number(transactionData.amount)
    };
    setTransactions(prev => [...prev, newTransaction].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    return newTransaction;
  }, [setTransactions]);


  useEffect(() => {
    // Check if a flag exists in localStorage indicating samples were added for this version/set of samples
    const samplesAddedFlagKey = 'samplesAdded_vPreSampleImage1'; // New key for this specific sample set
    const samplesAddedFlag = localStorage.getItem(samplesAddedFlagKey);

    const noAccountsOrTransactions = accounts.length === 0 && transactions.length === 0;

    // Only add samples if:
    // 1. There's absolutely no data (fresh install) OR
    // 2. The specific flag for *these* samples hasn't been set yet (allowing update of samples on existing installs if desired,
    //    though current logic will only add if accounts/tx are empty. To force update, one would clear data first).
    if (noAccountsOrTransactions && !samplesAddedFlag) {
      createSampleData(addAccountInternal, addTransactionInternal);
      localStorage.setItem(samplesAddedFlagKey, 'true'); // Set flag for this specific sample set
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only once on initial mount


  useEffect(() => {
    setAccounts(prevAccounts => {
      let changed = false;
      const migratedAccounts = prevAccounts.map(acc => {
        let newAccountType = acc.accountType;
        if (typeof acc.accountType !== 'string' || !acc.accountType) {
            newAccountType = 'Other'; 
            changed = true;
        }

        const newAcc = {...acc};
        if (!acc.createdAt) {
          newAcc.createdAt = new Date(0).toISOString();
          changed = true;
        }
        if (newAccountType !== acc.accountType || (acc.accountType && newAccountType !== acc.accountType.trim())) {
           newAcc.accountType = newAccountType.trim() || 'Other';
           changed = true;
        }
        if (acc.vectorIconKey === undefined) {
           // newAcc.vectorIconKey = undefined; 
        }
        
        return newAcc;
      });
      return changed ? migratedAccounts : prevAccounts;
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); 

  const addAccount = useCallback((name: string, accountType: string, color?: string, vectorIconKey?: string): ItemAccount | null => {
    const trimmedName = name.trim();
    const trimmedAccountType = accountType.trim();

    if (!trimmedName) {
      addNotification("Account name cannot be empty.", "error");
      return null;
    }
    if (!trimmedAccountType) {
      addNotification("Account type cannot be empty.", "error");
      return null;
    }
    if (accounts.some(acc => acc.name.toLowerCase() === trimmedName.toLowerCase())) {
      addNotification(`Account with name "${trimmedName}" already exists.`, "error");
      return null;
    }
    const newAccount: ItemAccount = {
      id: generateId(),
      name: trimmedName,
      accountType: trimmedAccountType,
      color: color || getNextAccountColor(accounts.map(acc => acc.color)),
      createdAt: new Date().toISOString(),
      vectorIconKey: vectorIconKey || undefined, 
    };
    setAccounts(prev => [...prev, newAccount]);
    addNotification(`Account "${newAccount.name}" (${trimmedAccountType}) created.`, "success");
    return newAccount;
  }, [accounts, setAccounts, addNotification]);

  const updateAccount = useCallback((id: string, updates: Partial<Omit<ItemAccount, 'id' | 'createdAt'>>) => {
    let success = false;
    setAccounts(prev =>
      prev.map(acc => {
        if (acc.id === id) {
          const updatedAcc = { ...acc, ...updates };
          if (updates.name) {
            const trimmedName = updates.name.trim();
            if (!trimmedName) {
              addNotification("Account name cannot be empty.", "error");
              return acc; 
            }
            if (prev.some(otherAcc => otherAcc.id !== id && otherAcc.name.toLowerCase() === trimmedName.toLowerCase())) {
              addNotification(`Account with name "${trimmedName}" already exists.`, "error");
              return acc; 
            }
            updatedAcc.name = trimmedName;
          }
          if (updates.accountType) {
            const trimmedAccountType = updates.accountType.trim();
            if (!trimmedAccountType) {
              addNotification("Account type cannot be empty.", "error");
              return acc;
            }
            updatedAcc.accountType = trimmedAccountType;
          }
          if (updates.hasOwnProperty('vectorIconKey')) {
             updatedAcc.vectorIconKey = updates.vectorIconKey || undefined;
          }

          success = true;
          return updatedAcc;
        }
        return acc;
      })
    );
    if(success) addNotification("Account updated.", "success");
    return success;
  }, [setAccounts, addNotification]);

  const deleteAccount = useCallback((id: string) => {
    console.log('[DataContext] deleteAccount called with ID:', id);
    let accountDeletedName: string | null = null;

    setAccounts(prevAccounts => {
      console.log('[DataContext] Current accounts before find (in setAccounts):', JSON.parse(JSON.stringify(prevAccounts)));
      const accountToDelete = prevAccounts.find(acc => acc.id === id);

      if (!accountToDelete) {
        console.warn(`[DataContext] Delete failed: Account with ID "${id}" not found in prevAccounts.`);
        // Notification will be handled outside/after if accountDeletedName remains null
        return prevAccounts; // No change
      }
      
      console.log('[DataContext] Account found in prevAccounts. Proceeding with deletion:', JSON.parse(JSON.stringify(accountToDelete)));
      accountDeletedName = accountToDelete.name;
      const newAccounts = prevAccounts.filter(acc => acc.id !== id);
      console.log('[DataContext] Accounts after filter (in setAccounts):', JSON.parse(JSON.stringify(newAccounts)));
      return newAccounts;
    });

    if (accountDeletedName) {
      setTransactions(prevTransactions => {
        const newTransactions = prevTransactions.filter(tx => tx.accountId !== id);
        console.log('[DataContext] Transactions after filter (in setTransactions):', JSON.parse(JSON.stringify(newTransactions)));
        return newTransactions;
      });
      addNotification(`Account "${accountDeletedName}" and its transactions deleted.`, "success");
      console.log(`[DataContext] Successfully initiated deletion for account "${accountDeletedName}" (ID: ${id}) and its transactions.`);
    } else {
      // This case means the account was not found in setAccounts' prevAccounts.
      // The console warning inside setAccounts already logged this.
      addNotification(`Error: Could not delete account. Account not found (ID: ${id}).`, "error");
    }
  }, [setAccounts, setTransactions, addNotification]);

  const getAccountById = useCallback((id: string) => accounts.find(acc => acc.id === id), [accounts]);

  const getAccountBalanceForItem = useCallback((accountId: string, itemSymbol: string, excludeTransactionId?: string): number => {
    const upperSymbol = itemSymbol.toUpperCase().trim();
    return transactions
      .filter(tx => 
        tx.accountId === accountId && 
        tx.itemSymbol === upperSymbol &&
        (!excludeTransactionId || tx.id !== excludeTransactionId)
      )
      .reduce((balance, tx) => {
        return tx.type === TransactionType.IN ? balance + tx.amount : balance - tx.amount;
      }, 0);
  }, [transactions]);
  
  const addTransaction = useCallback((transactionData: Omit<Transaction, 'id' | 'date'> & { date?: string }): Transaction | null => {
    const { accountId, itemSymbol, amount, type } = transactionData;
    const upperSymbol = itemSymbol.toUpperCase().trim();

    if (!upperSymbol) {
      addNotification("Item symbol cannot be empty.", "error");
      return null;
    }
    if (amount <= 0) {
      addNotification("Transaction amount must be positive.", "error");
      return null;
    }

    if (type === TransactionType.OUT) {
      const currentBalance = getAccountBalanceForItem(accountId, upperSymbol);
      if (currentBalance < amount) {
        addNotification(`Insufficient balance of ${upperSymbol} for this transaction. Available: ${currentBalance.toFixed(8)}`, "error");
        return null;
      }
    }

    const newTransaction: Transaction = {
      ...transactionData,
      id: generateId(),
      date: transactionData.date || new Date().toISOString(), // Use provided date or now
      itemSymbol: upperSymbol,
      amount: Number(amount) 
    };
    setTransactions(prev => [...prev, newTransaction].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    addNotification(`Transaction of ${amount} ${upperSymbol} added.`, "success");
    return newTransaction;
  }, [setTransactions, getAccountBalanceForItem, addNotification]);

  const updateTransaction = useCallback((id: string, updates: Partial<Omit<Transaction, 'id' | 'accountId' | 'date'>>): Transaction | null => {
    const originalTransaction = transactions.find(tx => tx.id === id);
    if (!originalTransaction) {
      addNotification("Transaction not found.", "error");
      return null;
    }

    const updatedAmount = updates.amount !== undefined ? Number(updates.amount) : originalTransaction.amount;
    const updatedType = updates.type !== undefined ? updates.type : originalTransaction.type;
    const updatedItemSymbol = updates.itemSymbol !== undefined ? updates.itemSymbol.toUpperCase().trim() : originalTransaction.itemSymbol;
    
    if (updatedItemSymbol === "") {
        addNotification("Item symbol cannot be empty.", "error");
        return null;
    }
    if (updatedAmount <= 0) {
      addNotification("Transaction amount must be positive.", "error");
      return null;
    }

    if (updatedType === TransactionType.OUT) {
      const balanceExcludingThisTx = getAccountBalanceForItem(originalTransaction.accountId, updatedItemSymbol, id);
      if (balanceExcludingThisTx < updatedAmount) {
         addNotification(`Insufficient balance of ${updatedItemSymbol} for this update. Available (excluding this tx): ${balanceExcludingThisTx.toFixed(8)}`, "error");
        return null;
      }
    }
    
    let updatedTx : Transaction | null = null;
    setTransactions(prev => {
        const newTxs = prev.map(tx => {
            if (tx.id === id) {
                updatedTx = { ...tx, ...updates, amount: updatedAmount, itemSymbol: updatedItemSymbol };
                return updatedTx;
            }
            return tx;
        });
        return newTxs.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    });
    
    if (updatedTx) addNotification("Transaction updated.", "success");
    return updatedTx;

  }, [transactions, setTransactions, getAccountBalanceForItem, addNotification]);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions(prev => prev.filter(tx => tx.id !== id));
    addNotification("Transaction deleted.", "success");
  }, [setTransactions, addNotification]);

  const getTransactionById = useCallback((id: string) => transactions.find(tx => tx.id === id), [transactions]);

  const getAccountHoldings = useCallback((accountId: string): AccountHolding[] => {
    const holdings: Record<string, number> = {};
    transactions
      .filter(tx => tx.accountId === accountId)
      .forEach(tx => {
        holdings[tx.itemSymbol] = holdings[tx.itemSymbol] || 0;
        if (tx.type === TransactionType.IN) {
          holdings[tx.itemSymbol] += tx.amount;
        } else {
          holdings[tx.itemSymbol] -= tx.amount;
        }
      });
    return Object.entries(holdings)
      .map(([itemSymbol, amount]) => ({ itemSymbol, amount }))
      .filter(h => h.amount !== 0) 
      .sort((a,b) => b.amount - a.amount); 
  }, [transactions]);
  
  const getAllUniqueItemSymbols = useCallback((): string[] => {
    const symbols = new Set<string>();
    transactions.forEach(tx => symbols.add(tx.itemSymbol));
    Object.keys(ITEM_DATA).forEach(key => symbols.add(key)); 
    return Array.from(symbols).sort();
  }, [transactions]);

  const getAllUniqueAccountTypes = useCallback((): string[] => {
    const types = new Set<string>();
    accounts.forEach(acc => types.add(acc.accountType));
    return Array.from(types).sort();
  }, [accounts]);

  const clearAllData = useCallback(() => {
    setAccounts([]);
    setTransactions([]);
    // Also clear all sample data flags to allow re-population if desired after clearing
    Object.keys(localStorage).forEach(key => {
        if (key.startsWith('samplesAdded_v')) {
            localStorage.removeItem(key);
        }
    });
    addNotification("All application data cleared.", "success");
  }, [setAccounts, setTransactions, addNotification]);

  const loadBackupData = useCallback((data: { accounts: ItemAccount[], transactions: Transaction[] }) => {
    if (Array.isArray(data.accounts) && Array.isArray(data.transactions)) {
      setAccounts(data.accounts.map(acc => ({
        ...acc,
        createdAt: acc.createdAt || new Date(0).toISOString(),
        accountType: (typeof acc.accountType === 'string' && acc.accountType.trim()) ? acc.accountType.trim() : 'Other',
        color: acc.color || ACCOUNT_COLORS_PALETTE[0],
        vectorIconKey: acc.vectorIconKey || undefined,
      })));
      setTransactions(data.transactions);
      // Assume if restoring, samples are effectively "added" or part of it, set the latest sample flag
      localStorage.setItem('samplesAdded_vPreSampleImage1', 'true'); 
      addNotification("Data restored successfully.", "success");
    } else {
      addNotification("Invalid backup file format.", "error");
    }
  }, [setAccounts, setTransactions, addNotification]);

  return (
    <DataContext.Provider value={{
      accounts,
      transactions,
      addAccount,
      updateAccount,
      deleteAccount,
      getAccountById,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      getTransactionById,
      getAccountHoldings,
      getAccountBalanceForItem,
      getAllUniqueItemSymbols,
      getAllUniqueAccountTypes, 
      clearAllData,
      loadBackupData,
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = (): DataContextType => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
