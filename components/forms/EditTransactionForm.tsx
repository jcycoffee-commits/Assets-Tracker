
import React, { useState, useEffect, useMemo } from 'react';
import { useData } from '../../contexts/DataContext';
import { useCustomItemAppearance } from '../../contexts/CustomItemAppearanceContext';
import { Transaction, TransactionType } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Textarea } from '../ui/Textarea';
import { COMMON_ITEM_SUGGESTIONS, ITEM_DATA, PREDEFINED_ITEM_ICONS, MAX_DECIMAL_PLACES, FALLBACK_DEFAULT_COLOR } from '../../constants'; // Added FALLBACK_DEFAULT_COLOR
import { CustomItemColorPicker } from '../items/CustomItemColorPicker';
import { ImageUploader } from './ImageUploader'; 
import { PredefinedVectorIconPicker } from '../items/PredefinedVectorIconPicker';
import { SparklesIcon } from '../icons/SparklesIcon';


interface EditTransactionFormProps {
  transaction: Transaction;
  onSuccess?: () => void;
  onClose: () => void;
}

export const EditTransactionForm: React.FC<EditTransactionFormProps> = ({ transaction, onSuccess, onClose }) => {
  const { updateTransaction, getAllUniqueItemSymbols, getAccountBalanceForItem } = useData();
  const { getItemAppearance, setCustomItemAppearance } = useCustomItemAppearance();

  const [itemSymbol, setItemSymbol] = useState(transaction.itemSymbol);
  const [amount, setAmount] = useState(transaction.amount.toString());
  const [type, setType] = useState<TransactionType>(transaction.type);
  const [note, setNote] = useState(transaction.note || '');
  const [errors, setErrors] = useState<{ itemSymbol?: string; amount?: string }>({});

  const [showItemCustomization, setShowItemCustomization] = useState(true); // Always show for edit
  const [customColor, setCustomColor] = useState<string | undefined>(undefined);
  const [customImageDataUrl, setCustomImageDataUrl] = useState<string | null>(null);
  const [customVectorIconKey, setCustomVectorIconKey] = useState<string | undefined>(undefined);
  
  const allDbItemSymbols = getAllUniqueItemSymbols(); 
  const itemSuggestions = useMemo(() => Array.from(new Set([...COMMON_ITEM_SUGGESTIONS, ...allDbItemSymbols])).sort(), [allDbItemSymbols]);


  useEffect(() => {
    setItemSymbol(transaction.itemSymbol);
    setAmount(transaction.amount.toString());
    setType(transaction.type);
    setNote(transaction.note || '');
    
    const appearance = getItemAppearance(transaction.itemSymbol);
    setCustomColor(appearance.color);
    setCustomImageDataUrl(appearance.imageDataUrl || null);
    setCustomVectorIconKey(appearance.vectorIconKey || undefined);
  }, [transaction, getItemAppearance]);

  // Handle item symbol change during edit to update customization previews
  useEffect(() => {
    const currentSymbolTrimmedUpper = itemSymbol.trim().toUpperCase();
    if (currentSymbolTrimmedUpper) {
        const appearance = getItemAppearance(currentSymbolTrimmedUpper);
        // If symbol changed to one that already has customization, load it.
        // Otherwise, keep current customization choices or reset if symbol is totally new.
        if (currentSymbolTrimmedUpper !== transaction.itemSymbol.toUpperCase()){
             setCustomColor(appearance.color);
             setCustomImageDataUrl(appearance.imageDataUrl || null);
             setCustomVectorIconKey(appearance.vectorIconKey || undefined);
        }
    }
  }, [itemSymbol, getItemAppearance, transaction.itemSymbol]);


  const validateForm = (): boolean => {
    const newErrors: { itemSymbol?: string; amount?: string } = {};
    const upperItemSymbol = itemSymbol.trim().toUpperCase();
    if (!upperItemSymbol) newErrors.itemSymbol = 'Item symbol is required.';
    
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) newErrors.amount = 'Amount must be a positive number.';

    if (type === TransactionType.OUT && upperItemSymbol && !isNaN(numAmount) && numAmount > 0) {
        const balance = getAccountBalanceForItem(transaction.accountId, upperItemSymbol, transaction.id);
        if (balance < numAmount) {
            newErrors.amount = `Insufficient balance. Available (excl. this tx): ${balance.toFixed(MAX_DECIMAL_PLACES)}`;
        }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const finalItemSymbol = itemSymbol.trim().toUpperCase();

    // Save custom appearance, potentially for a new symbol if it was changed
    if (customImageDataUrl) {
        setCustomItemAppearance(finalItemSymbol, { imageDataUrl: customImageDataUrl });
    } else if (customVectorIconKey) {
        setCustomItemAppearance(finalItemSymbol, { vectorIconKey: customVectorIconKey, color: customColor });
    } else if (customColor) { // Check if color is different from default for this item
        const defaultForItem = ITEM_DATA[finalItemSymbol]?.defaultColor || FALLBACK_DEFAULT_COLOR;
        if(customColor !== defaultForItem || !ITEM_DATA[finalItemSymbol]){ // save if color changed or if it's a new item
             setCustomItemAppearance(finalItemSymbol, { color: customColor });
        } else {
             // If color is same as default and no other customization, can clear entry
             const currentAppearance = getItemAppearance(finalItemSymbol);
             if(!currentAppearance.imageDataUrl && !currentAppearance.vectorIconKey && currentAppearance.color === defaultForItem){
                // This logic might be complex. Simplest is to just set it. Context can optimize.
                setCustomItemAppearance(finalItemSymbol, { color: customColor });
             }
        }
    }


    const updatedTx = updateTransaction(transaction.id, {
      itemSymbol: finalItemSymbol,
      amount: parseFloat(amount),
      type,
      note: note.trim(),
    });

    if (updatedTx) {
      if (onSuccess) onSuccess();
      onClose();
    }
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    value = value.replace(/[^0-9.]/g, '');
    const parts = value.split('.');
    if (parts.length > 2) { value = parts[0] + '.' + parts.slice(1).join(''); }
    if (parts[1] && parts[1].length > MAX_DECIMAL_PLACES) { value = parts[0] + '.' + parts[1].substring(0, MAX_DECIMAL_PLACES); }
    setAmount(value);
  };
  
  const currentSymbolTrimUpper = itemSymbol.trim().toUpperCase();

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Item Symbol"
        id="editItemSymbol"
        value={itemSymbol}
        onChange={(e) => setItemSymbol(e.target.value)} // Let user type in any case
        error={errors.itemSymbol}
        list="edit-item-suggestions"
        required
        autoComplete="off"
      />
      <datalist id="edit-item-suggestions">
        {itemSuggestions.map(suggestion => <option key={suggestion} value={suggestion} />)}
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
                setCustomImageDataUrl(null); 
                setCustomVectorIconKey(undefined);
              }}
              itemSymbolPreview={currentSymbolTrimUpper}
            />
            <ImageUploader 
              onImageUploaded={(base64) => {
                setCustomImageDataUrl(base64);
                if (base64) setCustomVectorIconKey(undefined);
              }}
              currentImageUrl={customImageDataUrl}
              itemSymbolPreview={currentSymbolTrimUpper}
            />
            <PredefinedVectorIconPicker
              availableIcons={PREDEFINED_ITEM_ICONS}
              selectedIconKey={customVectorIconKey}
              onIconSelect={(key) => {
                setCustomVectorIconKey(key);
                if (key) setCustomImageDataUrl(null);
              }}
              iconColor={customColor}
            />
        </div>
      )}

      <Input
        label="Amount"
        id="editTransactionAmount"
        type="text"
        inputMode="decimal"
        value={amount}
        onChange={handleAmountChange}
        error={errors.amount}
        required
      />
      <Select
        label="Transaction Type"
        id="editTransactionType"
        value={type}
        onChange={(e) => setType(e.target.value as TransactionType)}
        options={Object.values(TransactionType).map(t => ({ value: t, label: t }))}
        required
      />
      <Textarea
        label="Note (Optional)"
        id="editTransactionNote"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
        <Button type="submit">Save Changes</Button>
      </div>
    </form>
  );
};
