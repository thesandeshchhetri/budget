import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Plus, Trash2, Edit2, X, TrendingUp } from 'lucide-react';
import { getLocalData, setLocalData } from '../mock';
import { toast } from '../hooks/use-toast';

const Goals = () => {
  const [goals, setGoals] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    targetAmount: '',
    currentAmount: '',
    deadline: '',
    color: '#FFB3BA'
  });

  const availableColors = [
    '#FFB3BA', '#BAFFC9', '#BAE1FF', '#FFFFBA', '#FFD9BA',
    '#E0BBE4', '#FFDFD3', '#C7CEEA', '#B5EAD7', '#E2F0CB'
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const gls = getLocalData('budgetGoals', []);
    setGoals(gls);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.targetAmount || !formData.deadline) {
      toast({ title: 'Error', description: 'Please fill all required fields', variant: 'destructive' });
      return;
    }

    const gls = getLocalData('budgetGoals', []);
    
    if (editingId) {
      const updated = gls.map(g => 
        g.id === editingId ? { 
          ...formData, 
          id: editingId,
          targetAmount: parseFloat(formData.targetAmount),
          currentAmount: parseFloat(formData.currentAmount) || 0
        } : g
      );
      setGoals(updated);
      setLocalData('budgetGoals', updated);
      toast({ title: 'Success', description: 'Goal updated successfully' });
    } else {
      const newGoal = {
        ...formData,
        id: Date.now().toString(),
        targetAmount: parseFloat(formData.targetAmount),
        currentAmount: parseFloat(formData.currentAmount) || 0
      };
      const updated = [...gls, newGoal];
      setGoals(updated);
      setLocalData('budgetGoals', updated);
      toast({ title: 'Success', description: 'Goal added successfully' });
    }
    
    resetForm();
  };

  const handleDelete = (id) => {
    const updated = goals.filter(g => g.id !== id);
    setGoals(updated);
    setLocalData('budgetGoals', updated);
    toast({ title: 'Success', description: 'Goal deleted successfully' });
  };

  const handleEdit = (goal) => {
    setFormData({
      name: goal.name,
      targetAmount: goal.targetAmount.toString(),
      currentAmount: goal.currentAmount.toString(),
      deadline: goal.deadline,
      color: goal.color
    });
    setEditingId(goal.id);
    setShowForm(true);
  };

  const handleUpdateProgress = (id, amount) => {
    const updated = goals.map(g => 
      g.id === id ? { ...g, currentAmount: Math.max(0, g.currentAmount + amount) } : g
    );
    setGoals(updated);
    setLocalData('budgetGoals', updated);
    toast({ title: 'Success', description: 'Progress updated successfully' });
  };

  const resetForm = () => {
    setFormData({
      name: '',
      targetAmount: '',
      currentAmount: '',
      deadline: '',
      color: '#FFB3BA'
    });
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Savings Goals</h1>
            <p className="text-gray-600">Set and track your financial targets</p>
          </div>
          <Button 
            onClick={() => setShowForm(!showForm)} 
            className="bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white shadow-lg"
          >
            {showForm ? <X className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
            {showForm ? 'Cancel' : 'Add Goal'}
          </Button>
        </div>

        {showForm && (
          <Card className="mb-8 shadow-lg">
            <CardHeader>
              <CardTitle>{editingId ? 'Edit Goal' : 'Add New Goal'}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Goal Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g., Emergency Fund"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="targetAmount">Target Amount ($)</Label>
                    <Input
                      id="targetAmount"
                      type="number"
                      step="0.01"
                      value={formData.targetAmount}
                      onChange={(e) => setFormData({ ...formData, targetAmount: e.target.value })}
                      placeholder="0.00"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="currentAmount">Current Amount ($)</Label>
                    <Input
                      id="currentAmount"
                      type="number"
                      step="0.01"
                      value={formData.currentAmount}
                      onChange={(e) => setFormData({ ...formData, currentAmount: e.target.value })}
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <Label htmlFor="deadline">Deadline</Label>
                    <Input
                      id="deadline"
                      type="date"
                      value={formData.deadline}
                      onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                      required
                    />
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
                <Button type="submit" className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600">
                  {editingId ? 'Update Goal' : 'Add Goal'}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {goals.length > 0 ? (
            goals.map(goal => {
              const progress = (goal.currentAmount / goal.targetAmount) * 100;
              const remaining = goal.targetAmount - goal.currentAmount;
              const daysLeft = Math.ceil((new Date(goal.deadline) - new Date()) / (1000 * 60 * 60 * 24));
              
              return (
                <Card key={goal.id} className="shadow-lg hover:shadow-xl transition-all">
                  <CardHeader style={{ backgroundColor: goal.color + '20' }}>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-xl font-bold text-gray-800">{goal.name}</CardTitle>
                        <p className="text-sm text-gray-600 mt-1">
                          {daysLeft > 0 ? `${daysLeft} days left` : 'Deadline passed'}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(goal)}
                          className="hover:bg-white/50 h-8 w-8 p-0"
                        >
                          <Edit2 className="w-4 h-4 text-gray-700" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(goal.id)}
                          className="hover:bg-white/50 h-8 w-8 p-0"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="mb-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-2xl font-bold text-gray-800">${goal.currentAmount.toFixed(2)}</span>
                        <span className="text-lg text-gray-600">/ ${goal.targetAmount.toFixed(2)}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-4 mb-2">
                        <div 
                          className="h-4 rounded-full transition-all duration-500 flex items-center justify-end pr-2"
                          style={{ 
                            width: `${Math.min(progress, 100)}%`, 
                            backgroundColor: goal.color 
                          }}
                        >
                          {progress > 10 && (
                            <span className="text-xs font-semibold text-gray-800">{progress.toFixed(0)}%</span>
                          )}
                        </div>
                      </div>
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>Progress: {progress.toFixed(1)}%</span>
                        <span>Remaining: ${remaining.toFixed(2)}</span>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button
                        onClick={() => {
                          const amount = parseFloat(prompt('Enter amount to add:'));
                          if (amount && amount > 0) {
                            handleUpdateProgress(goal.id, amount);
                          }
                        }}
                        className="flex-1 bg-green-500 hover:bg-green-600 text-white"
                        size="sm"
                      >
                        <TrendingUp className="w-4 h-4 mr-1" />
                        Add Progress
                      </Button>
                    </div>
                    
                    <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Target Date</p>
                      <p className="text-sm font-semibold text-gray-800">
                        {new Date(goal.deadline).toLocaleDateString('en-US', { 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <div className="col-span-2 text-center py-12">
              <Target className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No savings goals yet</p>
              <p className="text-gray-400 text-sm mt-2">Start by creating your first financial goal</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Goals;