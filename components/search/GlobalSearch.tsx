
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom'; // Changed useHistory to useNavigate
import { useData } from '../../contexts/DataContext';
import { useModal } from '../../contexts/ModalContext';
import { useCustomItemAppearance } from '../../contexts/CustomItemAppearanceContext';
import { useDebounce } from '../../hooks/useDebounce';
import { Input } from '../ui/Input';
import { CloseIcon } from '../icons/CloseIcon';
import { ItemIcon } from '../items/ItemIcon';
import { TransactionHistoryModalContent } from '../transactions/TransactionHistoryModalContent';
import { EditTransactionForm } from '../forms/EditTransactionForm';
import { 
  ItemAccount, 
  Transaction, 
  GlobalItemSummary,
  SearchResult,
  SearchResultType,
  CategorizedSearchResults,
  SearchResultAccount,
  SearchResultTransaction,
  SearchResultGlobalItem,
  TransactionType as TxType 
} from '../../types';
import { UI_ICON_SIZE, ITEM_ICON_SIZE_SM, MAX_DECIMAL_PLACES, PREDEFINED_ACCOUNT_ICONS } from '../../constants';
import { formatDate } from '../../utils/dateUtils';
import { Spinner } from '../ui/Spinner';

interface GlobalSearchProps {
  isActive: boolean;
  onClose: () => void;
}

