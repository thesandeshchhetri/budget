// Mock data for Budget Planner App

export const defaultCategories = [
  { id: '1', name: 'Food & Dining', type: 'expense', color: '#FFB3BA', icon: 'UtensilsCrossed', budgetLimit: 500 },
  { id: '2', name: 'Transport', type: 'expense', color: '#BAFFC9', icon: 'Car', budgetLimit: 300 },
  { id: '3', name: 'Entertainment', type: 'expense', color: '#BAE1FF', icon: 'Gamepad2', budgetLimit: 200 },
  { id: '4', name: 'Bills & Utilities', type: 'expense', color: '#FFFFBA', icon: 'FileText', budgetLimit: 600 },
  { id: '5', name: 'Shopping', type: 'expense', color: '#FFD9BA', icon: 'ShoppingBag', budgetLimit: 400 },
  { id: '6', name: 'Health & Fitness', type: 'expense', color: '#E0BBE4', icon: 'Heart', budgetLimit: 250 },
  { id: '7', name: 'Education', type: 'expense', color: '#FFDFD3', icon: 'GraduationCap', budgetLimit: 300 },
  { id: '8', name: 'Salary', type: 'income', color: '#C7CEEA', icon: 'Briefcase', budgetLimit: 0 },
  { id: '9', name: 'Freelance', type: 'income', color: '#B5EAD7', icon: 'Laptop', budgetLimit: 0 },
  { id: '10', name: 'Other', type: 'expense', color: '#E2F0CB', icon: 'MoreHorizontal', budgetLimit: 200 },
];

export const mockTransactions = [
  { id: '1', type: 'income', amount: 5000, category: 'Salary', date: '2025-07-01', description: 'Monthly salary' },
  { id: '2', type: 'income', amount: 1200, category: 'Freelance', date: '2025-07-05', description: 'Web project payment' },
  { id: '3', type: 'expense', amount: 450, category: 'Food & Dining', date: '2025-07-03', description: 'Grocery shopping' },
  { id: '4', type: 'expense', amount: 200, category: 'Transport', date: '2025-07-04', description: 'Gas and maintenance' },
  { id: '5', type: 'expense', amount: 550, category: 'Bills & Utilities', date: '2025-07-05', description: 'Electricity, water, internet' },
  { id: '6', type: 'expense', amount: 150, category: 'Entertainment', date: '2025-07-08', description: 'Movie and dinner' },
  { id: '7', type: 'expense', amount: 320, category: 'Shopping', date: '2025-07-10', description: 'New clothes' },
  { id: '8', type: 'expense', amount: 180, category: 'Health & Fitness', date: '2025-07-12', description: 'Gym membership' },
  { id: '9', type: 'expense', amount: 95, category: 'Food & Dining', date: '2025-07-15', description: 'Restaurant' },
  { id: '10', type: 'expense', amount: 75, category: 'Transport', date: '2025-07-16', description: 'Taxi rides' },
  { id: '11', type: 'income', amount: 800, category: 'Freelance', date: '2025-07-18', description: 'Logo design project' },
  { id: '12', type: 'expense', amount: 220, category: 'Education', date: '2025-07-20', description: 'Online course' },
];

export const mockGoals = [
  { id: '1', name: 'Emergency Fund', targetAmount: 10000, currentAmount: 3500, deadline: '2025-12-31', color: '#FFB3BA' },
  { id: '2', name: 'Vacation', targetAmount: 3000, currentAmount: 1200, deadline: '2025-09-30', color: '#BAE1FF' },
  { id: '3', name: 'New Laptop', targetAmount: 2000, currentAmount: 800, deadline: '2025-08-31', color: '#BAFFC9' },
];

// Helper functions for localStorage
export const getLocalData = (key, defaultValue) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading ${key} from localStorage:`, error);
    return defaultValue;
  }
};

export const setLocalData = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error saving ${key} to localStorage:`, error);
  }
};

// Initialize data
export const initializeMockData = () => {
  if (!localStorage.getItem('budgetCategories')) {
    setLocalData('budgetCategories', defaultCategories);
  }
  if (!localStorage.getItem('budgetTransactions')) {
    setLocalData('budgetTransactions', mockTransactions);
  }
  if (!localStorage.getItem('budgetGoals')) {
    setLocalData('budgetGoals', mockGoals);
  }
};