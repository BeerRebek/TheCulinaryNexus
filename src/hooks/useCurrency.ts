import { useSettingsStore } from '../store/useSettingsStore';

export function useCurrency() {
  const { settings } = useSettingsStore();

  const formatMoney = (amount: number) => {
    let formattedNumber = amount.toFixed(settings.decimalPlaces);
    
    // Apply thousands separator based on simplistic logic for standard EU vs US.
    // (A full robust app uses Intl.NumberFormat, but for manual override specs):
    if (settings.thousandSeparator === '.') {
      // European format e.g. 1.234,56
      formattedNumber = formattedNumber.replace('.', ',');
      formattedNumber = formattedNumber.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    } else {
      // US / Standard format e.g. 1,234.56
      // For India style (1,23,456.00) we can lean on Intl.NumberFormat if requested, 
      // but standard regex covers classical thousand groups.
      formattedNumber = formattedNumber.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }

    if (settings.currencyPosition === 'before') {
      return `${settings.currencySymbol}${formattedNumber}`;
    } else {
      return `${formattedNumber} ${settings.currencySymbol}`;
    }
  };

  return { formatMoney, symbol: settings.currencySymbol };
}
