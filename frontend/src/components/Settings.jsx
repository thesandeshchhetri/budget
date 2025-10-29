import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Download, Upload, Trash2, AlertTriangle } from 'lucide-react';
import { getLocalData, setLocalData } from '../mock';
import { toast } from '../hooks/use-toast';

const Settings = () => {
  const [importFile, setImportFile] = useState(null);

  const handleExport = () => {
    const data = {
      transactions: getLocalData('budgetTransactions', []),
      categories: getLocalData('budgetCategories', []),
      goals: getLocalData('budgetGoals', []),
      exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `budget-planner-export-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({ title: 'Success', description: 'Data exported successfully' });
  };

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        
        if (data.transactions && data.categories && data.goals) {
          setLocalData('budgetTransactions', data.transactions);
          setLocalData('budgetCategories', data.categories);
          setLocalData('budgetGoals', data.goals);
          
          toast({ 
            title: 'Success', 
            description: 'Data imported successfully. Refresh the page to see changes.' 
          });
          
          setTimeout(() => window.location.reload(), 1500);
        } else {
          toast({ 
            title: 'Error', 
            description: 'Invalid file format', 
            variant: 'destructive' 
          });
        }
      } catch (error) {
        toast({ 
          title: 'Error', 
          description: 'Failed to parse file', 
          variant: 'destructive' 
        });
      }
    };
    reader.readAsText(file);
  };

  const handleClearAll = () => {
    const confirmed = window.confirm(
      'Are you sure you want to clear all data? This action cannot be undone.'
    );
    
    if (confirmed) {
      localStorage.removeItem('budgetTransactions');
      localStorage.removeItem('budgetCategories');
      localStorage.removeItem('budgetGoals');
      
      toast({ 
        title: 'Success', 
        description: 'All data cleared. Refreshing...' 
      });
      
      setTimeout(() => window.location.reload(), 1000);
    }
  };

  const stats = {
    transactions: getLocalData('budgetTransactions', []).length,
    categories: getLocalData('budgetCategories', []).length,
    goals: getLocalData('budgetGoals', []).length
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-slate-50 to-zinc-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Settings</h1>
          <p className="text-gray-600">Manage your data and preferences</p>
        </div>

        <div className="grid gap-6">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Data Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <p className="text-3xl font-bold text-blue-600">{stats.transactions}</p>
                  <p className="text-sm text-gray-600 mt-1">Transactions</p>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <p className="text-3xl font-bold text-purple-600">{stats.categories}</p>
                  <p className="text-sm text-gray-600 mt-1">Categories</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <p className="text-3xl font-bold text-green-600">{stats.goals}</p>
                  <p className="text-sm text-gray-600 mt-1">Savings Goals</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="w-5 h-5" />
                Export Data
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Download all your budget data as a JSON file. You can use this to backup your data or transfer it to another device.
              </p>
              <Button 
                onClick={handleExport}
                className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white"
              >
                <Download className="w-4 h-4 mr-2" />
                Export All Data
              </Button>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Import Data
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Import data from a previously exported JSON file. This will replace your current data.
              </p>
              <div className="space-y-3">
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImport}
                  className="hidden"
                  id="import-file"
                />
                <label htmlFor="import-file">
                  <Button 
                    type="button"
                    onClick={() => document.getElementById('import-file').click()}
                    className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Choose File to Import
                  </Button>
                </label>
                <p className="text-xs text-gray-500 text-center">
                  Only JSON files exported from this app are supported
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-2 border-red-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-600">
                <AlertTriangle className="w-5 h-5" />
                Danger Zone
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Permanently delete all your data including transactions, categories, and savings goals. This action cannot be undone.
              </p>
              <Button 
                onClick={handleClearAll}
                variant="destructive"
                className="w-full bg-red-600 hover:bg-red-700 text-white"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Clear All Data
              </Button>
            </CardContent>
          </Card>

          <Card className="shadow-lg bg-gradient-to-br from-indigo-50 to-purple-50">
            <CardHeader>
              <CardTitle>About Budget Planner</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 mb-3">
                A comprehensive budget management application to help you track income, expenses, set savings goals, and visualize your financial health.
              </p>
              <div className="space-y-2 text-sm text-gray-600">
                <p><strong>Features:</strong></p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>Track income and expenses with detailed categorization</li>
                  <li>Set and monitor budget limits for each category</li>
                  <li>Create and track savings goals with deadlines</li>
                  <li>Visualize spending patterns with multiple chart types</li>
                  <li>Export and import data for backup and portability</li>
                  <li>All data stored locally in your browser</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Settings;