import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Plus, Trash2, Edit2, X, AlertCircle } from 'lucide-react';
import { getLocalData, setLocalData } from '../mock';
import { toast } from '../hooks/use-toast';
import * as LucideIcons from 'lucide-react';

const availableColors = [
  '#FFB3BA', '#BAFFC9', '#BAE1FF', '#FFFFBA', '#FFD9BA',
  '#E0BBE4', '#FFDFD3', '#C7CEEA', '#B5EAD7', '#E2F0CB'
];

const availableIcons = [
  'UtensilsCrossed', 'Car', 'Gamepad2', 'FileText', 'ShoppingBag',
  'Heart', 'GraduationCap', 'Briefcase', 'Laptop', 'MoreHorizontal',
  'Home', 'Plane', 'Coffee', 'Gift', 'Music'
];

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    type: 'expense',
    color: availableColors[0],
    icon: 'MoreHorizontal',
    budgetLimit: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const cats = getLocalData('budgetCategories', []);
    const txns = getLocalData('budgetTransactions', []);
    setCategories(cats);
    setTransactions(txns);
  };

  const getCategorySpending = (categoryName) => {
    return transactions
      .filter(t => t.category === categoryName && t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.name) {
      toast({ title: 'Error', description: 'Please enter a category name', variant: 'destructive' });
      return;
    }

    const cats = getLocalData('budgetCategories', []);
    
    if (editingId) {
      const updated = cats.map(c => 
        c.id === editingId ? { 
          ...formData, 
          id: editingId, 
          budgetLimit: parseFloat(formData.budgetLimit) || 0 
        } : c
      );
      setCategories(updated);
      setLocalData('budgetCategories', updated);
      toast({ title: 'Success', description: 'Category updated successfully' });
    } else {
      const newCategory = {
        ...formData,
        id: Date.now().toString(),
        budgetLimit: parseFloat(formData.budgetLimit) || 0
      };
      const updated = [...cats, newCategory];
      setCategories(updated);
      setLocalData('budgetCategories', updated);
      toast({ title: 'Success', description: 'Category added successfully' });
    }
    
    resetForm();
  };

  const handleDelete = (id) => {
    const category = categories.find(c => c.id === id);
    const hasTransactions = transactions.some(t => t.category === category.name);
    
    if (hasTransactions) {
      toast({ 
        title: 'Cannot Delete', 
        description: 'This category has transactions. Delete those first.', 
        variant: 'destructive' 
      });
      return;
    }
    
    const updated = categories.filter(c => c.id !== id);
    setCategories(updated);
    setLocalData('budgetCategories', updated);
    toast({ title: 'Success', description: 'Category deleted successfully' });
  };

  const handleEdit = (category) => {
    setFormData({
      name: category.name,
      type: category.type,
      color: category.color,
      icon: category.icon,
      budgetLimit: category.budgetLimit?.toString() || ''
    });
    setEditingId(category.id);
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'expense',
      color: availableColors[0],
      icon: 'MoreHorizontal',
      budgetLimit: ''
    });
    setEditingId(null);
    setShowForm(false);
  };

  const expenseCategories = categories.filter(c => c.type === 'expense');
  const incomeCategories = categories.filter(c => c.type === 'income');

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Categories</h1>
            <p className="text-gray-600">Organize your finances with custom categories</p>
          </div>
          <Button 
            onClick={() => setShowForm(!showForm)} 
            className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white shadow-lg"
          >
            {showForm ? <X className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
            {showForm ? 'Cancel' : 'Add Category'}
          </Button>
        </div>

        {showForm && (
          <Card className="mb-8 shadow-lg">
            <CardHeader>
              <CardTitle>{editingId ? 'Edit Category' : 'Add New Category'}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Category Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g., Groceries"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="type">Type</Label>
                    <select
                      id="type"
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="expense">Expense</option>
                      <option value="income">Income</option>
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="budgetLimit">Budget Limit ($)</Label>
                    <Input
                      id="budgetLimit"
                      type="number"
                      step="0.01"
                      value={formData.budgetLimit}
                      onChange={(e) => setFormData({ ...formData, budgetLimit: e.target.value })}
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <Label htmlFor="icon">Icon</Label>
                    <select
                      id="icon"
                      value={formData.icon}
                      onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                      className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      {availableIcons.map(icon => (
                        <option key={icon} value={icon}>{icon}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <Label>Color</Label>
                  <div className="flex gap-2 mt-2 flex-wrap">
                    {availableColors.map(color => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setFormData({ ...formData, color })}
                        className={`w-10 h-10 rounded-lg transition-transform hover:scale-110 ${
                          formData.color === color ? 'ring-2 ring-gray-800 ring-offset-2' : ''
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
                <Button type="submit" className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                  {editingId ? 'Update Category' : 'Add Category'}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="space-y-8">
          <div>
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Expense Categories</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {expenseCategories.map(category => {
                const IconComponent = LucideIcons[category.icon] || LucideIcons.MoreHorizontal;
                const spending = getCategorySpending(category.name);
                const budgetLimit = category.budgetLimit || 0;
                const percentage = budgetLimit > 0 ? (spending / budgetLimit) * 100 : 0;
                const isOverBudget = spending > budgetLimit && budgetLimit > 0;
                
                return (
                  <Card key={category.id} className="shadow-lg hover:shadow-xl transition-all group">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-12 h-12 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: category.color }}
                          >
                            <IconComponent className="w-6 h-6 text-gray-700" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-800">{category.name}</h3>
                            <p className="text-sm text-gray-500">Expense</p>
                          </div>
                        </div>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(category)}
                            className="hover:bg-blue-100 h-8 w-8 p-0"
                          >
                            <Edit2 className="w-4 h-4 text-blue-600" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(category.id)}
                            className="hover:bg-red-100 h-8 w-8 p-0"
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </div>
                      </div>
                      
                      {budgetLimit > 0 && (
                        <div>
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-sm text-gray-600">Budget Usage</span>
                            {isOverBudget && <AlertCircle className="w-4 h-4 text-red-500" />}
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2.5 mb-2">
                            <div 
                              className={`h-2.5 rounded-full transition-all duration-500 ${
                                isOverBudget ? 'bg-red-500' : 'bg-green-500'
                              }`}
                              style={{ width: `${Math.min(percentage, 100)}%` }}
                            ></div>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className={isOverBudget ? 'text-red-600 font-semibold' : 'text-gray-700'}>
                              ${spending.toFixed(2)} / ${budgetLimit.toFixed(2)}
                            </span>
                            <span className={isOverBudget ? 'text-red-600 font-semibold' : 'text-gray-600'}>
                              {percentage.toFixed(0)}%
                            </span>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Income Categories</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {incomeCategories.map(category => {
                const IconComponent = LucideIcons[category.icon] || LucideIcons.MoreHorizontal;
                
                return (
                  <Card key={category.id} className="shadow-lg hover:shadow-xl transition-all group">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-12 h-12 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: category.color }}
                          >
                            <IconComponent className="w-6 h-6 text-gray-700" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-800">{category.name}</h3>
                            <p className="text-sm text-gray-500">Income</p>
                          </div>
                        </div>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(category)}
                            className="hover:bg-blue-100 h-8 w-8 p-0"
                          >
                            <Edit2 className="w-4 h-4 text-blue-600" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(category.id)}
                            className="hover:bg-red-100 h-8 w-8 p-0"
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Categories;