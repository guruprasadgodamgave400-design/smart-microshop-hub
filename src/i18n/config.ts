import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      dashboard: 'Dashboard',
      inventory: 'Inventory',
      customers: 'Customers',
      vendors: 'Vendors',
      billing: 'Billing',
      orders: 'Orders',
      cashbook: 'Cash Book',
      settings: 'Settings',
      notifications: 'Notifications',
      sync: 'Sync',
      logout: 'Logout',
      todaysSales: "Today's Sales",
      cashSales: 'Cash Sales',
      creditSales: 'Credit Sales',
      pendingCredit: 'Pending Credit',
      profit: 'Profit',
      expenses: 'Expenses',
      lowStock: 'Low Stock',
      expiringSoon: 'Expiring Soon',
      quickActions: 'Quick Actions',
      newSale: 'New Sale',
      addProduct: 'Add Product',
      recordCredit: 'Record Credit',
      addExpense: 'Add Expense',
      recentActivity: 'Recent Activity',
      healthScore: 'Health Score',
      onlineStatus: 'Online',
      offlineStatus: 'Offline',
      syncCompleted: 'Sync Completed',
      welcome: 'Welcome to Smart Microshop Hub',
      loading: 'Loading...',
      save: 'Save',
      cancel: 'Cancel',
      add: 'Add',
      delete: 'Delete',
      edit: 'Edit',
      total: 'Total',
      date: 'Date',
      search: 'Search',
      submit: 'Submit'
    }
  },
  hi: {
    translation: {
      dashboard: 'डैशबोर्ड',
      inventory: 'स्टॉक सूची',
      customers: 'ग्राहक',
      vendors: 'विक्रेता',
      billing: 'बिलिंग',
      orders: 'ऑर्डर',
      cashbook: 'रोकड़ बही',
      settings: 'सेटिंग्स',
      notifications: 'सूचनाएं',
      sync: 'सिंक करें',
      logout: 'लॉगआउट',
      todaysSales: 'आज की बिक्री',
      cashSales: 'नकद बिक्री',
      creditSales: 'उधार बिक्री',
      pendingCredit: 'बाकी उधार',
      profit: 'मुनाफा',
      expenses: 'खर्चे',
      lowStock: 'कम स्टॉक',
      expiringSoon: 'जल्द समाप्त होने वाले',
      quickActions: 'त्वरित कार्रवाई',
      newSale: 'नया बिल',
      addProduct: 'नया सामान जोड़ें',
      recordCredit: 'उधार दर्ज करें',
      addExpense: 'खर्चा जोड़ें',
      recentActivity: 'हाल की गतिविधि',
      healthScore: 'बिजनेस हेल्थ',
      onlineStatus: 'ऑनलाइन',
      offlineStatus: 'ऑफलाइन',
      syncCompleted: 'सिंक पूरा हुआ',
      welcome: 'स्मार्ट माइक्रोशॉप हब में आपका स्वागत है',
      loading: 'लोड हो रहा है...',
      save: 'सुरक्षित करें',
      cancel: 'रद्द करें',
      add: 'जोड़ें',
      delete: 'हटाएं',
      edit: 'बदलें',
      total: 'कुल',
      date: 'दिनांक',
      search: 'खोजें',
      submit: 'भेजें'
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
