import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Calendar, 
  DollarSign, 
  Tag, 
  FileText, 
  Trash2, 
  Edit2, 
  X, 
  ChevronRight,
  PieChart,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Expense, ExpenseCategory } from '../types';

export default function Expenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [isManagingCategories, setIsManagingCategories] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | 'all'>('all');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCategory, setEditingCategory] = useState<ExpenseCategory | null>(null);

  const [formData, setFormData] = useState({
    category_id: '',
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    payment_method: 'Cash',
    reference_number: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [expensesRes, categoriesRes] = await Promise.all([
        fetch('/api/expenses'),
        fetch('/api/expense-categories')
      ]);
      const expensesData = await expensesRes.json();
      const categoriesData = await categoriesRes.json();
      setExpenses(expensesData);
      setCategories(categoriesData);
    } catch (error) {
      console.error('Failed to fetch data');
    }
  };

  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingExpense ? `/api/expenses/${editingExpense.id}` : '/api/expenses';
    const method = editingExpense ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          amount: parseFloat(formData.amount),
          category_id: parseInt(formData.category_id)
        })
      });
      if (res.ok) {
        setIsAdding(false);
        setEditingExpense(null);
        setFormData({
          category_id: '',
          amount: '',
          description: '',
          date: new Date().toISOString().split('T')[0],
          payment_method: 'Cash',
          reference_number: ''
        });
        fetchData();
      }
    } catch (error) {
      console.error('Failed to save expense');
    }
  };

  const handleDeleteExpense = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this expense?')) return;
    try {
      const res = await fetch(`/api/expenses/${id}`, { method: 'DELETE' });
      if (res.ok) fetchData();
    } catch (error) {
      console.error('Failed to delete expense');
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingCategory ? `/api/expense-categories/${editingCategory.id}` : '/api/expense-categories';
    const method = editingCategory ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newCategoryName })
      });
      if (res.ok) {
        setNewCategoryName('');
        setEditingCategory(null);
        fetchData();
      }
    } catch (error) {
      console.error('Failed to save category');
    }
  };

  const handleDeleteCategory = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    try {
      const res = await fetch(`/api/expense-categories/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchData();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to delete category');
      }
    } catch (error) {
      console.error('Failed to delete category');
    }
  };

  const filteredExpenses = expenses.filter(e => 
    (selectedCategory === 'all' || e.category_id === selectedCategory) &&
    (e.description.toLowerCase().includes(search.toLowerCase()) || 
     e.category_name?.toLowerCase().includes(search.toLowerCase()))
  );

  const totalSpending = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

  const categoryBreakdown = categories.map(cat => {
    const total = expenses
      .filter(e => e.category_id === cat.id)
      .reduce((sum, e) => sum + e.amount, 0);
    return { ...cat, total };
  }).filter(c => c.total > 0).sort((a, b) => b.total - a.total);

  return (
    <div className="flex-1 flex flex-col p-4 md:p-8 overflow-hidden bg-surface">
      <header className="flex flex-col gap-6 mb-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Expense Tracker</h1>
            <p className="opacity-60">Manage and monitor your business spending</p>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <button 
              onClick={() => setIsManagingCategories(true)}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-on-surface/5 rounded-2xl font-bold hover:bg-on-surface/10 transition-all"
            >
              <Tag size={20} />
              Categories
            </button>
            <button 
              onClick={() => setIsAdding(true)}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-primary text-on-primary rounded-2xl font-bold shadow-lg shadow-primary/20 hover:brightness-110 transition-all"
            >
              <Plus size={20} />
              Add Expense
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-primary/10 p-6 rounded-[32px] border border-primary/20">
            <div className="flex items-center gap-3 mb-2 opacity-60">
              <DollarSign size={20} />
              <span className="font-bold uppercase tracking-wider text-xs">Total Spending</span>
            </div>
            <div className="text-3xl font-bold text-primary">
              {totalSpending.toFixed(2)} SAR
            </div>
          </div>
          <div className="bg-on-surface/5 p-6 rounded-[32px] border border-on-surface/10">
            <div className="flex items-center gap-3 mb-2 opacity-60">
              <FileText size={20} />
              <span className="font-bold uppercase tracking-wider text-xs">Total Transactions</span>
            </div>
            <div className="text-3xl font-bold">
              {filteredExpenses.length}
            </div>
          </div>
          <div className="bg-on-surface/5 p-6 rounded-[32px] border border-on-surface/10">
            <div className="flex items-center gap-3 mb-2 opacity-60">
              <PieChart size={20} />
              <span className="font-bold uppercase tracking-wider text-xs">Top Category</span>
            </div>
            <div className="text-3xl font-bold">
              {categoryBreakdown[0]?.name || 'N/A'}
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface/40" size={20} />
            <input 
              type="text"
              placeholder="Search expenses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-on-surface/5 border-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
            <button 
              onClick={() => setSelectedCategory('all')}
              className={`px-6 py-3 rounded-full transition-all font-bold whitespace-nowrap ${
                selectedCategory === 'all' 
                  ? 'bg-primary text-on-primary shadow-lg shadow-primary/20' 
                  : 'bg-on-surface/5 hover:bg-on-surface/10'
              }`}
            >
              All
            </button>
            {categories.map(cat => (
              <button 
                key={cat.id} 
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-6 py-3 rounded-full transition-all font-bold whitespace-nowrap ${
                  selectedCategory === cat.id 
                    ? 'bg-primary text-on-primary shadow-lg shadow-primary/20' 
                    : 'bg-on-surface/5 hover:bg-on-surface/10'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-hidden flex flex-col md:flex-row gap-8">
        <div className="flex-1 overflow-y-auto pr-2 space-y-4">
          {filteredExpenses.map(expense => (
            <motion.div
              layout
              key={expense.id}
              className="group p-6 bg-card border border-on-surface/5 rounded-[32px] hover:shadow-xl hover:border-primary/20 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-on-surface/5 rounded-2xl flex items-center justify-center text-primary">
                  <DollarSign size={28} />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-lg">{expense.category_name}</span>
                    <span className="px-2 py-0.5 bg-on-surface/5 rounded-full text-[10px] font-bold uppercase tracking-widest opacity-60">
                      {expense.payment_method}
                    </span>
                  </div>
                  <p className="opacity-60 text-sm">{expense.description}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs opacity-40 font-medium">
                    <span className="flex items-center gap-1">
                      <Calendar size={12} />
                      {new Date(expense.date).toLocaleDateString()}
                    </span>
                    {expense.reference_number && (
                      <span className="flex items-center gap-1">
                        <FileText size={12} />
                        Ref: {expense.reference_number}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
                <div className="text-right">
                  <div className="text-2xl font-bold text-primary">-{expense.amount.toFixed(2)} SAR</div>
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => {
                      setEditingExpense(expense);
                      setFormData({
                        category_id: String(expense.category_id),
                        amount: String(expense.amount),
                        description: expense.description,
                        date: expense.date.split('T')[0],
                        payment_method: expense.payment_method,
                        reference_number: expense.reference_number || ''
                      });
                      setIsAdding(true);
                    }}
                    className="p-3 hover:bg-primary/10 text-primary rounded-xl transition-all"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button 
                    onClick={() => handleDeleteExpense(expense.id)}
                    className="p-3 hover:bg-red-500/10 text-red-500 rounded-xl transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}

          {filteredExpenses.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center opacity-20 py-20">
              <DollarSign size={80} className="mb-4" />
              <p className="text-2xl font-bold">No expenses found</p>
              <p>Try adjusting your search or filters</p>
            </div>
          )}
        </div>

        <aside className="w-full md:w-80 space-y-6">
          <div className="bg-on-surface/5 p-8 rounded-[40px] border border-on-surface/10">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <PieChart size={24} className="text-primary" />
              Spending Breakdown
            </h3>
            <div className="space-y-6">
              {categoryBreakdown.map(cat => (
                <div key={cat.id} className="space-y-2">
                  <div className="flex justify-between text-sm font-bold">
                    <span>{cat.name}</span>
                    <span className="text-primary">{cat.total.toFixed(2)} SAR</span>
                  </div>
                  <div className="h-2 bg-on-surface/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${(cat.total / totalSpending) * 100}%` }}
                      className="h-full bg-primary rounded-full"
                    />
                  </div>
                  <div className="text-[10px] font-bold opacity-40 uppercase tracking-widest text-right">
                    {((cat.total / totalSpending) * 100).toFixed(1)}% of total
                  </div>
                </div>
              ))}
              {categoryBreakdown.length === 0 && (
                <p className="text-sm opacity-40 text-center py-8">No spending data available</p>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* Add/Edit Expense Modal */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-card text-on-surface w-full max-w-lg rounded-[40px] overflow-hidden shadow-2xl"
            >
              <div className="p-8 border-b border-on-surface/10 flex justify-between items-center">
                <h2 className="text-2xl font-bold">{editingExpense ? 'Edit Expense' : 'Add New Expense'}</h2>
                <button onClick={() => { setIsAdding(false); setEditingExpense(null); }} className="p-2 hover:bg-on-surface/10 rounded-full">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleSaveExpense} className="p-8 space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="col-span-2 space-y-2">
                    <label className="text-sm font-bold opacity-60 ml-2">Category</label>
                    <select 
                      required
                      value={formData.category_id}
                      onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                      className="w-full px-6 py-4 rounded-2xl bg-on-surface/5 border-none focus:ring-2 focus:ring-primary/50"
                    >
                      <option value="">Select Category</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold opacity-60 ml-2">Amount (SAR)</label>
                    <input 
                      required
                      type="number"
                      step="0.01"
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      className="w-full px-6 py-4 rounded-2xl bg-on-surface/5 border-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold opacity-60 ml-2">Date</label>
                    <input 
                      required
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="w-full px-6 py-4 rounded-2xl bg-on-surface/5 border-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold opacity-60 ml-2">Payment Method</label>
                    <select 
                      value={formData.payment_method}
                      onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                      className="w-full px-6 py-4 rounded-2xl bg-on-surface/5 border-none focus:ring-2 focus:ring-primary/50"
                    >
                      <option value="Cash">Cash</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Card">Card</option>
                      <option value="Check">Check</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold opacity-60 ml-2">Reference #</label>
                    <input 
                      type="text"
                      value={formData.reference_number}
                      onChange={(e) => setFormData({ ...formData, reference_number: e.target.value })}
                      className="w-full px-6 py-4 rounded-2xl bg-on-surface/5 border-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>
                  <div className="col-span-2 space-y-2">
                    <label className="text-sm font-bold opacity-60 ml-2">Description</label>
                    <textarea 
                      required
                      rows={3}
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-6 py-4 rounded-2xl bg-on-surface/5 border-none focus:ring-2 focus:ring-primary/50 resize-none"
                    />
                  </div>
                </div>
                <div className="flex gap-4 pt-4">
                  <button 
                    type="button"
                    onClick={() => { setIsAdding(false); setEditingExpense(null); }}
                    className="flex-1 py-4 rounded-2xl font-bold bg-on-surface/5 hover:bg-on-surface/10 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-4 rounded-2xl font-bold bg-primary text-on-primary shadow-lg shadow-primary/20 hover:brightness-110 transition-all"
                  >
                    {editingExpense ? 'Update Expense' : 'Save Expense'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Manage Categories Modal */}
      <AnimatePresence>
        {isManagingCategories && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-card text-on-surface w-full max-w-md rounded-[40px] overflow-hidden shadow-2xl"
            >
              <div className="p-8 border-b border-on-surface/10 flex justify-between items-center">
                <h2 className="text-2xl font-bold">Expense Categories</h2>
                <button onClick={() => setIsManagingCategories(false)} className="p-2 hover:bg-on-surface/10 rounded-full">
                  <X size={24} />
                </button>
              </div>
              <div className="p-8 space-y-6">
                <form onSubmit={handleSaveCategory} className="flex gap-2">
                  <input 
                    required
                    type="text"
                    placeholder="New category name..."
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    className="flex-1 px-6 py-4 rounded-2xl bg-on-surface/5 border-none focus:ring-2 focus:ring-primary/50"
                  />
                  <button 
                    type="submit"
                    className="p-4 bg-primary text-on-primary rounded-2xl shadow-lg shadow-primary/20 hover:brightness-110 transition-all"
                  >
                    {editingCategory ? <ArrowRight size={24} /> : <Plus size={24} />}
                  </button>
                </form>

                <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                  {categories.map(cat => (
                    <div key={cat.id} className="flex items-center justify-between p-4 bg-on-surface/5 rounded-2xl group">
                      <span className="font-bold">{cat.name}</span>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => {
                            setEditingCategory(cat);
                            setNewCategoryName(cat.name);
                          }}
                          className="p-2 hover:bg-primary/10 text-primary rounded-lg"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="p-2 hover:bg-red-500/10 text-red-500 rounded-lg"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
