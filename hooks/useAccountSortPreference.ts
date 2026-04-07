
import { Dispatch, SetStateAction } from 'react';
import { AccountSortOption } from '../types';
import { useLocalStorage } from './useLocalStorage';
import { ACCOUNT_SORT_PREFERENCE_STORAGE_KEY } from '../constants';

export function useAccountSortPreference(): [AccountSortOption, Dispatch<SetStateAction<AccountSortOption>>] {
  return useLocalStorage<AccountSortOption>(
    ACCOUNT_SORT_PREFERENCE_STORAGE_KEY,
    AccountSortOption.DATE_ASC // Default sort: Oldest First
  );
}
