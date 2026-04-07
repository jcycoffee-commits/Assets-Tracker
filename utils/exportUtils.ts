
import { Transaction, ItemAccount, TransactionType } from '../types';
import { formatDateForCSV } from './dateUtils';

// Duplicating necessary interface definitions from backupRestoreUtils.ts
// as they are not exported from there and are needed for showSaveFilePicker.
interface FileSystemFileHandle {
  kind: 'file';
  getFile(): Promise<File>;
  createWritable(options?: FileSystemCreateWritableOptions): Promise<FileSystemWritableFileStream>;
  readonly name: string;
  isSameEntry(other: FileSystemFileHandle): Promise<boolean>;
  queryPermission(descriptor?: FileSystemHandlePermissionDescriptor): Promise<PermissionState>;
  requestPermission(descriptor?: FileSystemHandlePermissionDescriptor): Promise<PermissionState>;
}

interface FileSystemCreateWritableOptions {
  keepExistingData?: boolean;
}

interface FileSystemWritableFileStream extends WritableStream {
  write(data: FileSystemWriteChunkType): Promise<void>;
  seek(position: number): Promise<void>;
  truncate(size: number): Promise<void>;
  close(): Promise<void>;
}

type FileSystemWriteChunkType = BufferSource | Blob | string;

interface FileSystemHandlePermissionDescriptor {
  mode?: 'read' | 'readwrite';
}

interface SaveFilePickerOptions {
  suggestedName?: string;
  types?: Array<{
    description?: string;
    accept?: Record<string, string[]>;
  }>;
  excludeAcceptAllOption?: boolean;
}

declare global {
  interface Window {
    showSaveFilePicker?(options?: SaveFilePickerOptions): Promise<FileSystemFileHandle>;
  }
}


function escapeCsvValue(value: string | number | undefined): string {
  if (value === undefined || value === null) {
    return '';
  }
  const stringValue = String(value);
  if (/[",\r\n]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }
  return stringValue;
}

export function generateAccountTransactionsCSV(
  allTransactionsForAccount: Transaction[],
  account: ItemAccount,
  startDate?: string, 
  endDate?: string    
): string {
  const headers = ['Date', 'Account Name', 'Item Symbol', 'Type', 'Amount', 'Note', 'Account ID'];
  
  let filteredTransactions = allTransactionsForAccount;

  if (startDate) {
    const start = new Date(startDate);
    start.setHours(0,0,0,0); 
    filteredTransactions = filteredTransactions.filter(tx => new Date(tx.date) >= start);
  }
  if (endDate) {
    const end = new Date(endDate);
    end.setHours(23,59,59,999); 
    filteredTransactions = filteredTransactions.filter(tx => new Date(tx.date) <= end);
  }

  filteredTransactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const csvRows = filteredTransactions.map(tx => {
    return [
      formatDateForCSV(tx.date),          
      escapeCsvValue(account.name),       
      escapeCsvValue(tx.itemSymbol),      
      escapeCsvValue(tx.type),            
      escapeCsvValue(tx.type === TransactionType.IN ? tx.amount : -tx.amount), 
      escapeCsvValue(tx.note),            
      escapeCsvValue(account.id),         
    ].join(',');
  });

  return [headers.join(','), ...csvRows].join('\r\n');
}

export async function initiateCsvDownload(
  csvString: string, 
  fileName: string
): Promise<{ success: boolean; userCancelled?: boolean; filename?: string }> {
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });

  if (window.showSaveFilePicker) {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: fileName,
        types: [{
          description: 'CSV Files',
          accept: { 'text/csv': ['.csv'] },
        }],
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return { success: true, filename: handle.name || fileName };
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.info('CSV export cancelled by user.');
        return { success: false, userCancelled: true, filename: fileName };
      }
      console.info(`showSaveFilePicker failed (this is expected in some environments like iframes), attempting fallback download method. Error: ${error.name} - ${error.message}`);
      // Fall through to link method for other errors
    }
  }

  // Fallback for browsers that don't support showSaveFilePicker or if it failed unexpectedly
  try {
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', fileName);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      return { success: true, filename: fileName };
    }
    // If link download is not supported (very unlikely for modern browsers)
    console.warn('Fallback CSV download method (<a> tag with download attribute) is not supported by this browser.');
    return { success: false, filename: fileName };
  } catch (fallbackError: any) {
    console.error('Error during fallback CSV download:', fallbackError.name, fallbackError.message);
    return { success: false, filename: fileName };
  }
}
