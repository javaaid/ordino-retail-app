import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Search, 
  Package, 
  Save, 
  X, 
  LayoutGrid, 
  List, 
  AlertTriangle, 
  Check, 
  ChevronDown, 
  Filter,
  MoreVertical,
  Eye,
  EyeOff,
  Zap,
  Calendar,
  ShieldAlert,
  Percent,
  DollarSign
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, Category } from '../types';

export default function Inventory() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [isEditing, setIsEditing] = useState<Product | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [isManagingCategories, setIsManagingCategories] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [vatRates, setVatRates] = useState<{name: string, rate: number}[]>([]);

  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    category_id: 1,
    price: 0,
    unit: 'pcs',
    image: '',
    barcode: '',
    stock: 0,
    critical_threshold: 10,
    is_active: 1,
    is_service: 0,
    expiry_date: '',
    vat_rate: 15.0,
    cost_price: 0,
    markup: 0,
    age_restriction: 0
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes, setRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/categories'),
        fetch('/api/settings')
      ]);
      const prods = await prodRes.json();
      const cats = await catRes.json();
      const settings = await setRes.json();
      
      setProducts(prods);
      setCategories(cats);
      
      if (settings.vatRates) {
        setVatRates(JSON.parse(settings.vatRates));
      } else {
        setVatRates([
          { name: 'Standard Rate', rate: 15 },
          { name: 'Reduced Rate', rate: 5 },
          { name: 'Zero Rated', rate: 0 },
          { name: 'Exempt', rate: -1 }
        ]);
      }
    } catch (error) {
      console.error('Failed to fetch inventory data');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = isEditing ? `/api/products/${isEditing.id}` : '/api/products';
    const method = isEditing ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setIsEditing(null);
        setIsAdding(false);
        fetchData();
      }
    } catch (error) {
      console.error('Failed to save product');
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingCategory ? `/api/categories/${editingCategory.id}` : '/api/categories';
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
      const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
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

  const handleArchive = async (product: Product) => {
    if (!window.confirm(`Are you sure you want to archive "${product.name}"? This will hide it from the POS but keep its history for ZATCA audits.`)) return;
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...product, is_active: 0 })
      });
      if (res.ok) fetchData();
    } catch (error) {
      console.error('Failed to archive product');
    }
  };

  const toggleActive = async (product: Product) => {
    const newStatus = product.is_active ? 0 : 1;
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...product, is_active: newStatus })
      });
      if (res.ok) fetchData();
    } catch (error) {
      console.error('Failed to toggle status');
    }
  };

  const handleBulkToggleStatus = async (status: number) => {
    try {
      const res = await fetch('/api/products/bulk-update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selectedIds, updates: { is_active: status } })
      });
      if (res.ok) {
        setSelectedIds([]);
        fetchData();
      }
    } catch (error) {
      console.error('Bulk update failed');
    }
  };

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.barcode.includes(search);
      const matchesCategory = categoryFilter === 'all' || p.category_id === Number(categoryFilter);
      const matchesStatus = statusFilter === 'all' || (statusFilter === 'active' ? p.is_active : !p.is_active);
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, search, categoryFilter, statusFilter]);

  const alerts = useMemo(() => {
    const now = new Date();
    const lowStock = products.filter(p => !p.is_service && p.stock < (p.critical_threshold || 10));
    const nearExpiry = products.filter(p => {
      if (!p.expiry_date) return false;
      const expiry = new Date(p.expiry_date);
      const diffDays = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return diffDays <= 7 && diffDays > 0;
    });
    return { lowStock, nearExpiry };
  }, [products]);

  const calculatePrice = (cost: number, markup: number) => {
    return cost + (cost * (markup / 100));
  };

  const handleCostMarkupChange = (cost: number, markup: number) => {
    const price = calculatePrice(cost, markup);
    setFormData({ ...formData, cost_price: cost, markup, price });
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-surface overflow-hidden">
      {/* Header */}
      <div className="p-4 md:p-8 flex flex-col gap-6 border-b border-on-surface/10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold flex items-center gap-3">
              <Package size={32} className="text-primary" />
              Inventory Central
            </h2>
            <p className="text-on-surface/60 mt-1">Manage stock, compliance, and pricing</p>
          </div>
          
          <div className="flex items-center gap-3 w-full md:w-auto">
            <button 
              onClick={() => setIsManagingCategories(true)}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-on-surface/5 text-on-surface rounded-2xl font-bold hover:bg-on-surface/10 transition-all"
            >
              <LayoutGrid size={20} />
              Categories
            </button>
            <button 
              onClick={() => {
                setFormData({ 
                  name: '', category_id: categories[0]?.id || 1, price: 0, unit: 'pcs', 
                  image: '', barcode: '', stock: 0, critical_threshold: 10,
                  is_active: 1, is_service: 0, expiry_date: '', vat_rate: 15.0,
                  cost_price: 0, markup: 0, age_restriction: 0
                });
                setIsAdding(true);
              }}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-primary text-on-primary rounded-2xl font-bold hover:brightness-110 transition-all shadow-lg shadow-primary/20"
            >
              <Plus size={20} />
              Add Product
            </button>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface/40" size={20} />
            <input 
              type="text"
              placeholder="Search by name or barcode..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 lg:pb-0">
            <div className="flex items-center bg-on-surface/5 rounded-2xl p-1 border border-on-surface/10">
              <button 
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-xl transition-all ${viewMode === 'grid' ? 'bg-card shadow-sm text-primary' : 'opacity-50 hover:opacity-100'}`}
              >
                <LayoutGrid size={20} />
              </button>
              <button 
                onClick={() => setViewMode('table')}
                className={`p-2 rounded-xl transition-all ${viewMode === 'table' ? 'bg-card shadow-sm text-primary' : 'opacity-50 hover:opacity-100'}`}
              >
                <List size={20} />
              </button>
            </div>
            
            <select 
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="px-4 py-2 rounded-2xl bg-on-surface/5 border border-on-surface/10 text-sm font-medium focus:ring-2 focus:ring-primary/50"
            >
              <option value="all">All Categories</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>

            <select 
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value as any)}
              className="px-4 py-2 rounded-2xl bg-on-surface/5 border border-on-surface/10 text-sm font-medium focus:ring-2 focus:ring-primary/50"
            >
              <option value="all">All Status</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Actionable Alerts */}
      <div className="px-4 md:px-8 py-4 space-y-2">
        <AnimatePresence>
          {alerts.lowStock.length > 0 && (
            <motion.div 
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3 text-amber-700">
                <AlertTriangle size={24} />
                <div>
                  <p className="font-bold">Low Stock Warning</p>
                  <p className="text-sm opacity-80">{alerts.lowStock.length} items are running low. Consider restocking.</p>
                </div>
              </div>
              <button className="px-4 py-2 bg-amber-500 text-white rounded-xl text-sm font-bold hover:brightness-110 transition-all">
                Restock All
              </button>
            </motion.div>
          )}
          {alerts.nearExpiry.length > 0 && (
            <motion.div 
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3 text-red-700">
                <Calendar size={24} />
                <div>
                  <p className="font-bold">Expiry Alert</p>
                  <p className="text-sm opacity-80">{alerts.nearExpiry.length} items expiring within 7 days.</p>
                </div>
              </div>
              <button className="px-4 py-2 bg-red-500 text-white rounded-xl text-sm font-bold hover:brightness-110 transition-all">
                Apply 50% Discount
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 relative">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full opacity-50 gap-4">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="font-medium">Syncing Inventory...</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map(product => (
              <motion.div
                key={product.id}
                layout
                className={`bg-card rounded-[32px] shadow-sm border border-on-surface/10 overflow-hidden flex flex-col group transition-all hover:shadow-xl hover:border-primary/30 ${!product.is_active ? 'opacity-60 grayscale' : ''}`}
              >
                <div className="h-48 bg-on-surface/5 relative overflow-hidden">
                  <img 
                    src={product.image || 'https://picsum.photos/seed/placeholder/400'} 
                    alt={product.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-4 left-4 flex flex-col gap-2">
                    {product.is_service === 1 && (
                      <span className="bg-indigo-500 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg">Service</span>
                    )}
                    {product.age_restriction > 0 && (
                      <span className="bg-red-600 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg flex items-center gap-1">
                        <ShieldAlert size={12} /> {product.age_restriction}+
                      </span>
                    )}
                  </div>
                  <div className="absolute top-4 right-4">
                    <button 
                      onClick={() => toggleActive(product)}
                      className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 flex items-center ${product.is_active ? 'bg-green-500' : 'bg-on-surface/20'}`}
                    >
                      <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300 ${product.is_active ? 'translate-x-6' : 'translate-x-0'}`} />
                    </button>
                  </div>
                </div>
                <div className="p-6 flex flex-col gap-4 flex-1">
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="font-bold text-xl line-clamp-1" title={product.name}>{product.name}</h3>
                      <span className="text-primary font-bold text-lg whitespace-nowrap">{product.price.toFixed(2)} SAR</span>
                    </div>
                    <p className="text-sm opacity-50 font-mono mt-1">{product.barcode}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 py-4 border-y border-on-surface/5">
                    <div className="space-y-1">
                      <p className="text-[10px] uppercase tracking-widest opacity-40 font-bold">Stock</p>
                      <p className={`font-bold ${product.stock < (product.critical_threshold || 10) ? 'text-red-500' : 'text-green-500'}`}>
                        {product.is_service ? '∞' : `${product.stock} ${product.unit}`}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] uppercase tracking-widest opacity-40 font-bold">VAT</p>
                      <p className="font-bold">
                        {product.vat_rate === -1 ? 'Exempt' : `${product.vat_rate}%`}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-auto">
                    <button 
                      onClick={() => {
                        setFormData(product);
                        setIsEditing(product);
                      }}
                      className="flex-1 flex items-center justify-center gap-2 py-3 bg-on-surface/5 hover:bg-primary/10 hover:text-primary rounded-2xl font-bold transition-all"
                    >
                      <Edit2 size={18} />
                      Edit
                    </button>
                        <button 
                          onClick={() => handleArchive(product)}
                          className="p-3 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-2xl transition-all"
                          title="Archive Product"
                        >
                          <EyeOff size={18} />
                        </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="bg-card rounded-[32px] shadow-sm border border-on-surface/10 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-on-surface/5 border-b border-on-surface/10">
                  <tr>
                    <th className="p-6">
                      <input 
                        type="checkbox" 
                        className="w-5 h-5 rounded-lg border-on-surface/20 text-primary focus:ring-primary"
                        checked={selectedIds.length === filteredProducts.length && filteredProducts.length > 0}
                        onChange={(e) => {
                          if (e.target.checked) setSelectedIds(filteredProducts.map(p => p.id));
                          else setSelectedIds([]);
                        }}
                      />
                    </th>
                    <th className="p-6 font-bold uppercase tracking-widest text-[10px] opacity-50">Product</th>
                    <th className="p-6 font-bold uppercase tracking-widest text-[10px] opacity-50">Compliance</th>
                    <th className="p-6 font-bold uppercase tracking-widest text-[10px] opacity-50 text-right">Pricing</th>
                    <th className="p-6 font-bold uppercase tracking-widest text-[10px] opacity-50 text-right">Stock</th>
                    <th className="p-6 font-bold uppercase tracking-widest text-[10px] opacity-50 text-center">Status</th>
                    <th className="p-6 font-bold uppercase tracking-widest text-[10px] opacity-50 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-on-surface/5">
                  {filteredProducts.map(product => (
                    <tr key={product.id} className={`hover:bg-on-surface/5 transition-colors ${!product.is_active ? 'opacity-60 grayscale' : ''}`}>
                      <td className="p-6">
                        <input 
                          type="checkbox" 
                          className="w-5 h-5 rounded-lg border-on-surface/20 text-primary focus:ring-primary"
                          checked={selectedIds.includes(product.id)}
                          onChange={(e) => {
                            if (e.target.checked) setSelectedIds([...selectedIds, product.id]);
                            else setSelectedIds(selectedIds.filter(id => id !== product.id));
                          }}
                        />
                      </td>
                      <td className="p-6">
                        <div className="flex items-center gap-4">
                          <img src={product.image || 'https://picsum.photos/seed/placeholder/200'} alt={product.name} className="w-12 h-12 rounded-2xl object-cover shadow-sm" referrerPolicy="no-referrer" />
                          <div>
                            <p className="font-bold text-lg">{product.name}</p>
                            <p className="text-xs opacity-50 font-mono">{product.barcode}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-6">
                        <div className="flex flex-wrap gap-2">
                          {product.is_service === 1 && <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-500 text-[10px] font-bold rounded-full border border-indigo-500/20">SERVICE</span>}
                          {product.age_restriction > 0 && <span className="px-2 py-0.5 bg-red-500/10 text-red-500 text-[10px] font-bold rounded-full border border-red-500/20">{product.age_restriction}+</span>}
                          {product.expiry_date && <span className="px-2 py-0.5 bg-amber-500/10 text-amber-500 text-[10px] font-bold rounded-full border border-amber-500/20">EXP: {product.expiry_date}</span>}
                        </div>
                      </td>
                      <td className="p-6 text-right">
                        <p className="font-bold text-primary text-lg">{product.price.toFixed(2)} SAR</p>
                        <p className="text-xs opacity-40">
                          VAT: {product.vat_rate === -1 ? 'Exempt' : `${product.vat_rate}%`}
                        </p>
                      </td>
                      <td className="p-6 text-right">
                        <p className={`font-bold text-lg ${product.stock < (product.critical_threshold || 10) ? 'text-red-500' : 'text-green-500'}`}>
                          {product.is_service ? '∞' : `${product.stock} ${product.unit}`}
                        </p>
                      </td>
                      <td className="p-6">
                        <div className="flex justify-center">
                          <button 
                            onClick={() => toggleActive(product)}
                            className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 flex items-center ${product.is_active ? 'bg-green-500' : 'bg-on-surface/20'}`}
                          >
                            <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300 ${product.is_active ? 'translate-x-6' : 'translate-x-0'}`} />
                          </button>
                        </div>
                      </td>
                      <td className="p-6">
                        <div className="flex items-center justify-center gap-2">
                          <button 
                            onClick={() => {
                              setFormData(product);
                              setIsEditing(product);
                            }}
                            className="p-2 text-primary hover:bg-primary/10 rounded-xl transition-all"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button 
                            onClick={() => handleArchive(product)}
                            className="p-2 text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                            title="Archive Product"
                          >
                            <EyeOff size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Floating Bulk Action Bar */}
        <AnimatePresence>
          {selectedIds.length > 0 && (
            <motion.div 
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40 bg-on-surface text-surface px-8 py-4 rounded-[32px] shadow-2xl flex items-center gap-8 border border-on-surface/10"
            >
              <div className="flex items-center gap-3 pr-8 border-r border-surface/10">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center font-bold text-sm text-on-primary">
                  {selectedIds.length}
                </div>
                <span className="font-bold whitespace-nowrap">Selected</span>
              </div>
              
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => handleBulkToggleStatus(1)}
                  className="flex items-center gap-2 px-4 py-2 hover:bg-surface/10 rounded-xl transition-all font-medium"
                >
                  <Eye size={18} />
                  Activate
                </button>
                <button 
                  onClick={() => handleBulkToggleStatus(0)}
                  className="flex items-center gap-2 px-4 py-2 hover:bg-surface/10 rounded-xl transition-all font-medium"
                >
                  <EyeOff size={18} />
                  Deactivate
                </button>
                <button 
                  onClick={() => handleBulkToggleStatus(0)}
                  className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-xl transition-all font-bold"
                >
                  <EyeOff size={18} />
                  Archive Selected
                </button>
              </div>
              
              <button 
                onClick={() => setSelectedIds([])}
                className="p-2 hover:bg-surface/10 rounded-full transition-all ml-4"
              >
                <X size={20} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Enhanced Product Modal */}
      <AnimatePresence>
        {(isAdding || isEditing) && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-card text-on-surface w-full max-w-2xl rounded-[40px] overflow-hidden shadow-2xl flex flex-col max-h-[90vh] border border-on-surface/10"
            >
              <div className="p-8 border-b border-on-surface/10 flex justify-between items-center bg-on-surface/5">
                <div>
                  <h3 className="text-2xl font-bold">{isEditing ? 'Update Product' : 'New Product Entry'}</h3>
                  <p className="text-sm opacity-50">Fill in the details for ZATCA & Inventory compliance</p>
                </div>
                <button 
                  onClick={() => { setIsAdding(false); setIsEditing(null); }}
                  className="p-3 hover:bg-on-surface/10 rounded-full transition-all"
                >
                  <X size={24} />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-8">
                <form id="product-form" onSubmit={handleSave} className="space-y-8">
                  {/* Basic Info Section */}
                  <section className="space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-primary">Basic Information</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold ml-1">Product Name</label>
                        <input 
                          type="text" 
                          value={formData.name || ''}
                          onChange={e => setFormData({...formData, name: e.target.value})}
                          className="w-full px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
                          placeholder="e.g. Premium Arabica Coffee"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold ml-1">Barcode / SKU</label>
                        <input 
                          type="text" 
                          value={formData.barcode || ''}
                          onChange={e => setFormData({...formData, barcode: e.target.value})}
                          className="w-full px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all font-mono"
                          placeholder="628123456789"
                          required
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold ml-1">Category</label>
                        <select 
                          value={formData.category_id}
                          onChange={e => setFormData({...formData, category_id: Number(e.target.value)})}
                          className="w-full px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
                        >
                          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold ml-1">Type</label>
                        <div className="flex bg-on-surface/5 rounded-2xl p-1 border border-on-surface/10">
                          <button 
                            type="button"
                            onClick={() => setFormData({...formData, is_service: 0})}
                            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${formData.is_service === 0 ? 'bg-card shadow-sm text-primary' : 'opacity-50'}`}
                          >
                            Product
                          </button>
                          <button 
                            type="button"
                            onClick={() => setFormData({...formData, is_service: 1})}
                            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${formData.is_service === 1 ? 'bg-card shadow-sm text-primary' : 'opacity-50'}`}
                          >
                            Service
                          </button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold ml-1">Unit</label>
                        <select 
                          value={formData.unit}
                          onChange={e => setFormData({...formData, unit: e.target.value})}
                          className="w-full px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
                        >
                          <option value="pcs">pcs</option>
                          <option value="kg">kg</option>
                          <option value="g">g</option>
                          <option value="L">L</option>
                          <option value="ml">ml</option>
                          <option value="hr">hr</option>
                        </select>
                      </div>
                    </div>
                  </section>

                  {/* Financial Section */}
                  <section className="space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-primary">Financials & VAT</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold ml-1 flex items-center gap-2">
                          <DollarSign size={14} /> Cost Price
                        </label>
                        <input 
                          type="number" 
                          step="0.01"
                          value={formData.cost_price ?? 0}
                          onChange={e => handleCostMarkupChange(Number(e.target.value), formData.markup || 0)}
                          className="w-full px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold ml-1 flex items-center gap-2">
                          <Percent size={14} /> Markup (%)
                        </label>
                        <input 
                          type="number" 
                          step="0.1"
                          value={formData.markup ?? 0}
                          onChange={e => handleCostMarkupChange(formData.cost_price || 0, Number(e.target.value))}
                          className="w-full px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold ml-1 flex items-center gap-2">
                          <Zap size={14} /> Selling Price
                        </label>
                        <input 
                          type="number" 
                          step="0.01"
                          value={formData.price ?? 0}
                          onChange={e => setFormData({...formData, price: Number(e.target.value)})}
                          className="w-full px-5 py-3 rounded-2xl bg-primary/10 border border-primary/20 text-primary font-bold focus:ring-2 focus:ring-primary/50 transition-all"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold ml-1">VAT Rate Selection (ZATCA Compliant)</label>
                      <select 
                        value={formData.vat_rate}
                        onChange={e => setFormData({...formData, vat_rate: Number(e.target.value)})}
                        className="w-full px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
                      >
                        {vatRates.map((rate, idx) => (
                          <option key={idx} value={rate.rate}>
                            {rate.name} ({rate.rate === -1 ? 'Exempt' : `${rate.rate}%`})
                          </option>
                        ))}
                      </select>
                    </div>
                  </section>

                  {/* Compliance Section */}
                  <AnimatePresence>
                    {formData.is_service === 0 && (
                      <motion.section 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="space-y-4 overflow-hidden"
                      >
                        <h4 className="text-xs font-bold uppercase tracking-widest text-primary">Compliance & Stock</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-sm font-bold ml-1 flex items-center gap-2">
                              <Calendar size={14} /> Expiry Date
                            </label>
                            <input 
                              type="date" 
                              value={formData.expiry_date || ''}
                              onChange={e => setFormData({...formData, expiry_date: e.target.value})}
                              className="w-full px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-sm font-bold ml-1 flex items-center gap-2">
                              <ShieldAlert size={14} /> Age Restriction
                            </label>
                            <select 
                              value={formData.age_restriction}
                              onChange={e => setFormData({...formData, age_restriction: Number(e.target.value)})}
                              className="w-full px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
                            >
                              <option value={0}>No Restriction</option>
                              <option value={12}>12+</option>
                              <option value={15}>15+</option>
                              <option value={18}>18+</option>
                              <option value={21}>21+</option>
                            </select>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-sm font-bold ml-1">Initial Stock Level</label>
                            <input 
                              type="number" 
                              step="0.01"
                              value={formData.stock ?? 0}
                              onChange={e => setFormData({...formData, stock: Number(e.target.value)})}
                              className="w-full px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-sm font-bold ml-1">Critical Stock Threshold</label>
                            <input 
                              type="number" 
                              step="0.01"
                              value={formData.critical_threshold ?? 0}
                              onChange={e => setFormData({...formData, critical_threshold: Number(e.target.value)})}
                              className="w-full px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
                              required
                            />
                          </div>
                        </div>
                      </motion.section>
                    )}
                  </AnimatePresence>

                  <div className="space-y-2">
                    <label className="text-sm font-bold ml-1">Display Image URL</label>
                    <input 
                      type="url" 
                      value={formData.image || ''}
                      onChange={e => setFormData({...formData, image: e.target.value})}
                      className="w-full px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
                      placeholder="https://picsum.photos/seed/product/400"
                    />
                  </div>
                </form>
              </div>
              
              <div className="p-8 border-t border-on-surface/10 flex justify-end gap-4 bg-on-surface/5">
                <button 
                  type="button"
                  onClick={() => { setIsAdding(false); setIsEditing(null); }}
                  className="px-8 py-4 rounded-2xl font-bold hover:bg-on-surface/10 transition-all"
                >
                  Discard
                </button>
                <button 
                  type="submit"
                  form="product-form"
                  className="flex items-center gap-3 px-10 py-4 bg-primary text-on-primary rounded-2xl font-bold hover:brightness-110 transition-all shadow-xl shadow-primary/20"
                >
                  <Save size={20} />
                  {isEditing ? 'Update Record' : 'Save Product'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Category Management Modal */}
      <AnimatePresence>
        {isManagingCategories && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-card text-on-surface w-full max-w-md rounded-[40px] overflow-hidden shadow-2xl flex flex-col max-h-[90vh] border border-on-surface/10"
            >
              <div className="p-8 border-b border-on-surface/10 flex justify-between items-center bg-on-surface/5">
                <div>
                  <h3 className="text-2xl font-bold">Manage Categories</h3>
                  <p className="text-sm opacity-50">Organize your product catalog</p>
                </div>
                <button 
                  onClick={() => { setIsManagingCategories(false); setEditingCategory(null); setNewCategoryName(''); }}
                  className="p-3 hover:bg-on-surface/10 rounded-full transition-all"
                >
                  <X size={24} />
                </button>
              </div>
              
              <div className="p-8 space-y-6 overflow-y-auto">
                <form onSubmit={handleSaveCategory} className="flex gap-2">
                  <input 
                    type="text"
                    value={newCategoryName}
                    onChange={e => setNewCategoryName(e.target.value)}
                    placeholder={editingCategory ? "Update category name..." : "New category name..."}
                    className="flex-1 px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
                    required
                  />
                  <button 
                    type="submit"
                    className="px-6 py-3 bg-primary text-on-primary rounded-2xl font-bold hover:brightness-110 transition-all shadow-lg shadow-primary/20"
                  >
                    {editingCategory ? <Check size={20} /> : <Plus size={20} />}
                  </button>
                  {editingCategory && (
                    <button 
                      type="button"
                      onClick={() => { setEditingCategory(null); setNewCategoryName(''); }}
                      className="p-3 bg-on-surface/5 rounded-2xl hover:bg-on-surface/10 transition-all"
                    >
                      <X size={20} />
                    </button>
                  )}
                </form>

                <div className="space-y-2">
                  {categories.map(category => (
                    <div key={category.id} className="flex items-center justify-between p-4 bg-on-surface/5 rounded-2xl border border-on-surface/10 group">
                      <span className="font-bold">{category.name}</span>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => { setEditingCategory(category); setNewCategoryName(category.name); }}
                          className="p-2 text-primary hover:bg-primary/10 rounded-xl transition-all"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDeleteCategory(category.id)}
                          className="p-2 text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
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
