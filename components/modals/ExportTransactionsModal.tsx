
import React, { useState, useEffect } from 'react';
import { ItemAccount } from '../../types';
import { useData } from '../../contexts/DataContext';
import { useNotification } from '../../contexts/NotificationContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { DownloadIcon } from '../icons/DownloadIcon'; // Changed from ExportIcon to DownloadIcon
import { EmailIcon } from '../icons/EmailIcon'; // Import EmailIcon
import { PREDEFINED_DATE_RANGES, UI_ICON_SIZE } from '../../constants';
import { getPredefinedDateRange, PredefinedDateRangeKey, getISODateString } from '../../utils/dateUtils';
import { generateAccountTransactionsCSV, initiateCsvDownload } from '../../utils/exportUtils'; // Changed to initiateCsvDownload

interface ExportTransactionsModalProps {
  account: ItemAccount;
  onClose: () => void;
}

export const ExportTransactionsModal: React.FC<ExportTransactionsModalProps> = ({ account, onClose }) => {
  const { transactions: allTransactions } = useData();
  const { addNotification } = useNotification();

  const [selectedRangeKey, setSelectedRangeKey] = useState<PredefinedDateRangeKey>('ALL_TIME');
  const [customStartDate, setCustomStartDate] = useState<string>('');
  const [customEndDate, setCustomEndDate] = useState<string>('');
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    if (selectedRangeKey !== 'ALL_TIME' && selectedRangeKey !== 'CUSTOM') {
      const { startDate, endDate } = getPredefinedDateRange(selectedRangeKey);
      setCustomStartDate(startDate ? startDate.split('T')[0] : '');
      setCustomEndDate(endDate ? endDate.split('T')[0] : '');
    } else if (selectedRangeKey === 'ALL_TIME') {
      setCustomStartDate('');
      setCustomEndDate('');
    }
  }, [selectedRangeKey]);
  
  const prepareCsvData = (): { csvData: string; fileName: string; dateRangeLabelForEmail: string } | null => {
    let finalStartDate = customStartDate;
    let finalEndDate = customEndDate;
    let rangeLabel: string = selectedRangeKey;
    let dateRangeLabelForEmail = PREDEFINED_DATE_RANGES.find(r => r.key === selectedRangeKey)?.label || 'Selected Range';


    if (selectedRangeKey !== 'CUSTOM') {
      const predefined = getPredefinedDateRange(selectedRangeKey);
      finalStartDate = predefined.startDate ? predefined.startDate.split('T')[0] : '';
      finalEndDate = predefined.endDate ? predefined.endDate.split('T')[0] : '';
      rangeLabel = predefined.rangeLabel; // This is a short key like 'LastMonth'
    } else {
      if (customStartDate && customEndDate && new Date(customStartDate) > new Date(customEndDate)) {
        addNotification('Start date cannot be after end date for custom range.', 'error');
        return null;
      }
      rangeLabel = `Custom_${customStartDate || 'any'}_to_${customEndDate || 'any'}`;
      dateRangeLabelForEmail = `Custom: ${customStartDate || 'Start'} to ${customEndDate || 'End'}`;
    }
    
    const accountTransactions = allTransactions.filter(tx => tx.accountId === account.id);

    if (accountTransactions.length === 0) {
        addNotification(`No transactions found for account "${account.name}" in the selected range.`, 'info');
        return null;
    }
    
    // Construct filename for CSV
    const sanitizedAccountName = account.name.replace(/[^a-z0-9]/gi, '_');
    const timestamp = new Date().toISOString().replace(/[:.T-]/g, '').substring(0, 14);
    let rangePartForFilename = rangeLabel;
    if (rangeLabel.startsWith('Custom_')) {
        rangePartForFilename = rangeLabel.replace(/Custom_(\d{4}-\d{2}-\d{2})_to_(\d{4}-\d{2}-\d{2})/, '$1_to_$2').replace(/any/g, 'AnyDate');
    }
    const fileName = `${sanitizedAccountName}_Transactions_${rangePartForFilename}_${timestamp}.csv`;

    const csvData = generateAccountTransactionsCSV(accountTransactions, account, finalStartDate, finalEndDate);
    return { csvData, fileName, dateRangeLabelForEmail };
  };


  const handleDownload = async () => {
    setIsExporting(true);
    const data = prepareCsvData();
    if (!data) {
      setIsExporting(false);
      return;
    }

    try {
      const downloadResult = await initiateCsvDownload(data.csvData, data.fileName);
      if (downloadResult.success) {
        addNotification(`Transactions for "${account.name}" downloaded as ${downloadResult.filename}.`, 'success');
        onClose();
      } else if (downloadResult.userCancelled) {
        addNotification('CSV download cancelled by user.', 'info');
      } else {
        addNotification('Failed to download CSV. Please try again.', 'error');
      }
    } catch (error) {
      console.error("Error downloading CSV:", error);
      addNotification('Failed to download transactions. Please try again.', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  const handleEmail = async () => {
    setIsExporting(true);
    const data = prepareCsvData();
    if (!data) {
      setIsExporting(false);
      return;
    }
    
    try {
      const downloadResult = await initiateCsvDownload(data.csvData, data.fileName);
      if (downloadResult.success && downloadResult.filename) {
        addNotification(`CSV file "${downloadResult.filename}" downloaded. Please attach it to your email.`, 'success');
        
        const subject = encodeURIComponent(`Assets Tracker - CSV Export: ${account.name} (${data.dateRangeLabelForEmail})`);
        const body = encodeURIComponent(
`Hello,

Please find the transaction data for account "${account.name}" (Range: ${data.dateRangeLabelForEmail}) attached.

Filename: ${downloadResult.filename}

This file was downloaded to your device. Please attach it to this email.

Generated by Assets Tracker.
`
        );
        window.location.href = `mailto:?subject=${subject}&body=${body}`;
        onClose();

      } else if (downloadResult.userCancelled) {
        addNotification('CSV download cancelled by user. Email not sent.', 'info');
      } else {
         addNotification('Failed to prepare CSV for email. Please try downloading first.', 'error');
      }
    } catch (error) {
        console.error("Error preparing CSV for email:", error);
        addNotification('Failed to prepare transactions for email. Please try again.', 'error');
    } finally {
        setIsExporting(false);
    }
  };


  return (
    <div className="space-y-4">
      <p className="text-sm text-text_muted">
        Exporting transactions for: <strong className="text-text_main">{account.name}</strong>
      </p>

      <div>
        <label className="block text-sm font-medium text-text_muted mb-1">Select Date Range:</label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
          {PREDEFINED_DATE_RANGES.map(range => (
            <Button
              key={range.key}
              variant={selectedRangeKey === range.key ? 'primary' : 'outline'}
              onClick={() => setSelectedRangeKey(range.key as PredefinedDateRangeKey)}
              size="sm"
            >
              {range.label}
            </Button>
          ))}
        </div>
      </div>

      {selectedRangeKey === 'CUSTOM' && (
        <div className="space-y-3 p-3 border border-border_main rounded-md bg-primary">
          <h4 className="text-sm font-medium text-text_muted">Custom Date Range:</h4>
          <Input
            type="date"
            label="Start Date"
            id="customStartDate"
            value={customStartDate}
            onChange={(e) => setCustomStartDate(e.target.value)}
            wrapperClassName="mb-0"
            max={getISODateString(new Date())} 
          />
          <Input
            type="date"
            label="End Date"
            id="customEndDate"
            value={customEndDate}
            onChange={(e) => setCustomEndDate(e.target.value)}
            wrapperClassName="mb-0"
            min={customStartDate || undefined} 
            max={getISODateString(new Date())} 
          />
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-3 pt-4">
        <Button type="button" variant="ghost" onClick={onClose} disabled={isExporting} className="order-last sm:order-first">
          Cancel
        </Button>
        <Button 
            type="button" 
            onClick={handleDownload} 
            leftIcon={<DownloadIcon className={UI_ICON_SIZE} />} 
            disabled={isExporting}
        >
          {isExporting ? 'Preparing...' : 'Download CSV'}
        </Button>
        <Button 
            type="button" 
            onClick={handleEmail} 
            leftIcon={<EmailIcon className={UI_ICON_SIZE} />} 
            disabled={isExporting}
            variant="secondary"
        >
          {isExporting ? 'Preparing...' : 'Email CSV'}
        </Button>
      </div>
    </div>
  );
};
