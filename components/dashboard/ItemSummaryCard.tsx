
import React, { useState } from 'react';
// Removed: BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, Cell
import { GlobalItemSummary } from '../../types';
import { ItemIcon } from '../items/ItemIcon';
import { ChevronDownIcon } from '../icons/ChevronDownIcon';
import { ChevronUpIcon } from '../icons/ChevronUpIcon';
import { useCustomItemAppearance } from '../../contexts/CustomItemAppearanceContext';
import { ITEM_ICON_SIZE_MD, MAX_DECIMAL_PLACES, PREDEFINED_ACCOUNT_ICONS, ITEM_ICON_SIZE_SM } from '../../constants';
// Removed: import { getContrastTextColor } from '../../utils/colorUtils'; // No longer needed here


interface ItemSummaryCardProps {
  summary: GlobalItemSummary;
}

// Removed: CustomTooltipContent component as Recharts BarChart is removed from expanded view.

export const ItemSummaryCard: React.FC<ItemSummaryCardProps> = ({ summary }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { getItemAppearance } = useCustomItemAppearance();
  const itemAppearance = getItemAppearance(summary.itemSymbol);
  const itemDisplayColor = itemAppearance.color || '#ccc';

  const distributionData = summary.accountsHolding.map(ah => ({
    accountName: ah.accountName,
    amount: ah.amount,
    accountColor: ah.accountColor,
    accountIconKey: ah.accountIconKey,
  })).sort((a,b) => b.amount - a.amount); // Sort by amount descending

  const isInteractive = summary.accountsHolding.length > 0;

  const maxAmount = distributionData.length > 0 ? Math.max(...distributionData.map(d => d.amount)) : 0;

  return (
    <div 
      className={`bg-primary rounded-xl overflow-hidden card-solid border-l-4 transition-all duration-300 ease-in-out`}
      style={{ borderLeftColor: itemDisplayColor }}
    >
      <div 
        className={`flex items-center justify-between p-4 ${isInteractive ? 'cursor-pointer' : ''}`}
        onClick={isInteractive ? () => setIsExpanded(!isExpanded) : undefined}
        role={isInteractive ? "button" : undefined}
        tabIndex={isInteractive ? 0 : undefined}
        onKeyPress={isInteractive ? (e) => (e.key === 'Enter' || e.key === ' ') && setIsExpanded(!isExpanded) : undefined}
        aria-expanded={isExpanded}
      >
        <div className="flex items-center min-w-0">
          <ItemIcon itemSymbol={summary.itemSymbol} size={ITEM_ICON_SIZE_MD} className="mr-3 shrink-0" />
          <div className="flex items-baseline gap-x-2 flex-wrap min-w-0">
            <h3 className="text-xl font-semibold truncate" style={{ color: itemDisplayColor }}>{summary.itemSymbol}</h3>
            <p className="text-lg font-bold text-text_main truncate"> 
              {parseFloat(summary.totalAmount.toFixed(MAX_DECIMAL_PLACES))}
            </p>
          </div>
        </div>
        <div className="text-right ml-2 shrink-0">
            <p className="text-xs text-highlight_yellow">
                In {summary.accountsHolding.length} account{summary.accountsHolding.length !== 1 ? 's' : ''}
            </p>
            {isInteractive && (
                 isExpanded ? <ChevronUpIcon className="w-5 h-5 text-text_muted mt-1 inline-block" /> : <ChevronDownIcon className="w-5 h-5 text-text_muted mt-1 inline-block" />
            )}
        </div>
      </div>
      {isExpanded && isInteractive && (
        <div className="p-4 border-t border-border_main bg-card_bg">
          <h4 className="text-sm font-semibold text-text_muted mb-3">Distribution by Account:</h4>
          {distributionData.length > 0 ? (
            <div className="space-y-3">
              {distributionData.map(ah => {
                const AccountIcon = PREDEFINED_ACCOUNT_ICONS.find(icon => icon.key === ah.accountIconKey)?.component;
                const barWidthPercent = maxAmount > 0 ? (ah.amount / maxAmount) * 100 : 0;

                return (
                  <div key={ah.accountName} className="text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center">
                        {AccountIcon ? (
                          <AccountIcon className={`${ITEM_ICON_SIZE_SM} mr-1.5 shrink-0`} style={{ color: ah.accountColor }} />
                        ) : (
                          <span className={`w-3 h-3 rounded-full mr-1.5 shrink-0`} style={{ backgroundColor: ah.accountColor }}></span>
                        )}
                        <span className="text-text_main font-medium">{ah.accountName}</span>
                      </div>
                      <span className="text-text_muted font-medium">{parseFloat(ah.amount.toFixed(MAX_DECIMAL_PLACES))}</span>
                    </div>
                    <div className="h-2.5 sm:h-3 bg-primary rounded-full overflow-hidden shadow-inner-strong">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${barWidthPercent}%`,
                          backgroundColor: ah.accountColor,
                          transition: 'width 0.3s ease-in-out',
                        }}
                        role="progressbar"
                        aria-valuenow={ah.amount}
                        aria-valuemin={0}
                        aria-valuemax={maxAmount}
                        aria-label={`${ah.accountName} balance for ${summary.itemSymbol}`}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-text_muted">No distribution data available.</p>
          )}
        </div>
      )}
    </div>
  );
};