const HighlightedText: React.FC<{ text?: string; highlight?: string }> = ({ text = '', highlight = '' }) => {
  if (!highlight.trim() || !text) {
    return <>{text || ''}</>;
  }
  const regex = new RegExp(`(${highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className="bg-highlight_yellow text-text_inverted px-0.5 rounded">
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </>
  );
};


export const GlobalSearch: React.FC<GlobalSearchProps> = ({ isActive, onClose }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedQuery = useDebounce(searchQuery, 300);
  const [results, setResults] = useState<CategorizedSearchResults>({ accounts: [], transactions: [], globalItems: [] });
  const [isLoading, setIsLoading] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const { accounts, transactions, getAccountById } = useData();
  const { getItemAppearance } = useCustomItemAppearance(); 
  const { openModal, closeModal } = useModal();
  const navigate = useNavigate(); // Changed history to navigate

  useEffect(() => {
    if (!isActive) {
      setSearchQuery('');
      setResults({ accounts: [], transactions: [], globalItems: [] });
    }
  }, [isActive]);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        // No auto-close, parent handles it
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);


  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults({ accounts: [], transactions: [], globalItems: [] });
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const lowerQuery = debouncedQuery.toLowerCase();

    const searchTimeout = setTimeout(() => {
        const foundAccounts: SearchResultAccount[] = accounts
        .filter(acc => 
            acc.name.toLowerCase().includes(lowerQuery) || 
            acc.accountType.toLowerCase().includes(lowerQuery)
        )
        .map(acc => ({
            type: SearchResultType.ACCOUNT,
            id: acc.id,
            name: acc.name,
            accountType: acc.accountType,
            color: acc.color,
            vectorIconKey: acc.vectorIconKey,
            matchReason: acc.name.toLowerCase().includes(lowerQuery) ? `Matches account name: ${acc.name}` : `Matches account type: ${acc.accountType}`
        }));

        const foundTransactions: SearchResultTransaction[] = transactions
        .filter(tx => 
            tx.itemSymbol.toLowerCase().includes(lowerQuery) ||
            (tx.note && tx.note.toLowerCase().includes(lowerQuery))
        )
        .map(tx => {
            const account = getAccountById(tx.accountId);
            let matchReason = '';
            if (tx.itemSymbol.toLowerCase().includes(lowerQuery)) matchReason += `Item: ${tx.itemSymbol}. `;
            if (tx.note && tx.note.toLowerCase().includes(lowerQuery)) matchReason += `Note: ${tx.note}`;
            
            return {
                type: SearchResultType.TRANSACTION,
                id: tx.id,
                accountId: tx.accountId,
                accountName: account?.name || 'Unknown Account',
                accountColor: account?.color || '#808080',
                itemSymbol: tx.itemSymbol,
                amount: tx.amount,
                transactionType: tx.type,
                date: tx.date,
                note: tx.note,
                matchReason: matchReason.trim()
            };
        });

        const summaryMap: Record<string, GlobalItemSummary> = {};
        transactions.forEach(tx => {
            const account = getAccountById(tx.accountId);
            if (!account) return;
            if (!summaryMap[tx.itemSymbol]) {
            summaryMap[tx.itemSymbol] = { itemSymbol: tx.itemSymbol, totalAmount: 0, accountsHolding: [] };
            }
            const amountChange = tx.type === TxType.IN ? tx.amount : -tx.amount;
            summaryMap[tx.itemSymbol].totalAmount += amountChange;
        });
        
        const foundGlobalItems: SearchResultGlobalItem[] = Object.values(summaryMap)
            .filter(summary => summary.itemSymbol.toLowerCase().includes(lowerQuery) && summary.totalAmount !== 0)
            .map(summary => ({
                type: SearchResultType.GLOBAL_ITEM,
                itemSymbol: summary.itemSymbol,
                totalAmount: summary.totalAmount,
                numAccounts: transactions.filter(t => t.itemSymbol === summary.itemSymbol).reduce((accSet, curr) => accSet.add(curr.accountId), new Set<string>()).size,
                matchReason: `Matches item symbol: ${summary.itemSymbol}`
            }));

        setResults({
            accounts: foundAccounts,
            transactions: foundTransactions,
            globalItems: foundGlobalItems,
        });
        setIsLoading(false);
    }, 150);

    return () => clearTimeout(searchTimeout);

  }, [debouncedQuery, accounts, transactions, getAccountById]);

  const handleAccountClick = (account: SearchResultAccount) => {
    openModal(`Transactions for ${account.name}`, <TransactionHistoryModalContent accountId={account.id} />, 'lg');
    onClose(); 
  };

  const handleTransactionClick = (tx: SearchResultTransaction) => {
    const originalTx = transactions.find(t => t.id === tx.id);
    if (originalTx) {
      openModal('Edit Transaction', <EditTransactionForm transaction={originalTx} onClose={closeModal} onSuccess={closeModal} />);
      onClose();
    }
  };

  const handleGlobalItemClick = (item: SearchResultGlobalItem) => {
    navigate('/'); // Changed history.push to navigate
    onClose(); 
  };

  if (!isActive) return null;

  const totalResults = results.accounts.length + results.transactions.length + results.globalItems.length;

  return (
    <div ref={searchContainerRef} className="absolute top-full left-0 right-0 z-30 p-2 sm:p-4 bg-primary shadow-lg border-b border-border_main">
      <div className="relative">
        <Input
          id="globalSearchInput"
          type="search"
          placeholder="Search Accounts, Types, Items, Notes..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          autoFocus
          className="pr-10" 
          wrapperClassName="mb-0" 
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-text_muted hover:text-text_main"
            aria-label="Clear search query"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        )}
      </div>

      {debouncedQuery.trim() && (
        <div className="mt-3 max-h-[60vh] overflow-y-auto bg-card_bg rounded-md p-2 card-solid scrollbar-thin scrollbar-thumb-accent_green scrollbar-track-primary">
          {isLoading && <div className="flex justify-center items-center p-4"><Spinner /> <span className="ml-2 text-text_muted">Searching...</span></div>}
          {!isLoading && totalResults === 0 && (
            <p className="text-center text-text_muted p-4">No results found for "{debouncedQuery}".</p>
          )}
          {!isLoading && totalResults > 0 && (
            <div className="space-y-3">
              {results.accounts.length > 0 && (
                <section>
                  <h3 className="text-xs font-semibold uppercase text-accent_green my-1.5 px-1">Accounts</h3>
                  <ul className="space-y-1">
                    {results.accounts.map(acc => {
                      const AccountIconComp = PREDEFINED_ACCOUNT_ICONS.find(i => i.key === acc.vectorIconKey)?.component;
                      return (
                      <li key={acc.id} onClick={() => handleAccountClick(acc)}
                          className="p-2 hover:bg-primary rounded cursor-pointer text-sm"
                          role="button" tabIndex={0}
                          onKeyPress={(e) => (e.key === 'Enter' || e.key === ' ') && handleAccountClick(acc)}>
                        <div className="flex items-center">
                          {AccountIconComp ? (
                            <AccountIconComp className="w-4 h-4 mr-2 shrink-0" color={acc.color} />
                          ) : (
                            <span className="w-2.5 h-2.5 rounded-full mr-2 shrink-0" style={{ backgroundColor: acc.color }}></span>
                          )}
                          <span className="font-medium"><HighlightedText text={acc.name} highlight={debouncedQuery} /></span>
                          <span className="ml-auto text-xs text-text_muted"><HighlightedText text={acc.accountType} highlight={debouncedQuery} /></span>
                        </div>
                      </li>
                    );})}
                  </ul>
                </section>
              )}
              {results.transactions.length > 0 && (
                 <section>
                  <h3 className="text-xs font-semibold uppercase text-accent_green my-1.5 px-1">Transactions</h3>
                  <ul className="space-y-1">
                    {results.transactions.map(tx => (
                      <li key={tx.id} onClick={() => handleTransactionClick(tx)}
                          className="p-2 hover:bg-primary rounded cursor-pointer text-sm"
                          role="button" tabIndex={0}
                          onKeyPress={(e) => (e.key === 'Enter' || e.key === ' ') && handleTransactionClick(tx)}>
                        <div className="flex items-center mb-0.5">
                            <ItemIcon itemSymbol={tx.itemSymbol} size={ITEM_ICON_SIZE_SM} className="mr-2 shrink-0"/>
                            <span className={`font-medium ${tx.transactionType === TxType.IN ? 'text-accent_green' : 'text-accent_coral'}`}>
                                {tx.transactionType === TxType.IN ? '+' : '-'}{parseFloat(tx.amount.toFixed(MAX_DECIMAL_PLACES))} <HighlightedText text={tx.itemSymbol} highlight={debouncedQuery} />
                            </span>
                            <span className="ml-auto text-xs text-text_muted">{formatDate(tx.date)}</span>
                        </div>
                        <div className="text-xs text-text_muted pl-7"> 
                            In account: <span style={{color: tx.accountColor, fontWeight: '500'}}><HighlightedText text={tx.accountName} highlight={debouncedQuery} /></span>
                            {tx.note && <span className="block truncate italic opacity-80">Note: <HighlightedText text={tx.note} highlight={debouncedQuery} /></span>}
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {results.globalItems.length > 0 && (
                <section>
                  <h3 className="text-xs font-semibold uppercase text-accent_green my-1.5 px-1">Global Items</h3>
                   <ul className="space-y-1">
                    {results.globalItems.map(item => (
                      <li key={item.itemSymbol} onClick={() => handleGlobalItemClick(item)}
                          className="p-2 hover:bg-primary rounded cursor-pointer text-sm"
                          role="button" tabIndex={0}
                          onKeyPress={(e) => (e.key === 'Enter' || e.key === ' ') && handleGlobalItemClick(item)}>
                        <div className="flex items-center">
                            <ItemIcon itemSymbol={item.itemSymbol} size={ITEM_ICON_SIZE_SM} className="mr-2 shrink-0"/>
                            <span className="font-medium"><HighlightedText text={item.itemSymbol} highlight={debouncedQuery} /></span>
                            <span className="ml-auto text-xs text-text_muted">Total: {parseFloat(item.totalAmount.toFixed(MAX_DECIMAL_PLACES))} (in {item.numAccounts} account{item.numAccounts !== 1 ? 's' : ''})</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
