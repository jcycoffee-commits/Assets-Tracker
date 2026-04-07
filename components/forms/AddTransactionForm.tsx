
import React, { useState, useEffect, useMemo } from 'react';
import { useData } from '../../contexts/DataContext';
import { useCustomItemAppearance } from '../../contexts/CustomItemAppearanceContext';
import { TransactionType, ItemAccount } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Textarea } from '../ui/Textarea';
import { COMMON_ITEM_SUGGESTIONS, ITEM_DATA, PREDEFINED_ITEM_ICONS, MAX_DECIMAL_PLACES, FALLBACK_DEFAULT_COLOR } from '../../constants'; // Added FALLBACK_DEFAULT_COLOR
import { CustomItemColorPicker } from '../items/CustomItemColorPicker';
import { ImageUploader } from './ImageUploader'; 
import { PredefinedVectorIconPicker } from '../items/PredefinedVectorIconPicker';
import { SparklesIcon } from '../icons/SparklesIcon';

interface AddTransactionFormProps {
  initialAccountId?: string;
  onSuccess?: () => void;
  onClose: () => void;
}

export const AddTransactionForm: React.FC<AddTransactionFormProps> = ({ initialAccountId, onSuccess, onClose }) => {
  const { accounts, addTransaction, getAllUniqueItemSymbols, getAccountBalanceForItem } = useData();
  const { getItemAppearance, setCustomItemAppearance, customAppearances } = useCustomItemAppearance();

  const [accountId, setAccountId] = useState(initialAccountId || (accounts.length > 0 ? accounts[0].id : ''));
  const [itemSymbol, setItemSymbol] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>(TransactionType.IN);
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<{ itemSymbol?: string; amount?: string; account?: string }>({});
  
  const [showItemCustomization, setShowItemCustomization] = useState(false);
  const [customColor, setCustomColor] = useState<string | undefined>(undefined);
  const [customImageDataUrl, setCustomImageDataUrl] = useState<string | null>(null);
  const [customVectorIconKey, setCustomVectorIconKey] = useState<string | undefined>(undefined);

  const allDbItemSymbols = getAllUniqueItemSymbols();

  useEffect(() => {
    const currentSymbolTrimmedUpper = itemSymbol.trim().toUpperCase();
    if (currentSymbolTrimmedUpper) {
      const existingAppearance = getItemAppearance(currentSymbolTrimmedUpper);
      const isTrulyNew = !ITEM_DATA[currentSymbolTrimmedUpper] && !customAppearances[currentSymbolTrimmedUpper] && !allDbItemSymbols.includes(currentSymbolTrimmedUpper);
      
      setShowItemCustomization(isTrulyNew || !!existingAppearance.imageDataUrl || !!existingAppearance.vectorIconKey || (existingAppearance.color !== (ITEM_DATA[currentSymbolTrimmedUpper]?.defaultColor || FALLBACK_DEFAULT_COLOR)));

      setCustomColor(existingAppearance.color || ITEM_DATA[currentSymbolTrimmedUpper]?.defaultColor || FALLBACK_DEFAULT_COLOR);
      setCustomImageDataUrl(existingAppearance.imageDataUrl || null);
      setCustomVectorIconKey(existingAppearance.vectorIconKey || undefined);
    } else {
      setShowItemCustomization(false);
      setCustomColor(FALLBACK_DEFAULT_COLOR);
      setCustomImageDataUrl(null);
      setCustomVectorIconKey(undefined);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemSymbol]); 


  const validateForm = (): boolean => {
    const newErrors: { itemSymbol?: string; amount?: string; account?: string } = {};
    if (!accountId) newErrors.account = 'Please select an account.';
    const upperItemSymbol = itemSymbol.trim().toUpperCase();
    if (!upperItemSymbol) newErrors.itemSymbol = 'Item symbol is required.';
    
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) newErrors.amount = 'Amount must be a positive number.';
    
    if (type === TransactionType.OUT && accountId && upperItemSymbol && !isNaN(numAmount) && numAmount > 0) {
        const balance = getAccountBalanceForItem(accountId, upperItemSymbol);
        if (balance < numAmount) {
            newErrors.amount = `Insufficient balance. Available: ${balance.toFixed(MAX_DECIMAL_PLACES)}`;
        }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const finalItemSymbol = itemSymbol.trim().toUpperCase();
    // Save custom appearance if any customization was made
    if (showItemCustomization) {
        if (customImageDataUrl) {
            setCustomItemAppearance(finalItemSymbol, { imageDataUrl: customImageDataUrl });
        } else if (customVectorIconKey) {
            setCustomItemAppearance(finalItemSymbol, { vectorIconKey: customVectorIconKey, color: customColor });
        } else if (customColor && customColor !== (ITEM_DATA[finalItemSymbol]?.defaultColor || FALLBACK_DEFAULT_COLOR)) {
            setCustomItemAppearance(finalItemSymbol, { color: customColor });
        } else if (!ITEM_DATA[finalItemSymbol] && !customAppearances[finalItemSymbol]) { 
            // If it's a new item and no specific customization, ensure it has at least the default appearance color in customAppearances
            setCustomItemAppearance(finalItemSymbol, { color: customColor || FALLBACK_DEFAULT_COLOR });
        }
    }


    const transaction = addTransaction({
      accountId,
      itemSymbol: finalItemSymbol, 
      amount: parseFloat(amount),
      type,
      note: note.trim(),
    });

    if (transaction) {
      if (onSuccess) onSuccess();
      onClose();
    }
  };
  
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    value = value.replace(/[^0-9.]/g, '');
    const parts = value.split('.');
    if (parts.length > 2) { 
        value = parts[0] + '.' + parts.slice(1).join('');
    }
    if (parts[1] && parts[1].length > MAX_DECIMAL_PLACES) { 
        value = parts[0] + '.' + parts[1].substring(0, MAX_DECIMAL_PLACES);
    }
    setAmount(value);
  };

  const groupedItemSuggestions = useMemo(() => {
    const elements: React.ReactElement[] = []; 
    const predefinedCategories = {
      Currencies: ["USD", "EUR", "GBP", "MYR", "JPY"], Cryptocurrencies: ["BTC", "ETH", "USDT"], Metrics: ["GOLD", "SILVER", "KG", "LITER"], // Updated Categories
    };
    const otherCommonBase = ["POINTS", "MILES"];
    const processedSymbols = new Set<string>();

    const addCategoryToSuggestions = (symbols: string[], categoryDisplayName: string, isPredefinedGroup: boolean = true) => {
      const relevantSymbols = isPredefinedGroup 
        ? symbols.filter(s => COMMON_ITEM_SUGGESTIONS.includes(s) && !processedSymbols.has(s))
        : symbols.filter(s => !processedSymbols.has(s));
      if (relevantSymbols.length > 0) {
        elements.push(<option key={`header-${categoryDisplayName.replace(/\s+/g, '-')}`} value={""} disabled label={`▼ ${categoryDisplayName}`} />);
        relevantSymbols.forEach(symbol => { elements.push(<option key={symbol} value={symbol} />); processedSymbols.add(symbol); });
      }
    };
    addCategoryToSuggestions(predefinedCategories.Currencies, 'Currencies');
    addCategoryToSuggestions(predefinedCategories.Cryptocurrencies, 'Cryptocurrencies');
    addCategoryToSuggestions(predefinedCategories.Metrics, 'Metrics');
    const remainingCommonSymbols = otherCommonBase.filter(s => COMMON_ITEM_SUGGESTIONS.includes(s) && !processedSymbols.has(s));
    addCategoryToSuggestions(remainingCommonSymbols, 'Other Common', false);
    const userUniqueSymbols = allDbItemSymbols.filter(s => !processedSymbols.has(s)).sort();
    if (userUniqueSymbols.length > 0) addCategoryToSuggestions(userUniqueSymbols, 'Your Items', false);
    return elements;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allDbItemSymbols]);


  if (accounts.length === 0) {
    return (
      <div className="text-center p-4">
        <p className="text-text_muted">You need to create an account first before adding transactions.</p>
        <Button onClick={onClose} className="mt-4">Close</Button>
      </div>
    );
  }

  const currentSymbolTrimUpper = itemSymbol.trim().toUpperCase();

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Select
        label="Account"
        id="transactionAccount"
        value={accountId}
        onChange={(e) => setAccountId(e.target.value)}
        options={accounts.map(acc => ({ value: acc.id, label: acc.name }))}
        error={errors.account}
        required
      />
      <Input
        label="Select from Menu or Type to create new item"
        id="itemSymbol"
        value={itemSymbol}
        onChange={(e) => setItemSymbol(e.target.value)} // Let user type in any case, will be uppercased on save
        error={errors.itemSymbol}
        list="item-suggestions"
        required
        autoComplete="off"
        placeholder="e.g. USD, MYCOIN, COLLECTIBLE_X"
      />
      <datalist id="item-suggestions">
        {groupedItemSuggestions}
      </datalist>

      {showItemCustomization && currentSymbolTrimUpper && (
        <div className="p-3 my-2 border border-dashed border-accent_green rounded-lg bg-primary space-y-3">
            <h4 className="text-sm font-semibold text-accent_green flex items-center gap-1.5">
                <SparklesIcon className="w-4 h-4" />
                Customize Appearance for "{currentSymbolTrimUpper}"
            </h4>
            <CustomItemColorPicker 
              selectedColor={customColor || FALLBACK_DEFAULT_COLOR}
              onColorSelect={(color) => {
                setCustomColor(color);
                setCustomImageDataUrl(null); // Clear image if color is chosen
                setCustomVectorIconKey(undefined); // Clear vector icon if color is chosen
              }}
              itemSymbolPreview={currentSymbolTrimUpper}
            />
            <ImageUploader 
              onImageUploaded={(base64) => {
                setCustomImageDataUrl(base64);
                if (base64) setCustomVectorIconKey(undefined); // Clear vector icon if image is uploaded
              }}
              currentImageUrl={customImageDataUrl}
              itemSymbolPreview={currentSymbolTrimUpper}
            />
            <PredefinedVectorIconPicker
              availableIcons={PREDEFINED_ITEM_ICONS}
              selectedIconKey={customVectorIconKey}
              onIconSelect={(key) => {
                setCustomVectorIconKey(key);
                if (key) setCustomImageDataUrl(null); // Clear image if vector icon is chosen
              }}
              iconColor={customColor}
            />
        </div>
      )}

      <Input
        label="Amount"
        id="transactionAmount"
        type="text" 
        inputMode="decimal"
        value={amount}
        onChange={handleAmountChange}
        error={errors.amount}
        required
      />
      <Select
        label="Transaction Type"
        id="transactionType"
        value={type}
        onChange={(e) => setType(e.target.value as TransactionType)}
        options={Object.values(TransactionType).map(t => ({ value: t, label: t }))}
        required
      />
      <Textarea
        label="Note (Optional)"
        id="transactionNote"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
        <Button type="submit">Add Transaction</Button>
      </div>
    </form>
  );
};
