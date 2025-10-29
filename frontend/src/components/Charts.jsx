import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { BarChart3, PieChart, TrendingUp } from 'lucide-react';
import { getLocalData } from '../mock';

const Charts = () => {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const txns = getLocalData('budgetTransactions', []);
    const cats = getLocalData('budgetCategories', []);
    setTransactions(txns);
    setCategories(cats);
  };

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  // Filter transactions by selected month
  const filterTransactionsByMonth = (txns) => {
    return txns.filter(txn => {
      const txnDate = new Date(txn.date);
      return txnDate.getMonth() === selectedMonth && txnDate.getFullYear() === selectedYear;
    });
  };

  const monthlyTransactions = filterTransactionsByMonth(transactions);

  // Category-wise expense breakdown
  const categoryBreakdown = categories
    .filter(c => c.type === 'expense')
    .map(cat => ({
      name: cat.name,
      amount: monthlyTransactions
        .filter(t => t.category === cat.name && t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0),
      color: cat.color
    }))
    .filter(c => c.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const totalExpense = categoryBreakdown.reduce((sum, c) => sum + c.amount, 0);

  // Income vs Expense by month for trend
  const getLast6MonthsData = () => {
    const data = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date(selectedYear, selectedMonth - i, 1);
      const month = date.getMonth();
      const year = date.getFullYear();
      
      const monthTxns = transactions.filter(t => {
        const txnDate = new Date(t.date);
        return txnDate.getMonth() === month && txnDate.getFullYear() === year;
      });
      
      const income = monthTxns.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
      const expense = monthTxns.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
      
      data.push({
        month: monthNames[month].substring(0, 3),
        income,
        expense
      });
    }
    return data;
  };

  const trendData = getLast6MonthsData();
  const maxAmount = Math.max(...trendData.flatMap(d => [d.income, d.expense]));

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Financial Insights</h1>
          <p className="text-gray-600">Visualize your spending patterns and trends</p>
        </div>

        <div className="flex items-center gap-3 mb-6 bg-white p-4 rounded-lg shadow-sm">
          <select 
            value={selectedMonth} 
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300"
          >
            {monthNames.map((month, idx) => (
              <option key={idx} value={idx}>{month}</option>
            ))}
          </select>
          <select 
            value={selectedYear} 
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-300"
          >
            {[2023, 2024, 2025, 2026].map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Pie Chart - Category Breakdown */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="w-5 h-5" />
                Expense by Category
              </CardTitle>
            </CardHeader>
            <CardContent>
              {categoryBreakdown.length > 0 ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-center">
                    <div className="relative w-64 h-64">
                      <svg viewBox="0 0 100 100" className="transform -rotate-90">
                        {(() => {
                          let currentAngle = 0;
                          return categoryBreakdown.map((cat, idx) => {
                            const percentage = (cat.amount / totalExpense) * 100;
                            const angle = (percentage / 100) * 360;
                            const largeArcFlag = angle > 180 ? 1 : 0;
                            
                            const startX = 50 + 45 * Math.cos((currentAngle * Math.PI) / 180);
                            const startY = 50 + 45 * Math.sin((currentAngle * Math.PI) / 180);
                            const endX = 50 + 45 * Math.cos(((currentAngle + angle) * Math.PI) / 180);
                            const endY = 50 + 45 * Math.sin(((currentAngle + angle) * Math.PI) / 180);
                            
                            const path = `M 50 50 L ${startX} ${startY} A 45 45 0 ${largeArcFlag} 1 ${endX} ${endY} Z`;
                            
                            currentAngle += angle;
                            
                            return (
                              <path
                                key={idx}
                                d={path}
                                fill={cat.color}
                                className="hover:opacity-80 transition-opacity cursor-pointer"
                              />
                            );
                          });
                        })()}
                      </svg>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {categoryBreakdown.map((cat, idx) => {
                      const percentage = ((cat.amount / totalExpense) * 100).toFixed(1);
                      return (
                        <div key={idx} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="w-4 h-4 rounded" style={{ backgroundColor: cat.color }}></div>
                            <span className="text-sm font-medium text-gray-700">{cat.name}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-semibold text-gray-800">${cat.amount.toFixed(2)}</span>
                            <span className="text-xs text-gray-500 ml-2">({percentage}%)</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <PieChart className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                  <p>No expense data for this month</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Bar Chart - Income vs Expense Comparison */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Monthly Comparison
              </CardTitle>
            </CardHeader>
            <CardContent>
              {monthlyTransactions.length > 0 ? (
                <div className="space-y-4">
                  <div className="h-64 flex items-end justify-around gap-4 px-4">
                    <div className="flex-1 flex flex-col items-center gap-2">
                      <div className="w-full bg-gray-100 rounded-t-lg overflow-hidden relative" style={{ height: '200px' }}>
                        <div 
                          className="absolute bottom-0 w-full bg-gradient-to-t from-green-400 to-green-500 rounded-t-lg transition-all duration-500 hover:from-green-500 hover:to-green-600"
                          style={{ 
                            height: `${(trendData[trendData.length - 1].income / maxAmount) * 100}%`,
                            minHeight: trendData[trendData.length - 1].income > 0 ? '10px' : '0'
                          }}
                        >
                          <div className="absolute top-2 left-0 right-0 text-center text-xs font-semibold text-white">
                            ${trendData[trendData.length - 1].income.toFixed(0)}
                          </div>
                        </div>
                      </div>
                      <span className="text-sm font-medium text-gray-700">Income</span>
                    </div>
                    <div className="flex-1 flex flex-col items-center gap-2">
                      <div className="w-full bg-gray-100 rounded-t-lg overflow-hidden relative" style={{ height: '200px' }}>
                        <div 
                          className="absolute bottom-0 w-full bg-gradient-to-t from-red-400 to-red-500 rounded-t-lg transition-all duration-500 hover:from-red-500 hover:to-red-600"
                          style={{ 
                            height: `${(trendData[trendData.length - 1].expense / maxAmount) * 100}%`,
                            minHeight: trendData[trendData.length - 1].expense > 0 ? '10px' : '0'
                          }}
                        >
                          <div className="absolute top-2 left-0 right-0 text-center text-xs font-semibold text-white">
                            ${trendData[trendData.length - 1].expense.toFixed(0)}
                          </div>
                        </div>
                      </div>
                      <span className="text-sm font-medium text-gray-700">Expense</span>
                    </div>
                  </div>
                  <div className="pt-4 border-t">
                    <div className="flex justify-between text-sm">
                      <div>
                        <span className="text-gray-600">Total Income: </span>
                        <span className="font-semibold text-green-600">${trendData[trendData.length - 1].income.toFixed(2)}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Total Expense: </span>
                        <span className="font-semibold text-red-600">${trendData[trendData.length - 1].expense.toFixed(2)}</span>
                      </div>
                    </div>
                    <div className="mt-2 text-center">
                      <span className="text-gray-600">Net: </span>
                      <span className={`font-bold text-lg ${trendData[trendData.length - 1].income - trendData[trendData.length - 1].expense >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        ${(trendData[trendData.length - 1].income - trendData[trendData.length - 1].expense).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <BarChart3 className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                  <p>No data for this month</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Line Chart - 6 Month Trend */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              6-Month Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <div className="h-full flex items-end justify-between gap-2 px-4 border-b-2 border-l-2 border-gray-300 pb-2 pl-2">
                {trendData.map((data, idx) => {
                  const maxBar = Math.max(data.income, data.expense);
                  const incomeHeight = maxAmount > 0 ? (data.income / maxAmount) * 100 : 0;
                  const expenseHeight = maxAmount > 0 ? (data.expense / maxAmount) * 100 : 0;
                  
                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                      <div className="w-full flex justify-center gap-1" style={{ height: '250px', position: 'relative' }}>
                        <div className="flex flex-col justify-end" style={{ width: '40%' }}>
                          <div 
                            className="bg-gradient-to-t from-green-400 to-green-500 rounded-t transition-all duration-500 hover:from-green-500 hover:to-green-600 relative group"
                            style={{ height: `${incomeHeight}%`, minHeight: data.income > 0 ? '4px' : '0' }}
                          >
                            <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs font-semibold text-green-700 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                              ${data.income.toFixed(0)}
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col justify-end" style={{ width: '40%' }}>
                          <div 
                            className="bg-gradient-to-t from-red-400 to-red-500 rounded-t transition-all duration-500 hover:from-red-500 hover:to-red-600 relative group"
                            style={{ height: `${expenseHeight}%`, minHeight: data.expense > 0 ? '4px' : '0' }}
                          >
                            <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs font-semibold text-red-700 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                              ${data.expense.toFixed(0)}
                            </div>
                          </div>
                        </div>
                      </div>
                      <span className="text-sm font-medium text-gray-700">{data.month}</span>
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-center gap-6 mt-6">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-gradient-to-br from-green-400 to-green-500 rounded"></div>
                  <span className="text-sm text-gray-700">Income</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-gradient-to-br from-red-400 to-red-500 rounded"></div>
                  <span className="text-sm text-gray-700">Expense</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Charts;