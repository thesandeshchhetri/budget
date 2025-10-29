import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { TrendingUp, TrendingDown, DollarSign, Target, Calendar } from 'lucide-react';
import { getLocalData } from '../mock';

const Dashboard = () => {
  const [transactions, setTransactions] = useState([]);
  const [goals, setGoals] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const txns = getLocalData('budgetTransactions', []);
    const gls = getLocalData('budgetGoals', []);
    setTransactions(txns);
    setGoals(gls);
  };

  const filterTransactionsByMonth = (txns) => {
    return txns.filter(txn => {
      const txnDate = new Date(txn.date);
      return txnDate.getMonth() === selectedMonth && txnDate.getFullYear() === selectedYear;
    });
  };

  const monthlyTransactions = filterTransactionsByMonth(transactions);
  
  const totalIncome = monthlyTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const totalExpense = monthlyTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const balance = totalIncome - totalExpense;
  
  const totalGoalsTarget = goals.reduce((sum, g) => sum + g.targetAmount, 0);
  const totalGoalsCurrent = goals.reduce((sum, g) => sum + g.currentAmount, 0);
  const goalsProgress = totalGoalsTarget > 0 ? (totalGoalsCurrent / totalGoalsTarget) * 100 : 0;

  const recentTransactions = monthlyTransactions.slice(-5).reverse();

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-blue-50 to-purple-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Budget Dashboard</h1>
          <p className="text-gray-600">Track your finances and achieve your goals</p>
        </div>

        <div className="flex items-center gap-3 mb-6 bg-white p-4 rounded-lg shadow-sm">
          <Calendar className="w-5 h-5 text-gray-500" />
          <select 
            value={selectedMonth} 
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
          >
            {monthNames.map((month, idx) => (
              <option key={idx} value={idx}>{month}</option>
            ))}
          </select>
          <select 
            value={selectedYear} 
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
          >
            {[2023, 2024, 2025, 2026].map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-green-100 to-green-200 border-none shadow-lg hover:shadow-xl transition-all">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-green-800">Total Income</CardTitle>
              <TrendingUp className="w-5 h-5 text-green-700" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-900">${totalIncome.toFixed(2)}</div>
              <p className="text-xs text-green-700 mt-1">{monthNames[selectedMonth]} {selectedYear}</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-red-100 to-red-200 border-none shadow-lg hover:shadow-xl transition-all">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-red-800">Total Expenses</CardTitle>
              <TrendingDown className="w-5 h-5 text-red-700" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-900">${totalExpense.toFixed(2)}</div>
              <p className="text-xs text-red-700 mt-1">{monthNames[selectedMonth]} {selectedYear}</p>
            </CardContent>
          </Card>

          <Card className={`bg-gradient-to-br ${balance >= 0 ? 'from-blue-100 to-blue-200' : 'from-orange-100 to-orange-200'} border-none shadow-lg hover:shadow-xl transition-all`}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className={`text-sm font-medium ${balance >= 0 ? 'text-blue-800' : 'text-orange-800'}`}>Balance</CardTitle>
              <DollarSign className={`w-5 h-5 ${balance >= 0 ? 'text-blue-700' : 'text-orange-700'}`} />
            </CardHeader>
            <CardContent>
              <div className={`text-3xl font-bold ${balance >= 0 ? 'text-blue-900' : 'text-orange-900'}`}>${balance.toFixed(2)}</div>
              <p className={`text-xs ${balance >= 0 ? 'text-blue-700' : 'text-orange-700'} mt-1`}>
                {balance >= 0 ? 'Surplus' : 'Deficit'}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-100 to-purple-200 border-none shadow-lg hover:shadow-xl transition-all">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-purple-800">Goals Progress</CardTitle>
              <Target className="w-5 h-5 text-purple-700" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-900">{goalsProgress.toFixed(0)}%</div>
              <p className="text-xs text-purple-700 mt-1">${totalGoalsCurrent} of ${totalGoalsTarget}</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl font-semibold text-gray-800">Recent Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentTransactions.length > 0 ? (
                  recentTransactions.map(txn => (
                    <div key={txn.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <div className="flex-1">
                        <p className="font-medium text-gray-800">{txn.description}</p>
                        <p className="text-sm text-gray-500">{txn.category} • {new Date(txn.date).toLocaleDateString()}</p>
                      </div>
                      <div className={`text-lg font-semibold ${txn.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                        {txn.type === 'income' ? '+' : '-'}${txn.amount.toFixed(2)}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-8">No transactions this month</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl font-semibold text-gray-800">Savings Goals</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {goals.length > 0 ? (
                  goals.map(goal => {
                    const progress = (goal.currentAmount / goal.targetAmount) * 100;
                    return (
                      <div key={goal.id} className="p-4 rounded-lg" style={{ backgroundColor: goal.color + '30' }}>
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-medium text-gray-800">{goal.name}</span>
                          <span className="text-sm font-semibold text-gray-700">{progress.toFixed(0)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5 mb-2">
                          <div 
                            className="h-2.5 rounded-full transition-all duration-500" 
                            style={{ width: `${Math.min(progress, 100)}%`, backgroundColor: goal.color }}
                          ></div>
                        </div>
                        <div className="flex justify-between text-sm text-gray-600">
                          <span>${goal.currentAmount} / ${goal.targetAmount}</span>
                          <span>Due: {new Date(goal.deadline).toLocaleDateString()}</span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-gray-500 text-center py-8">No savings goals set</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;