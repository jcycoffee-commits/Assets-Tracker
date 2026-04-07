
import { BackupData, ItemAccount, Transaction, CustomItemAppearanceMap, AccountType, CustomItemAppearanceData, TransactionType as TxType } from '../types';
import { BACKUP_FORMAT_VERSION, BACKUP_FILE_EXTENSION, BACKUP_FILE_NAME_PREFIX, ACCOUNT_COLORS_PALETTE } from '../constants';

interface FileSystemHandle {
  kind: 'file' | 'directory';
  name: string;
  isSameEntry?(other: FileSystemHandle): Promise<boolean>;
  queryPermission?(descriptor?: FileSystemHandlePermissionDescriptor): Promise<PermissionState>;
  requestPermission?(descriptor?: FileSystemHandlePermissionDescriptor): Promise<PermissionState>;
}

interface FileSystemFileHandle extends FileSystemHandle {
  kind: 'file';
  getFile(): Promise<File>;
  createWritable(options?: FileSystemCreateWritableOptions): Promise<FileSystemWritableFileStream>;
}

interface FileSystemCreateWritableOptions {
  keepExistingData?: boolean;
}

interface FileSystemWritableFileStream extends WritableStream {
  write(data: FileSystemWriteChunkType): Promise<void>;
  seek(position: number): Promise<void>;
  truncate(size: number): Promise<void>;
}

type FileSystemWriteChunkType = BufferSource | Blob | string | WriteParams;

interface WriteParams {
  type: 'write' | 'seek' | 'truncate';
  data?: BufferSource | Blob | string;
  position?: number;
  size?: number;
}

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

export function createBackupJson(
  accounts: ItemAccount[], 
  transactions: Transaction[], 
  customItemAppearances: CustomItemAppearanceMap
): string {
  const backupData: BackupData = {
    backupFormatVersion: BACKUP_FORMAT_VERSION,
    accounts,
    transactions,
    customItemAppearances,
  };
  return JSON.stringify(backupData, null, 2);
}

export async function saveBackupToFile(jsonData: string): Promise<{ success: boolean; message: string }> {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const fileName = `${BACKUP_FILE_NAME_PREFIX}${timestamp}${BACKUP_FILE_EXTENSION}`;

  try {
    if (window.showSaveFilePicker) {
      const handle = await window.showSaveFilePicker({
        suggestedName: fileName,
        types: [{
          description: 'JSON Files',
          accept: { 'application/json': [BACKUP_FILE_EXTENSION] },
        }],
      });
      const writable = await handle.createWritable();
      await writable.write(jsonData);
      await writable.close();
      return { success: true, message: `Backup saved as ${fileName}` };
    } else {
      const blob = new Blob([jsonData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return { success: true, message: `Backup download initiated as ${fileName}` };
    }
  } catch (error: any) {
    if (error.name === 'AbortError') {
      return { success: false, message: 'Backup save cancelled by user.' };
    }
    console.error("Error saving backup file:", error);
    return { success: false, message: `Error saving backup: ${error.message}` };
  }
}

export function parseBackupFile(fileContent: string): { success: boolean; data?: BackupData; error?: string } {
  try {
    const parsed = JSON.parse(fileContent);
    if (typeof parsed !== 'object' || parsed === null) {
      return { success: false, error: 'Invalid backup format: Not an object.' };
    }

    if (typeof parsed.backupFormatVersion !== 'number' || parsed.backupFormatVersion !== BACKUP_FORMAT_VERSION) {
      return { success: false, error: `Unsupported backup version. Expected ${BACKUP_FORMAT_VERSION}, got ${parsed.backupFormatVersion}.` };
    }

    if (!Array.isArray(parsed.accounts) || !Array.isArray(parsed.transactions) || typeof parsed.customItemAppearances !== 'object') {
      return { success: false, error: 'Invalid backup structure: Missing or malformed data arrays.' };
    }
    
    const validatedAccounts = (parsed.accounts as any[]).map((acc: any): ItemAccount => ({
        id: typeof acc.id === 'string' ? acc.id : crypto.randomUUID(),
        name: typeof acc.name === 'string' ? acc.name.trim() : 'Unnamed Account',
        color: typeof acc.color === 'string' ? acc.color : ACCOUNT_COLORS_PALETTE[0],
        createdAt: typeof acc.createdAt === 'string' ? acc.createdAt : new Date(0).toISOString(), // Add ISO date validation if needed
        accountType: (typeof acc.accountType === 'string' && acc.accountType.trim()) ? acc.accountType.trim() : 'Other',
        vectorIconKey: typeof acc.vectorIconKey === 'string' ? acc.vectorIconKey : undefined,
    })).filter(acc => acc.name !== '');

    const validatedTransactions: Transaction[] = (parsed.transactions as any[]).map((tx: any): Transaction => {
        const typeIsValid = tx.type === TxType.IN || tx.type === TxType.OUT;
        return {
            id: typeof tx.id === 'string' ? tx.id : crypto.randomUUID(),
            accountId: typeof tx.accountId === 'string' ? tx.accountId : 'INVALID_ACCOUNT_ID',
            itemSymbol: (typeof tx.itemSymbol === 'string' ? tx.itemSymbol : 'UNKNOWN').toUpperCase().trim(),
            date: typeof tx.date === 'string' ? tx.date : new Date(0).toISOString(), // Add ISO date validation if needed
            amount: typeof tx.amount === 'number' && tx.amount > 0 ? tx.amount : 0,
            type: typeIsValid ? tx.type : TxType.IN,
            note: typeof tx.note === 'string' ? tx.note : undefined,
        };
    }).filter(tx => tx.accountId !== 'INVALID_ACCOUNT_ID' && tx.amount > 0 && tx.itemSymbol !== '' && tx.itemSymbol !== 'UNKNOWN');


    const validatedCustomAppearances: CustomItemAppearanceMap = {};
    if (parsed.customItemAppearances && typeof parsed.customItemAppearances === 'object') {
      for (const key in parsed.customItemAppearances) {
          if (Object.prototype.hasOwnProperty.call(parsed.customItemAppearances, key)) {
              const appearance = parsed.customItemAppearances[key] as any;
              if (appearance && typeof appearance === 'object') {
                validatedCustomAppearances[key.toUpperCase().trim()] = {
                    color: typeof appearance.color === 'string' ? appearance.color : undefined,
                    imageDataUrl: typeof appearance.imageDataUrl === 'string' ? appearance.imageDataUrl : undefined,
                    vectorIconKey: typeof appearance.vectorIconKey === 'string' ? appearance.vectorIconKey : undefined,
                };
              }
          }
      }
    }
    
    const resultData: BackupData = {
        backupFormatVersion: parsed.backupFormatVersion as number,
        accounts: validatedAccounts,
        transactions: validatedTransactions,
        customItemAppearances: validatedCustomAppearances
    };

    return { 
        success: true, 
        data: resultData
    };

  } catch (e: any) {
    console.error("Error parsing backup file:", e);
    return { success: false, error: `Failed to parse backup file: ${e.message}` };
  }
}
