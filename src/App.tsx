import React, { useState, useEffect } from 'react';
import { 
  Search, 
  ShoppingCart, 
  Plus, 
  Minus, 
  Trash2, 
  CreditCard, 
  Banknote, 
  Printer, 
  Moon, 
  Sun,
  Package,
  History,
  LayoutDashboard,
  Settings as SettingsIcon,
  ChevronRight,
  QrCode,
  BarChart2,
  Menu,
  X,
  Users,
  Star,
  Filter,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, CartItem, StoreSettings, Customer } from './types';
import Reports from './components/Reports';
import SalesHistory from './components/SalesHistory';
import { Receipt } from './components/Receipt';
import Settings from './components/Settings';
import Inventory from './components/Inventory';
import Customers from './components/Customers';
import Dashboard from './components/Dashboard';
import Expenses from './components/Expenses';
import Login from './components/Login';
import CustomerForm from './components/CustomerForm';
import { syncSaleToCloud } from './services/cloudSync';

export default function App() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState('checkout');
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastSale, setLastSale] = useState<any>(null);
  const [zatcaQR, setZatcaQR] = useState('');
  const [settings, setSettings] = useState<StoreSettings>({ 
    sellerName: '', 
    vatNumber: '',
    cloudEnabled: 'false',
    autoSync: 'true'
  });
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [discount, setDiscount] = useState(0);
  const [customer, setCustomer] = useState('Walk-in Customer');
  const [heldOrders, setHeldOrders] = useState<{id: string, items: CartItem[]}[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showMobileCart, setShowMobileCart] = useState(false);
  const [isAddingCustomer, setIsAddingCustomer] = useState(false);
  const [customerSearch, setCustomerSearch] = useState('');
  const [showCustomerResults, setShowCustomerResults] = useState(false);
  const [categories, setCategories] = useState<{id: number, name: string}[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | 'all'>('all');
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);

  useEffect(() => {
    fetch('/api/products').then(res => res.json()).then(setProducts);
    fetch('/api/settings').then(res => res.json()).then(setSettings);
    fetch('/api/categories').then(res => res.json()).then(setCategories);
    fetchCustomers();
  }, []);

  const fetchCustomers = () => {
    fetch('/api/customers').then(res => res.json()).then(setCustomers);
  };

  const handleAddCustomer = async (formData: any) => {
    try {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setIsAddingCustomer(false);
        fetchCustomers();
        const createdCustomer = await res.json();
        setCustomer(createdCustomer.name);
      }
    } catch (error) {
      console.error('Failed to add customer');
    }
  };

  const addToCart = (product: Product) => {
    if (product.age_restriction > 0) {
      if (!window.confirm(`This item has an age restriction of ${product.age_restriction}+. Have you verified the customer's ID?`)) {
        return;
      }
    }
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id: number, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(0, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discountAmount = cartTotal * (discount / 100);
  const subtotalAfterDiscount = cartTotal - discountAmount;
  
  // Calculate VAT per item based on its specific rate
  const vatAmount = cart.reduce((sum, item) => {
    const itemSubtotal = (item.price * item.quantity);
    const itemDiscount = itemSubtotal * (discount / 100);
    const itemNet = itemSubtotal - itemDiscount;
    const itemVat = itemNet * (Math.max(0, item.vat_rate) / 100);
    return sum + itemVat;
  }, 0);
  
  const grandTotal = subtotalAfterDiscount + vatAmount;

  const handleHoldOrder = () => {
    if (cart.length === 0) return;
    setHeldOrders([...heldOrders, { id: `HOLD-${Date.now()}`, items: [...cart] }]);
    setCart([]);
    setDiscount(0);
  };

  const handleRestoreOrder = (id: string) => {
    const order = heldOrders.find(o => o.id === id);
    if (order) {
      setCart(order.items);
      setHeldOrders(heldOrders.filter(o => o.id !== id));
    }
  };

  const handleCheckout = async (method: 'Cash' | 'Mada') => {
    const invoiceNumber = `INV-${Date.now()}`;
    const timestamp = new Date().toISOString();
    
    const saleData = {
      total: grandTotal,
      vat: vatAmount,
      discount: discountAmount,
      paymentMethod: method,
      items: cart,
      invoiceNumber,
      customer
    };

    try {
      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(saleData)
      });
      const result = await res.json();

      if (result.success) {
        // Generate ZATCA QR
        const qrRes = await fetch('/api/zatca/qr', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sellerName: settings.sellerName,
            vatNumber: settings.vatNumber,
            timestamp,
            total: grandTotal.toFixed(2),
            vatTotal: vatAmount.toFixed(2)
          })
        });
        const qrData = await qrRes.json();
        
        setZatcaQR(qrData.qrCode);
        setLastSale({ ...saleData, timestamp });
        setShowReceipt(true);
        setCart([]);
        setDiscount(0);

        // Cloud Sync
        if (settings.cloudEnabled === 'true') {
          syncSaleToCloud({ ...saleData, timestamp });
        }
      }
    } catch (error) {
      console.error('Checkout failed', error);
    }
  };

  const filteredProducts = products.filter(p => 
    p.is_active === 1 && 
    (selectedCategory === 'all' || p.category_id === selectedCategory) &&
    (!showLowStockOnly || p.stock <= (p.critical_threshold || 10)) &&
    (
      p.name.toLowerCase().includes(search.toLowerCase()) || 
      p.barcode.includes(search)
    )
  );

  if (!currentUser) {
    return <Login onLogin={setCurrentUser} />;
  }

  return (
    <div className={`min-h-screen flex ${isDarkMode ? 'dark' : ''} bg-surface text-on-surface`}>
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed md:static inset-y-0 left-0 z-50 w-64 md:w-20 lg:w-64 border-r border-on-surface/10 flex flex-col glass transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'} bg-surface md:bg-transparent`}>
        <div className="p-6 flex items-center justify-between md:justify-start gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-on-primary shadow-lg">
              <Package size={24} />
            </div>
            <span className="font-bold text-xl md:hidden lg:block">Ordino-Retail</span>
          </div>
          <button className="md:hidden p-2" onClick={() => setIsSidebarOpen(false)}>
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 px-3 space-y-2 overflow-y-auto">
          {[
            { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
            { id: 'checkout', icon: ShoppingCart, label: 'Checkout' },
            { id: 'inventory', icon: Package, label: 'Inventory' },
            { id: 'expenses', icon: Banknote, label: 'Expenses' },
            { id: 'customers', icon: Users, label: 'Customers' },
            { id: 'reports', icon: BarChart2, label: 'Reports' },
            { id: 'history', icon: History, label: 'Sales History' },
            { id: 'settings', icon: SettingsIcon, label: 'Settings' },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id); setIsSidebarOpen(false); setShowMobileCart(false); }}
              className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all ${
                activeTab === item.id 
                  ? 'bg-primary-container text-on-primary-container' 
                  : 'hover:bg-on-surface/5'
              }`}
            >
              <item.icon size={24} />
              <span className="font-medium md:hidden lg:block">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4">
          <button 
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-on-surface/5 transition-all"
          >
            {isDarkMode ? <Sun size={24} /> : <Moon size={24} />}
            <span className="font-medium md:hidden lg:block">{isDarkMode ? 'Light Mode' : 'Dark Brown Mode'}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Mobile Header */}
        <div className="md:hidden flex items-center justify-between p-4 border-b border-on-surface/10 bg-surface z-10">
          <div className="flex items-center gap-3">
            <button onClick={() => setIsSidebarOpen(true)} className="p-2 -ml-2 hover:bg-on-surface/10 rounded-lg">
              <Menu size={24} />
            </button>
            <span className="font-bold text-xl">Ordino-Retail</span>
          </div>
          {activeTab === 'checkout' && (
            <button 
              onClick={() => setShowMobileCart(!showMobileCart)}
              className="relative p-2 hover:bg-on-surface/10 rounded-lg flex items-center gap-2"
            >
              {showMobileCart ? (
                <span className="font-bold text-sm">Products</span>
              ) : (
                <>
                  <ShoppingCart size={24} />
                  {cart.length > 0 && (
                    <span className="absolute top-0 right-0 w-5 h-5 bg-primary text-on-primary text-xs font-bold rounded-full flex items-center justify-center transform translate-x-1/4 -translate-y-1/4">
                      {cart.reduce((sum, item) => sum + item.quantity, 0)}
                    </span>
                  )}
                </>
              )}
            </button>
          )}
        </div>

        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {activeTab === 'dashboard' ? (
            <Dashboard />
          ) : activeTab === 'reports' ? (
          <Reports />
        ) : activeTab === 'checkout' ? (
          <>
            {/* Product Grid */}
            <div className={`flex-1 flex-col p-4 md:p-8 overflow-hidden ${showMobileCart ? 'hidden md:flex' : 'flex'}`}>
          <header className="flex flex-col gap-6 mb-8">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="w-full md:flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface/40" size={20} />
                <input 
                  type="text"
                  placeholder="Search products or scan barcode..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 rounded-2xl bg-on-surface/5 border-none focus:ring-2 focus:ring-primary/50 transition-all text-base md:text-lg"
                />
              </div>
              
              {/* Customer Selection in Header for better visibility */}
              <div className="flex items-center gap-2 w-full md:w-auto relative">
                <div className="relative flex-1 md:w-80">
                  <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface/40" size={18} />
                  <input 
                    type="text"
                    placeholder="Search customer by name, phone, or VAT..."
                    value={customer === 'Walk-in Customer' ? customerSearch : customer}
                    onFocus={() => {
                      setShowCustomerResults(true);
                      if (customer !== 'Walk-in Customer') {
                        setCustomerSearch('');
                        setCustomer('Walk-in Customer');
                      }
                    }}
                    onChange={(e) => {
                      setCustomerSearch(e.target.value);
                      setShowCustomerResults(true);
                    }}
                    className="w-full pl-12 pr-10 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all text-sm font-medium"
                  />
                  {customer !== 'Walk-in Customer' && (
                    <button 
                      onClick={() => {
                        setCustomer('Walk-in Customer');
                        setCustomerSearch('');
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-on-surface/10 rounded-full"
                    >
                      <X size={14} />
                    </button>
                  )}
                  
                  <AnimatePresence>
                    {showCustomerResults && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute top-full left-0 right-0 mt-2 bg-card border border-on-surface/10 rounded-2xl shadow-2xl z-[100] max-h-64 overflow-y-auto"
                      >
                        <button
                          onClick={() => {
                            setCustomer('Walk-in Customer');
                            setCustomerSearch('');
                            setShowCustomerResults(false);
                          }}
                          className="w-full text-left px-4 py-3 hover:bg-on-surface/5 border-b border-on-surface/5 flex items-center justify-between"
                        >
                          <span className="font-bold">Walk-in Customer</span>
                          {customer === 'Walk-in Customer' && <CheckCircle2 size={16} className="text-primary" />}
                        </button>
                        {customers
                          .filter(c => 
                            c.name.toLowerCase().includes(customerSearch.toLowerCase()) || 
                            c.phone.includes(customerSearch) ||
                            (c.vat_number && c.vat_number.includes(customerSearch))
                          )
                          .map(c => (
                            <button
                              key={c.id}
                              onClick={() => {
                                setCustomer(c.name);
                                setCustomerSearch('');
                                setShowCustomerResults(false);
                              }}
                              className="w-full text-left px-4 py-3 hover:bg-on-surface/5 flex flex-col gap-0.5"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-bold">{c.name}</span>
                                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${c.category === 'Business' ? 'bg-indigo-500/10 text-indigo-500' : 'bg-green-500/10 text-green-500'}`}>
                                  {c.category}
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-xs opacity-50">
                                <span>{c.phone}</span>
                                {c.vat_number && <span>VAT: {c.vat_number}</span>}
                              </div>
                            </button>
                          ))}
                        {customers.filter(c => 
                          c.name.toLowerCase().includes(customerSearch.toLowerCase()) || 
                          c.phone.includes(customerSearch) ||
                          (c.vat_number && c.vat_number.includes(customerSearch))
                        ).length === 0 && customerSearch && (
                          <div className="p-4 text-center opacity-50 text-sm">
                            No customers found
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <button 
                  onClick={() => setIsAddingCustomer(true)}
                  className="p-3 bg-primary/10 text-primary rounded-2xl hover:bg-primary/20 transition-all"
                  title="Add New Customer"
                >
                  <Plus size={20} />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3 overflow-x-auto pb-2 md:pb-0">
              <div className="flex items-center gap-2 px-4 py-2 bg-on-surface/5 rounded-full text-xs font-bold opacity-50 shrink-0">
                <Filter size={14} />
                Categories:
              </div>
              <button 
                onClick={() => setSelectedCategory('all')}
                className={`px-6 py-2.5 rounded-full transition-all font-bold whitespace-nowrap text-sm ${
                  selectedCategory === 'all' 
                    ? 'bg-primary text-on-primary shadow-lg shadow-primary/20' 
                    : 'bg-on-surface/5 hover:bg-on-surface/10'
                }`}
              >
                All Items
              </button>
              {categories.map(cat => (
                <button 
                  key={cat.id} 
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-6 py-2.5 rounded-full transition-all font-bold whitespace-nowrap text-sm ${
                    selectedCategory === cat.id 
                      ? 'bg-primary text-on-primary shadow-lg shadow-primary/20' 
                      : 'bg-on-surface/5 hover:bg-on-surface/10'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
              <div className="h-8 w-px bg-on-surface/10 mx-2 shrink-0" />
              <button 
                onClick={() => setShowLowStockOnly(!showLowStockOnly)}
                className={`px-6 py-2.5 rounded-full transition-all font-bold whitespace-nowrap text-sm flex items-center gap-2 ${
                  showLowStockOnly 
                    ? 'bg-red-500 text-white shadow-lg shadow-red-500/20' 
                    : 'bg-on-surface/5 hover:bg-on-surface/10'
                }`}
              >
                Low Stock
                {showLowStockOnly && <X size={14} />}
              </button>
            </div>
          </header>

          <div 
            className="flex-1 overflow-y-auto grid gap-3 pr-2 items-start content-start"
            style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))' }}
          >
            {filteredProducts.map(product => (
              <motion.button
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                whileTap={{ scale: 0.95 }}
                key={product.id}
                onClick={() => addToCart(product)}
                className="group relative flex flex-col items-center text-center bg-surface shadow-md rounded-2xl overflow-hidden hover:shadow-lg hover:ring-2 hover:ring-primary transition-all h-[240px]"
              >
                <div className="w-full h-[120px] shrink-0 overflow-hidden bg-on-surface/5 relative">
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-2 left-2 flex flex-col gap-1">
                    {product.is_service === 1 && (
                      <span className="bg-indigo-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider shadow-sm">Service</span>
                    )}
                    {product.age_restriction > 0 && (
                      <span className="bg-red-600 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider shadow-sm">{product.age_restriction}+</span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-center justify-between p-3 flex-1 w-full">
                  <h3 className="font-bold text-sm line-clamp-2 w-full leading-tight">{product.name}</h3>
                  <div className="flex flex-col items-center justify-end w-full mt-auto">
                    <span className="text-primary font-bold text-base">{product.price.toFixed(2)} SAR</span>
                    <span className="text-xs opacity-50 uppercase tracking-wider">{product.unit}</span>
                  </div>
                </div>
                <div className="absolute top-2 right-2 bg-primary/90 text-on-primary px-2 py-0.5 rounded-full text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                  Add
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Cart / Checkout Panel */}
        <aside className={`w-full md:w-[400px] border-l border-on-surface/10 flex-col glass ${showMobileCart ? 'flex' : 'hidden md:flex'}`}>
          <div className="p-4 md:p-6 border-bottom border-on-surface/10 flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <ShoppingCart size={24} />
                Current Order
              </h2>
              <div className="flex items-center gap-2">
                <button 
                  onClick={handleHoldOrder}
                  disabled={cart.length === 0}
                  className="px-3 py-1.5 text-sm font-bold bg-on-surface/10 rounded-lg hover:bg-on-surface/20 disabled:opacity-50 transition-all"
                >
                  Hold
                </button>
                <button 
                  onClick={() => { setCart([]); setDiscount(0); }}
                  className="p-2 hover:bg-red-500/10 text-red-500 rounded-xl transition-all"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 w-full relative">
                <div className="relative flex-1">
                  <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface/40" size={18} />
                  <input 
                    type="text"
                    placeholder="Search customer..."
                    value={customer === 'Walk-in Customer' ? customerSearch : customer}
                    onFocus={() => {
                      setShowCustomerResults(true);
                      if (customer !== 'Walk-in Customer') {
                        setCustomerSearch('');
                        setCustomer('Walk-in Customer');
                      }
                    }}
                    onChange={(e) => {
                      setCustomerSearch(e.target.value);
                      setShowCustomerResults(true);
                    }}
                    className="w-full pl-12 pr-10 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all text-sm font-medium"
                  />
                  {customer !== 'Walk-in Customer' && (
                    <button 
                      onClick={() => {
                        setCustomer('Walk-in Customer');
                        setCustomerSearch('');
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-on-surface/10 rounded-full"
                    >
                      <X size={14} />
                    </button>
                  )}
                  
                  <AnimatePresence>
                    {showCustomerResults && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute bottom-full left-0 right-0 mb-2 bg-card border border-on-surface/10 rounded-2xl shadow-2xl z-[100] max-h-64 overflow-y-auto"
                      >
                        <button
                          onClick={() => {
                            setCustomer('Walk-in Customer');
                            setCustomerSearch('');
                            setShowCustomerResults(false);
                          }}
                          className="w-full text-left px-4 py-3 hover:bg-on-surface/5 border-b border-on-surface/5 flex items-center justify-between"
                        >
                          <span className="font-bold">Walk-in Customer</span>
                          {customer === 'Walk-in Customer' && <CheckCircle2 size={16} className="text-primary" />}
                        </button>
                        {customers
                          .filter(c => 
                            c.name.toLowerCase().includes(customerSearch.toLowerCase()) || 
                            c.phone.includes(customerSearch) ||
                            (c.vat_number && c.vat_number.includes(customerSearch))
                          )
                          .map(c => (
                            <button
                              key={c.id}
                              onClick={() => {
                                setCustomer(c.name);
                                setCustomerSearch('');
                                setShowCustomerResults(false);
                              }}
                              className="w-full text-left px-4 py-3 hover:bg-on-surface/5 flex flex-col gap-0.5"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-bold">{c.name}</span>
                                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${c.category === 'Business' ? 'bg-indigo-500/10 text-indigo-500' : 'bg-green-500/10 text-green-500'}`}>
                                  {c.category}
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-xs opacity-50">
                                <span>{c.phone}</span>
                                {c.vat_number && <span>VAT: {c.vat_number}</span>}
                              </div>
                            </button>
                          ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <button 
                  onClick={() => setIsAddingCustomer(true)}
                  className="p-3 bg-primary/10 text-primary rounded-2xl hover:bg-primary/20 transition-all"
                  title="Add New Customer"
                >
                  <Plus size={20} />
                </button>
              </div>
              {customer !== 'Walk-in Customer' && (
                <div className="flex items-center gap-2 px-4 py-2 bg-amber-500/10 text-amber-600 rounded-xl text-xs font-bold self-start">
                  <Star size={14} fill="currentColor" />
                  {customers.find(c => c.name === customer)?.loyalty_points || 0} Loyalty Points
                </div>
              )}
            </div>
            {heldOrders.length > 0 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {heldOrders.map(order => (
                  <button 
                    key={order.id}
                    onClick={() => handleRestoreOrder(order.id)}
                    className="whitespace-nowrap px-3 py-1 bg-secondary-container text-on-secondary-container rounded-lg text-xs font-bold"
                  >
                    Restore {order.id.split('-')[1].slice(-4)}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <AnimatePresence mode="popLayout">
              {cart.map(item => (
                <motion.div
                  key={item.id}
                  initial={{ x: 20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: -20, opacity: 0 }}
                  className="flex items-center gap-4 p-3 rounded-2xl bg-card border border-on-surface/5"
                >
                  <img src={item.image} className="w-16 h-16 rounded-xl object-cover" referrerPolicy="no-referrer" />
                  <div className="flex-1">
                    <h4 className="font-bold">{item.name}</h4>
                    <p className="text-sm opacity-60">{(item.price * item.quantity).toFixed(2)} SAR</p>
                  </div>
                  <div className="flex items-center gap-2 bg-on-surface/5 rounded-xl p-1">
                    <button onClick={() => updateQuantity(item.id, -1)} className="p-1 hover:bg-primary/20 rounded-lg transition-all">
                      <Minus size={16} />
                    </button>
                    <span className="w-8 text-center font-bold">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, 1)} className="p-1 hover:bg-primary/20 rounded-lg transition-all">
                      <Plus size={16} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {cart.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center opacity-30 text-center p-8">
                <ShoppingCart size={64} className="mb-4" />
                <p className="text-xl font-medium">Your cart is empty</p>
                <p className="text-sm">Start adding products to create an order</p>
              </div>
            )}
          </div>

          <div className="p-6 bg-on-surface/5 rounded-t-[40px] space-y-4 shadow-2xl">
            <div className="space-y-2">
              <div className="flex justify-between opacity-60">
                <span>Subtotal</span>
                <span>{cartTotal.toFixed(2)} SAR</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="opacity-60">Discount</span>
                <div className="flex gap-1">
                  {[0, 5, 10, 15].map(d => (
                    <button 
                      key={d}
                      onClick={() => setDiscount(d)}
                      className={`px-2 py-1 rounded-md text-xs font-bold transition-all ${discount === d ? 'bg-primary text-on-primary' : 'bg-on-surface/10 hover:bg-on-surface/20'}`}
                    >
                      {d}%
                    </button>
                  ))}
                </div>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-500 text-sm">
                  <span>Discount Amount</span>
                  <span>-{discountAmount.toFixed(2)} SAR</span>
                </div>
              )}

              <div className="flex justify-between opacity-60">
                <span>VAT</span>
                <span>{vatAmount.toFixed(2)} SAR</span>
              </div>
              <div className="flex justify-between text-2xl font-bold pt-2 border-t border-on-surface/10">
                <span>Total</span>
                <span className="text-primary">{grandTotal.toFixed(2)} SAR</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <button 
                  disabled={cart.length === 0}
                  onClick={() => handleCheckout('Cash')}
                  className="flex flex-col items-center gap-2 p-4 rounded-3xl bg-secondary-container text-on-secondary-container hover:brightness-95 disabled:opacity-50 transition-all"
                >
                  <Banknote size={24} />
                  <span className="font-bold">Cash</span>
                </button>
                <div className="grid grid-cols-3 gap-1">
                  {[50, 100, 500].map(amt => (
                    <button 
                      key={amt}
                      disabled={cart.length === 0}
                      onClick={() => handleCheckout('Cash')}
                      className="py-1 text-xs font-bold bg-on-surface/10 rounded-lg hover:bg-on-surface/20 disabled:opacity-50"
                    >
                      {amt}
                    </button>
                  ))}
                </div>
              </div>
              <button 
                disabled={cart.length === 0}
                onClick={() => handleCheckout('Mada')}
                className="flex flex-col items-center justify-center gap-2 p-4 rounded-3xl bg-primary text-on-primary hover:brightness-110 disabled:opacity-50 transition-all shadow-lg shadow-primary/20 h-full"
              >
                <CreditCard size={24} />
                <span className="font-bold">Mada</span>
              </button>
            </div>
          </div>
        </aside>
        </>
        ) : activeTab === 'history' ? (
          <SalesHistory />
        ) : activeTab === 'settings' ? (
          <Settings />
        ) : activeTab === 'inventory' ? (
          <Inventory />
        ) : activeTab === 'expenses' ? (
          <Expenses />
        ) : activeTab === 'customers' ? (
          <Customers />
        ) : (
          <div className="flex-1 flex items-center justify-center opacity-50 p-4 text-center">
            <h2 className="text-xl md:text-2xl font-bold capitalize">{activeTab} Module (Coming Soon)</h2>
          </div>
        )}
        </div>
      </main>

      {/* Receipt Modal */}
      <AnimatePresence>
        {showReceipt && lastSale && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-card text-on-surface w-full max-w-md rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
              <div className="flex-1 overflow-y-auto bg-neutral-100 p-4 flex justify-center">
                <Receipt 
                  sale={lastSale} 
                  sellerName={settings.sellerName} 
                  vatNumber={settings.vatNumber} 
                  address="Riyadh, Saudi Arabia" 
                />
              </div>

              <div className="p-4 bg-card border-t border-on-surface/10 flex gap-4">
                <button 
                  onClick={() => setShowReceipt(false)}
                  className="flex-1 py-3 rounded-xl bg-neutral-100 font-bold hover:bg-neutral-200 transition-all"
                >
                  Close
                </button>
                <button 
                  onClick={() => window.print()}
                  className="flex-1 py-3 rounded-xl bg-black text-white font-bold flex items-center justify-center gap-2 hover:brightness-110 transition-all"
                >
                  <Printer size={20} />
                  Print
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Add Customer Modal */}
      <AnimatePresence>
        {isAddingCustomer && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-card text-on-surface w-full max-w-2xl rounded-[40px] overflow-hidden shadow-2xl flex flex-col border border-on-surface/10"
            >
              <div className="p-8 border-b border-on-surface/10 flex justify-between items-center bg-on-surface/5">
                <div>
                  <h3 className="text-2xl font-bold">Quick Add Customer</h3>
                  <p className="text-sm opacity-50">Fill in ZATCA compliant details</p>
                </div>
                <button onClick={() => setIsAddingCustomer(false)} className="p-3 hover:bg-on-surface/10 rounded-full transition-all">
                  <Plus size={24} className="rotate-45" />
                </button>
              </div>
              
              <div className="p-8 overflow-y-auto max-h-[70vh]">
                <CustomerForm 
                  onSubmit={handleAddCustomer}
                  onCancel={() => setIsAddingCustomer(false)}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
