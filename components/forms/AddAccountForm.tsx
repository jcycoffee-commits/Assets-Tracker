
import React, { useState, useMemo } from 'react';
import { useData } from '../../contexts/DataContext';
import { ItemAccount } from '../../types';
import { COMMON_ACCOUNT_TYPE_SUGGESTIONS, ACCOUNT_COLORS_PALETTE, PREDEFINED_ACCOUNT_ICONS, COLOR_WHITE_PALETTE } from '../../constants';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { DefaultItemIcon } from '../icons/DefaultItemIcon'; // For color picker checkmark
import { PredefinedAccountIconPicker } from '../accounts/PredefinedAccountIconPicker';

interface AddAccountFormProps {
  onSuccess?: (newAccount: ItemAccount) => void;
  onClose: () => void;
}

export const AddAccountForm: React.FC<AddAccountFormProps> = ({ onSuccess, onClose }) => {
  const { addAccount, accounts, getAllUniqueAccountTypes } = useData();
  const [name, setName] = useState('');
  const [accountType, setAccountType] = useState('');
  const [selectedColor, setSelectedColor] = useState<string>(ACCOUNT_COLORS_PALETTE[accounts.length % ACCOUNT_COLORS_PALETTE.length] || ACCOUNT_COLORS_PALETTE[0]);
  const [selectedIconKey, setSelectedIconKey] = useState<string | undefined>(undefined);
  const [nameError, setNameError] = useState('');
  const [accountTypeError, setAccountTypeError] = useState('');

  const accountTypeDatalistId = "new-account-type-suggestions";

  const accountTypeSuggestions = useMemo(() => {
    const userTypes = getAllUniqueAccountTypes();
    return Array.from(new Set([...COMMON_ACCOUNT_TYPE_SUGGESTIONS, ...userTypes])).sort();
  }, [getAllUniqueAccountTypes]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setNameError('');
    setAccountTypeError('');
    let isValid = true;

    if (!name.trim()) {
      setNameError('Account name is required.');
      isValid = false;
    }
    if (!accountType.trim()) {
      setAccountTypeError('Account type is required.');
      isValid = false;
    }

    if (!isValid) return;

    const newAccount = addAccount(name, accountType, selectedColor, selectedIconKey);
    if (newAccount) {
      if (onSuccess) onSuccess(newAccount); 
      onClose();
    } else {
      if (accounts.some(acc => acc.name.toLowerCase() === name.trim().toLowerCase())) {
        setNameError('An account with this name already exists.');
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Account Name"
        id="accountName"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={nameError}
        required
        autoFocus
      />
      <Input
        label="Account Type (e.g., Bank, Crypto..) or Type to create a new Account Type."
        id="accountType"
        value={accountType}
        onChange={(e) => setAccountType(e.target.value)}
        error={accountTypeError}
        list={accountTypeDatalistId}
        required
        placeholder="Enter or choose a type"
      />
      <datalist id={accountTypeDatalistId}>
        {accountTypeSuggestions.map(suggestion => (
          <option key={suggestion} value={suggestion} />
        ))}
      </datalist>

      <div>
        <label className="block text-sm font-medium text-text_muted mb-1">Account Color</label>
        <div className="flex flex-wrap gap-2 p-2 bg-primary rounded-md border border-border_main">
          {ACCOUNT_COLORS_PALETTE.map(color => {
            const isWhiteSelected = selectedColor === COLOR_WHITE_PALETTE && color === COLOR_WHITE_PALETTE;
            const checkmarkColor = isWhiteSelected ? '#374151' : 'white'; // Dark gray for checkmark on white bg
            return (
            <button
              key={color}
              type="button"
              onClick={() => setSelectedColor(color)}
              className={`w-8 h-8 rounded-full focus:outline-none ring-offset-2 ring-offset-primary transition-all ${
                selectedColor === color ? 'ring-2 ring-accent_green scale-110' : 'hover:ring-1 hover:ring-border_input'
              }`}
              style={{ backgroundColor: color }}
              aria-label={`Select color ${color}`}
            >
              {selectedColor === color && <DefaultItemIcon color={checkmarkColor} className="w-4 h-4 m-auto opacity-70" />}
            </button>
          );
        })}
        </div>
      </div>
      
      <PredefinedAccountIconPicker
        availableIcons={PREDEFINED_ACCOUNT_ICONS}
        selectedIconKey={selectedIconKey}
        onIconSelect={setSelectedIconKey}
        iconColor={selectedColor} // Pass selected color to style icons in picker
      />

      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
        <Button type="submit">Create Account</Button>
      </div>
    </form>
  );
};
