import React, { useState, useEffect, useMemo } from 'react';
import { 
  UserPlus, 
  Search, 
  Edit2, 
  Trash2, 
  History, 
  X, 
  Phone, 
  Mail, 
  User,
  Calendar,
  ChevronRight,
  ArrowLeft,
  Filter,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  DollarSign,
  Hash,
  Users as UsersIcon,
  TrendingUp,
  ShoppingBag,
  Star,
  ShieldCheck,
  MapPin
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Customer } from '../types';
import CustomerForm from './CustomerForm';

interface CustomerSalesHistoryProps {
  customer: Customer;
  onBack: () => void;
}

const CustomerSalesHistory = ({ customer, onBack }: CustomerSalesHistoryProps) => {
  const [sales, setSales] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<'timestamp' | 'invoice_number' | 'total'>('timestamp');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [amountRange, setAmountRange] = useState({ min: '', max: '' });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetch(`/api/customers/${customer.id}/sales`)
      .then(res => res.json())
      .then(data => {
        setSales(data);
        setLoading(false);
      });
  }, [customer.id]);

  const filteredAndSortedSales = useMemo(() => {
    return sales
      .filter(sale => {
        const matchesInvoice = sale.invoice_number.toLowerCase().includes(search.toLowerCase());
        
        // Date filtering
        const saleDate = new Date(sale.timestamp);
        const matchesStartDate = !dateRange.start || saleDate >= new Date(dateRange.start);
        const matchesEndDate = !dateRange.end || saleDate <= new Date(dateRange.end + 'T23:59:59');
        
        // Amount filtering
        const matchesMinAmount = !amountRange.min || sale.total >= parseFloat(amountRange.min);
        const matchesMaxAmount = !amountRange.max || sale.total <= parseFloat(amountRange.max);
        
        return matchesInvoice && matchesStartDate && matchesEndDate && matchesMinAmount && matchesMaxAmount;
      })
      .sort((a, b) => {
        let comparison = 0;
        if (sortField === 'timestamp') {
          comparison = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
        } else if (sortField === 'invoice_number') {
          comparison = a.invoice_number.localeCompare(b.invoice_number);
        } else if (sortField === 'total') {
          comparison = a.total - b.total;
        }
        return sortDirection === 'asc' ? comparison : -comparison;
      });
  }, [sales, search, sortField, sortDirection, dateRange, amountRange]);

  const toggleSort = (field: 'timestamp' | 'invoice_number' | 'total') => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const SortIcon = ({ field }: { field: 'timestamp' | 'invoice_number' | 'total' }) => {
    if (sortField !== field) return <ArrowUpDown size={14} className="opacity-30" />;
    return sortDirection === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-on-surface/5 rounded-full transition-colors"
          >
            <ArrowLeft size={24} />
          </button>
          <div>
            <h2 className="text-2xl font-bold">Transaction History</h2>
            <p className="text-on-surface/60">{customer.name}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all ${
              showFilters ? 'bg-primary text-on-primary' : 'bg-on-surface/5 hover:bg-on-surface/10'
            }`}
          >
            <Filter size={18} />
            Filters
            {(dateRange.start || dateRange.end || amountRange.min || amountRange.max) && (
              <span className="w-2 h-2 bg-red-500 rounded-full" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="glass p-6 rounded-3xl grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest opacity-50">Date Range</label>
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    value={dateRange.start}
                    onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                    className="flex-1 bg-on-surface/5 border border-on-surface/10 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-primary/50 outline-none"
                  />
                  <span className="opacity-30">to</span>
                  <input
                    type="date"
                    value={dateRange.end}
                    onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                    className="flex-1 bg-on-surface/5 border border-on-surface/10 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-primary/50 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest opacity-50">Amount Range (SAR)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={amountRange.min}
                    onChange={(e) => setAmountRange({ ...amountRange, min: e.target.value })}
                    className="flex-1 bg-on-surface/5 border border-on-surface/10 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-primary/50 outline-none"
                  />
                  <span className="opacity-30">-</span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={amountRange.max}
                    onChange={(e) => setAmountRange({ ...amountRange, max: e.target.value })}
                    className="flex-1 bg-on-surface/5 border border-on-surface/10 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-primary/50 outline-none"
                  />
                </div>
              </div>

              <div className="flex items-end gap-2">
                <button
                  onClick={() => {
                    setDateRange({ start: '', end: '' });
                    setAmountRange({ min: '', max: '' });
                    setSearch('');
                  }}
                  className="flex-1 px-4 py-2 bg-red-500/10 text-red-500 rounded-xl text-sm font-bold hover:bg-red-500/20 transition-all"
                >
                  Reset All
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface/40" size={18} />
          <input
            type="text"
            placeholder="Search by invoice number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-on-surface/5 border border-on-surface/10 rounded-2xl focus:ring-2 focus:ring-primary/50 outline-none transition-all"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => toggleSort('timestamp')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              sortField === 'timestamp' ? 'bg-primary/10 text-primary' : 'bg-on-surface/5 hover:bg-on-surface/10'
            }`}
          >
            <Calendar size={16} />
            Date
            <SortIcon field="timestamp" />
          </button>
          <button
            onClick={() => toggleSort('invoice_number')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              sortField === 'invoice_number' ? 'bg-primary/10 text-primary' : 'bg-on-surface/5 hover:bg-on-surface/10'
            }`}
          >
            <Hash size={16} />
            Invoice
            <SortIcon field="invoice_number" />
          </button>
          <button
            onClick={() => toggleSort('total')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              sortField === 'total' ? 'bg-primary/10 text-primary' : 'bg-on-surface/5 hover:bg-on-surface/10'
            }`}
          >
            <DollarSign size={16} />
            Amount
            <SortIcon field="total" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : filteredAndSortedSales.length === 0 ? (
        <div className="text-center p-12 glass rounded-3xl">
          <History size={48} className="mx-auto mb-4 opacity-20" />
          <p className="text-on-surface/60">No matching transactions found.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredAndSortedSales.map((sale) => (
            <motion.div 
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={sale.id} 
              className="glass p-6 rounded-3xl flex items-center justify-between hover:border-primary/20 transition-all"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-medium">{sale.invoice_number}</span>
                  <span className="text-xs px-2 py-0.5 bg-primary/10 text-primary rounded-full font-bold">
                    {sale.payment_method}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-on-surface/60">
                  <Calendar size={14} />
                  {new Date(sale.timestamp).toLocaleString()}
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-primary">
                  {sale.total.toFixed(2)} SAR
                </div>
                <div className="text-xs text-on-surface/40">
                  VAT: {sale.vat.toFixed(2)} SAR
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [viewingHistory, setViewingHistory] = useState<Customer | null>(null);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = () => {
    fetch('/api/customers')
      .then(res => res.json())
      .then(setCustomers);
  };

  const handleSubmit = async (formData: any) => {
    const url = editingCustomer ? `/api/customers/${editingCustomer.id}` : '/api/customers';
    const method = editingCustomer ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        fetchCustomers();
        closeModal();
      }
    } catch (error) {
      console.error('Failed to save customer', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this customer?')) return;
    try {
      const res = await fetch(`/api/customers/${id}`, { method: 'DELETE' });
      if (res.ok) fetchCustomers();
    } catch (error) {
      console.error('Failed to delete customer', error);
    }
  };

  const openModal = (customer?: Customer) => {
    if (customer) {
      setEditingCustomer(customer);
    } else {
      setEditingCustomer(null);
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingCustomer(null);
  };

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone?.includes(search) ||
    c.email?.toLowerCase().includes(search.toLowerCase()) ||
    c.vat_number?.includes(search)
  );

  if (viewingHistory) {
    return <CustomerSalesHistory customer={viewingHistory} onBack={() => setViewingHistory(null)} />;
  }

  const stats = {
    total: customers.length,
    active: customers.filter(c => true).length, // Simplified for now
    totalPoints: customers.reduce((acc, c) => acc + (c.loyalty_points || 0), 0),
    newThisMonth: customers.filter(c => {
      const created = new Date(c.created_at);
      const now = new Date();
      return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
    }).length
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tight">Customers</h1>
          <p className="text-on-surface/60 font-medium">Manage your customer database and loyalty programs</p>
        </div>
        <button 
          onClick={() => openModal()}
          className="flex items-center justify-center gap-2 bg-primary text-on-primary px-8 py-4 rounded-2xl font-bold shadow-xl shadow-primary/20 hover:brightness-110 transition-all active:scale-95"
        >
          <UserPlus size={20} />
          Add Customer
        </button>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass p-6 rounded-[2rem] flex items-center gap-6">
          <div className="w-14 h-14 bg-primary/10 text-primary rounded-2xl flex items-center justify-center">
            <UsersIcon size={28} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest opacity-50">Total Customers</p>
            <p className="text-3xl font-black">{stats.total}</p>
          </div>
        </div>
        <div className="glass p-6 rounded-[2rem] flex items-center gap-6">
          <div className="w-14 h-14 bg-emerald-500/10 text-emerald-500 rounded-2xl flex items-center justify-center">
            <TrendingUp size={28} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest opacity-50">New This Month</p>
            <p className="text-3xl font-black">{stats.newThisMonth}</p>
          </div>
        </div>
        <div className="glass p-6 rounded-[2rem] flex items-center gap-6">
          <div className="w-14 h-14 bg-indigo-500/10 text-indigo-500 rounded-2xl flex items-center justify-center">
            <Star size={28} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest opacity-50">Total Loyalty Points</p>
            <p className="text-3xl font-black">{stats.totalPoints.toLocaleString()}</p>
          </div>
        </div>
      </div>

      <div className="relative group">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-on-surface/30 group-focus-within:text-primary transition-colors" size={22} />
        <input
          type="text"
          placeholder="Search by name, phone or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-14 pr-6 py-5 bg-on-surface/5 border border-on-surface/10 rounded-[2rem] focus:outline-none focus:ring-4 focus:ring-primary/10 focus:bg-surface transition-all text-lg"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCustomers.map((customer) => (
          <motion.div
            layout
            key={customer.id}
            className="glass p-6 rounded-3xl space-y-4 group hover:border-primary/30 transition-all"
          >
            <div className="flex items-start justify-between">
              <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center font-bold text-xl">
                {customer.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => openModal(customer)}
                  className="p-2 hover:bg-primary/10 text-primary rounded-xl transition-colors"
                >
                  <Edit2 size={18} />
                </button>
                <button 
                  onClick={() => handleDelete(customer.id)}
                  className="p-2 hover:bg-red-500/10 text-red-500 rounded-xl transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <div className="flex flex-col">
                  <h3 className="text-xl font-bold">{customer.name}</h3>
                  <span className={`text-[10px] w-fit px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider mt-1 ${customer.category === 'Business' ? 'bg-indigo-500/10 text-indigo-500' : 'bg-green-500/10 text-green-500'}`}>
                    {customer.category}
                  </span>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 text-amber-600 rounded-full text-xs font-black">
                    <Star size={12} fill="currentColor" />
                    {customer.loyalty_points || 0} PTS
                  </div>
                  {customer.is_tax_exempt === 1 && (
                    <span className="text-[10px] font-bold text-amber-600 flex items-center gap-1">
                      <ShieldCheck size={10} /> Tax Exempt
                    </span>
                  )}
                </div>
              </div>
              <div className="space-y-2 mt-4">
                <div className="flex items-center gap-3 text-on-surface/60 text-sm">
                  <Phone size={16} />
                  {customer.phone || 'No phone'}
                </div>
                {customer.vat_number && (
                  <div className="flex items-center gap-3 text-on-surface/60 text-sm">
                    <Hash size={16} />
                    VAT: {customer.vat_number}
                  </div>
                )}
                {customer.city && (
                  <div className="flex items-center gap-3 text-on-surface/60 text-sm">
                    <MapPin size={16} />
                    {customer.city}, {customer.district}
                  </div>
                )}
              </div>
            </div>

            <button 
              onClick={() => setViewingHistory(customer)}
              className="w-full flex items-center justify-between p-3 bg-on-surface/5 rounded-xl hover:bg-on-surface/10 transition-colors text-sm font-medium"
            >
              <div className="flex items-center gap-2">
                <History size={16} />
                View History
              </div>
              <ChevronRight size={16} />
            </button>
          </motion.div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-2xl bg-card p-8 rounded-[40px] shadow-2xl border border-on-surface/10 overflow-hidden flex flex-col"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold">
                    {editingCustomer ? 'Edit Customer' : 'New Customer'}
                  </h2>
                  <p className="text-sm opacity-50">ZATCA compliant customer profile</p>
                </div>
                <button onClick={closeModal} className="p-3 hover:bg-on-surface/5 rounded-full transition-all">
                  <X size={24} />
                </button>
              </div>

              <div className="overflow-y-auto max-h-[70vh] pr-2">
                <CustomerForm 
                  initialData={editingCustomer || undefined}
                  onSubmit={handleSubmit}
                  onCancel={closeModal}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
