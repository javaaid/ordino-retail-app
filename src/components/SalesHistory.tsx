import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  Calendar, 
  FileText, 
  X, 
  ChevronRight, 
  ArrowUpDown, 
  ArrowUp, 
  ArrowDown, 
  Filter,
  DollarSign,
  Hash,
  Clock,
  User,
  Phone,
  Mail
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function SalesHistory() {
  const [sales, setSales] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [selectedSale, setSelectedSale] = useState<any>(null);
  const [saleDetails, setSaleDetails] = useState<any>(null);
  const [sortColumn, setSortColumn] = useState<'invoice_number' | 'timestamp' | 'total'>('timestamp');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [showFilters, setShowFilters] = useState(false);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [amountRange, setAmountRange] = useState({ min: '', max: '' });

  useEffect(() => {
    fetch('/api/sales/history')
      .then(res => res.json())
      .then(setSales)
      .catch(console.error);
  }, []);

  const handleSaleClick = async (sale: any) => {
    setSelectedSale(sale);
    try {
      const res = await fetch(`/api/sales/${sale.id}`);
      const data = await res.json();
      setSaleDetails(data);
    } catch (error) {
      console.error(error);
    }
  };

  const filteredAndSortedSales = useMemo(() => {
    return sales
      .filter(s => {
        const matchesSearch = 
          s.invoice_number.toLowerCase().includes(search.toLowerCase()) ||
          (s.customer && s.customer.toLowerCase().includes(search.toLowerCase()));
        
        // Date filtering
        const saleDate = new Date(s.timestamp);
        const matchesStartDate = !dateRange.start || saleDate >= new Date(dateRange.start);
        const matchesEndDate = !dateRange.end || saleDate <= new Date(dateRange.end + 'T23:59:59');
        
        // Amount filtering
        const matchesMinAmount = !amountRange.min || s.total >= parseFloat(amountRange.min);
        const matchesMaxAmount = !amountRange.max || s.total <= parseFloat(amountRange.max);
        
        return matchesSearch && matchesStartDate && matchesEndDate && matchesMinAmount && matchesMaxAmount;
      })
      .sort((a, b) => {
        let comparison = 0;
        if (sortColumn === 'invoice_number') {
          comparison = a.invoice_number.localeCompare(b.invoice_number);
        } else if (sortColumn === 'timestamp') {
          comparison = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
        } else if (sortColumn === 'total') {
          comparison = a.total - b.total;
        }
        return sortDirection === 'asc' ? comparison : -comparison;
      });
  }, [sales, search, sortColumn, sortDirection, dateRange, amountRange]);

  const handleSort = (column: 'invoice_number' | 'timestamp' | 'total') => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('desc');
    }
  };

  const SortIcon = ({ column }: { column: 'invoice_number' | 'timestamp' | 'total' }) => {
    if (sortColumn !== column) return <ArrowUpDown size={14} className="opacity-30" />;
    return sortDirection === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />;
  };

  return (
    <div className="flex-1 flex flex-col p-4 md:p-8 overflow-hidden">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Sales History</h1>
          <p className="text-on-surface/60 mt-1">Review and manage all transactions</p>
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all ${
              showFilters ? 'bg-primary text-on-primary shadow-lg shadow-primary/20' : 'bg-on-surface/5 hover:bg-on-surface/10'
            }`}
          >
            <Filter size={20} />
            Filters
            {(dateRange.start || dateRange.end || amountRange.min || amountRange.max) && (
              <span className="w-2 h-2 bg-red-500 rounded-full" />
            )}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="glass p-6 rounded-3xl grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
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
                  Reset All Filters
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface/40" size={20} />
          <input 
            type="text"
            placeholder="Search by invoice or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all outline-none"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
          <button
            onClick={() => handleSort('timestamp')}
            className={`flex items-center gap-2 px-5 py-2 rounded-2xl text-sm font-bold transition-all whitespace-nowrap ${
              sortColumn === 'timestamp' ? 'bg-primary/10 text-primary border border-primary/20' : 'bg-on-surface/5 hover:bg-on-surface/10 border border-transparent'
            }`}
          >
            <Clock size={16} />
            Date
            <SortIcon column="timestamp" />
          </button>
          <button
            onClick={() => handleSort('invoice_number')}
            className={`flex items-center gap-2 px-5 py-2 rounded-2xl text-sm font-bold transition-all whitespace-nowrap ${
              sortColumn === 'invoice_number' ? 'bg-primary/10 text-primary border border-primary/20' : 'bg-on-surface/5 hover:bg-on-surface/10 border border-transparent'
            }`}
          >
            <Hash size={16} />
            Invoice
            <SortIcon column="invoice_number" />
          </button>
          <button
            onClick={() => handleSort('total')}
            className={`flex items-center gap-2 px-5 py-2 rounded-2xl text-sm font-bold transition-all whitespace-nowrap ${
              sortColumn === 'total' ? 'bg-primary/10 text-primary border border-primary/20' : 'bg-on-surface/5 hover:bg-on-surface/10 border border-transparent'
            }`}
          >
            <DollarSign size={16} />
            Amount
            <SortIcon column="total" />
          </button>
        </div>
      </div>

      <div className="flex-1 bg-on-surface/5 rounded-[32px] overflow-hidden flex flex-col border border-on-surface/10">
        <div className="flex-1 overflow-auto">
          <table className="w-full text-left border-collapse relative">
            <thead className="sticky top-0 z-10 bg-surface/95 backdrop-blur-md shadow-sm">
              <tr>
                <th className="p-6 font-bold uppercase tracking-widest text-[10px] opacity-50">Invoice #</th>
                <th className="p-6 font-bold uppercase tracking-widest text-[10px] opacity-50">Date & Time</th>
                <th className="p-6 font-bold uppercase tracking-widest text-[10px] opacity-50">Customer</th>
                <th className="p-6 font-bold uppercase tracking-widest text-[10px] opacity-50">Payment</th>
                <th className="p-6 font-bold uppercase tracking-widest text-[10px] opacity-50 text-right">Discount</th>
                <th className="p-6 font-bold uppercase tracking-widest text-[10px] opacity-50 text-right">Total</th>
                <th className="p-6"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-on-surface/5">
              {filteredAndSortedSales.map(sale => (
                <tr 
                  key={sale.id} 
                  onClick={() => handleSaleClick(sale)}
                  className="hover:bg-on-surface/5 transition-colors cursor-pointer group"
                >
                  <td className="p-6 font-mono font-bold text-sm">{sale.invoice_number}</td>
                  <td className="p-6 text-sm opacity-70">
                    <div className="flex flex-col">
                      <span>{new Date(sale.timestamp).toLocaleDateString()}</span>
                      <span className="text-[10px] opacity-50">{new Date(sale.timestamp).toLocaleTimeString()}</span>
                    </div>
                  </td>
                  <td className="p-6 text-sm font-medium">{sale.customer || 'Walk-in Customer'}</td>
                  <td className="p-6">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      sale.payment_method === 'Cash' 
                        ? 'bg-green-500/10 text-green-600 border border-green-500/20' 
                        : 'bg-blue-500/10 text-blue-600 border border-blue-500/20'
                    }`}>
                      {sale.payment_method}
                    </span>
                  </td>
                  <td className="p-6 text-right text-sm">
                    {sale.discount > 0 
                      ? <span className="text-green-500 font-bold">-{sale.discount.toFixed(2)}</span>
                      : <span className="opacity-30">-</span>}
                  </td>
                  <td className="p-6 text-right font-bold text-primary">{sale.total.toFixed(2)} SAR</td>
                  <td className="p-6 text-right opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-8 h-8 bg-primary/10 text-primary rounded-full flex items-center justify-center">
                      <ChevronRight size={18} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredAndSortedSales.length === 0 && (
            <div className="p-20 text-center opacity-30 flex flex-col items-center">
              <FileText size={64} className="mb-4" />
              <p className="text-xl font-medium">No transactions found</p>
              <p className="text-sm">Try adjusting your search or filters</p>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {selectedSale && saleDetails && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-card text-on-surface w-full max-w-2xl rounded-[32px] overflow-hidden shadow-2xl flex flex-col max-h-[90vh] border border-on-surface/10"
            >
              <div className="p-6 border-b border-on-surface/10 flex justify-between items-center bg-on-surface/5">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <FileText size={24} />
                  Sale Details
                </h2>
                <button 
                  onClick={() => { setSelectedSale(null); setSaleDetails(null); }}
                  className="p-2 hover:bg-on-surface/10 rounded-full transition-all"
                >
                  <X size={24} />
                </button>
              </div>
              
              <div className="p-6 overflow-y-auto flex-1">
                <div className="grid grid-cols-2 gap-6 mb-8">
                  <div className="space-y-1">
                    <p className="opacity-60 text-sm">Invoice Number</p>
                    <p className="font-mono font-bold text-lg">{saleDetails.invoice_number}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="opacity-60 text-sm">Date & Time</p>
                    <p className="font-bold">{new Date(saleDetails.timestamp).toLocaleString()}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="opacity-60 text-sm">Customer</p>
                    <div className="flex flex-col">
                      <p className="font-bold flex items-center gap-2">
                        <User size={14} className="text-primary" />
                        {saleDetails.customer}
                      </p>
                      {(saleDetails.customer_phone || saleDetails.customer_email) && (
                        <div className="flex flex-col gap-1 mt-1">
                          {saleDetails.customer_phone && (
                            <p className="text-xs opacity-60 flex items-center gap-2">
                              <Phone size={12} />
                              {saleDetails.customer_phone}
                            </p>
                          )}
                          {saleDetails.customer_email && (
                            <p className="text-xs opacity-60 flex items-center gap-2">
                              <Mail size={12} />
                              {saleDetails.customer_email}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="opacity-60 text-sm">Payment Method</p>
                    <p className="font-bold">{saleDetails.payment_method}</p>
                  </div>
                </div>

                <h3 className="font-bold text-lg mb-4">Items</h3>
                <div className="bg-on-surface/5 rounded-2xl overflow-hidden mb-8">
                  <table className="w-full text-left">
                    <thead className="bg-on-surface/10">
                      <tr>
                        <th className="p-3 font-bold">Item</th>
                        <th className="p-3 font-bold text-right">Qty</th>
                        <th className="p-3 font-bold text-right">Price</th>
                        <th className="p-3 font-bold text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {saleDetails.items.map((item: any) => (
                        <tr key={item.id} className="border-b border-on-surface/5 last:border-0">
                          <td className="p-3 font-medium">{item.name}</td>
                          <td className="p-3 text-right">{item.quantity} {item.unit}</td>
                          <td className="p-3 text-right">{item.price.toFixed(2)}</td>
                          <td className="p-3 text-right font-bold">{(item.price * item.quantity).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="space-y-2 bg-on-surface/5 p-6 rounded-2xl">
                  <div className="flex justify-between opacity-60">
                    <span>Subtotal (Excl. VAT)</span>
                    <span>{(saleDetails.total - saleDetails.vat + (saleDetails.discount || 0)).toFixed(2)} SAR</span>
                  </div>
                  {saleDetails.discount > 0 && (
                    <div className="flex justify-between text-green-500">
                      <span>Discount</span>
                      <span>-{saleDetails.discount.toFixed(2)} SAR</span>
                    </div>
                  )}
                  <div className="flex justify-between opacity-60">
                    <span>VAT</span>
                    <span>{saleDetails.vat.toFixed(2)} SAR</span>
                  </div>
                  <div className="flex justify-between text-2xl font-black pt-4 mt-2 border-t border-on-surface/10">
                    <span>Total</span>
                    <span className="text-primary">{saleDetails.total.toFixed(2)} SAR</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
