import React, { useState, useEffect } from 'react';
import { 
  Save, 
  Building2, 
  Receipt, 
  Package, 
  Users as UsersIcon, 
  Shield, 
  Plus, 
  Trash2, 
  UserPlus,
  Key,
  Hash,
  Settings as SettingsIcon,
  AlertCircle,
  Cloud,
  CloudOff,
  RefreshCw,
  Globe,
  MapPin,
  Phone,
  Mail,
  Image as ImageIcon,
  CheckCircle2,
  XCircle,
  ChevronRight,
  Store
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Branch, StoreSettings } from '../types';

interface User {
  id: number;
  username: string;
  role: string;
  full_name: string;
  pin_code: string;
  created_at: string;
}

export default function Settings() {
  const [activeSubTab, setActiveSubTab] = useState<'general' | 'branches' | 'stock' | 'users' | 'cloud' | 'taxation'>('general');
  const [sellerNameEn, setSellerNameEn] = useState('');
  const [sellerNameAr, setSellerNameAr] = useState('');
  const [vatNumber, setVatNumber] = useState('');
  const [buildingNumber, setBuildingNumber] = useState('');
  const [streetName, setStreetName] = useState('');
  const [district, setDistrict] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [crNumber, setCrNumber] = useState('');
  const [storeLogoUrl, setStoreLogoUrl] = useState('');
  const [twitter, setTwitter] = useState('');
  const [instagram, setInstagram] = useState('');
  const [website, setWebsite] = useState('');
  
  const [showPhoneOnReceipt, setShowPhoneOnReceipt] = useState(true);
  const [showEmailOnReceipt, setShowEmailOnReceipt] = useState(true);
  const [showLogoOnReceipt, setShowLogoOnReceipt] = useState(true);
  const [showSocialOnReceipt, setShowSocialOnReceipt] = useState(true);

  const [branches, setBranches] = useState<Branch[]>([]);
  const [activeBranchId, setActiveBranchId] = useState<string>('');
  const [isAddingBranch, setIsAddingBranch] = useState(false);
  const [branchFormData, setBranchFormData] = useState<Partial<Branch>>({
    name: '',
    building_number: '',
    street_name: '',
    district: '',
    city: '',
    postal_code: '',
    cr_number: '',
    phone: '',
    email: ''
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Stock Settings
  const [stockSettings, setStockSettings] = useState({
    globalCriticalThreshold: '10',
    notifyLowStock: 'true',
    autoArchiveExpired: 'false'
  });

  // User Management
  const [users, setUsers] = useState<User[]>([]);
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [userFormData, setUserFormData] = useState({
    username: '',
    password: '',
    pin_code: '',
    role: 'cashier',
    full_name: ''
  });

  // Cloud Settings
  const [cloudSettings, setCloudSettings] = useState({
    enabled: 'false',
    lastSync: 'Never',
    autoSync: 'true'
  });

  // Taxation Settings
  const [vatRates, setVatRates] = useState<{name: string, rate: number}[]>([]);
  const [newVatRate, setNewVatRate] = useState({ name: '', rate: 0 });

  useEffect(() => {
    fetch('/api/settings')
      .then(res => res.json())
      .then(data => {
        setSellerNameEn(data.sellerName || '');
        setSellerNameAr(data.sellerNameAr || '');
        setVatNumber(data.vatNumber || '');
        setBuildingNumber(data.buildingNumber || '');
        setStreetName(data.streetName || '');
        setDistrict(data.district || '');
        setCity(data.city || '');
        setPostalCode(data.postalCode || '');
        setCrNumber(data.crNumber || '');
        setStoreLogoUrl(data.storeLogoUrl || '');
        setTwitter(data.twitter || '');
        setInstagram(data.instagram || '');
        setWebsite(data.website || '');
        setShowPhoneOnReceipt(data.showPhoneOnReceipt === 'true');
        setShowEmailOnReceipt(data.showEmailOnReceipt === 'true');
        setShowLogoOnReceipt(data.showLogoOnReceipt === 'true');
        setShowSocialOnReceipt(data.showSocialOnReceipt === 'true');
        setActiveBranchId(data.activeBranchId || '');

        setVatRates(data.vatRates ? JSON.parse(data.vatRates) : [
          { name: 'Standard Rate', rate: 15 },
          { name: 'Reduced Rate', rate: 5 },
          { name: 'Zero Rated', rate: 0 },
          { name: 'Exempt', rate: -1 }
        ]);
        setStockSettings({
          globalCriticalThreshold: data.globalCriticalThreshold || '10',
          notifyLowStock: data.notifyLowStock || 'true',
          autoArchiveExpired: data.autoArchiveExpired || 'false'
        });
        setCloudSettings({
          enabled: data.cloudEnabled || 'false',
          lastSync: data.lastSync || 'Never',
          autoSync: data.autoSync || 'true'
        });
      });
    
    fetchUsers();
    fetchBranches();
  }, []);

  const fetchUsers = () => {
    fetch('/api/users')
      .then(res => res.json())
      .then(setUsers);
  };

  const fetchBranches = () => {
    fetch('/api/branches')
      .then(res => res.json())
      .then(setBranches);
  };

  const handleSaveTaxation = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vatRates: JSON.stringify(vatRates) })
      });
      if (res.ok) setMessage('Taxation settings saved!');
      else setMessage('Failed to save settings.');
    } catch (error) {
      setMessage('Error saving settings.');
    }
    setLoading(false);
  };

  const addVatRate = () => {
    if (!newVatRate.name) return;
    setVatRates([...vatRates, newVatRate]);
    setNewVatRate({ name: '', rate: 0 });
  };

  const removeVatRate = (index: number) => {
    setVatRates(vatRates.filter((_, i) => i !== index));
  };

  const handleSaveGeneral = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          sellerName: sellerNameEn, 
          sellerNameAr,
          vatNumber,
          buildingNumber,
          streetName,
          district,
          city,
          postalCode,
          crNumber,
          storeLogoUrl,
          twitter,
          instagram,
          website,
          showPhoneOnReceipt: String(showPhoneOnReceipt),
          showEmailOnReceipt: String(showEmailOnReceipt),
          showLogoOnReceipt: String(showLogoOnReceipt),
          showSocialOnReceipt: String(showSocialOnReceipt),
          activeBranchId
        })
      });
      if (res.ok) setMessage('Store profile saved!');
      else setMessage('Failed to save settings.');
    } catch (error) {
      setMessage('Error saving settings.');
    }
    setLoading(false);
  };

  const handleAddBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/branches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(branchFormData)
      });
      if (res.ok) {
        setIsAddingBranch(false);
        setBranchFormData({
          name: '', building_number: '', street_name: '', district: '', 
          city: '', postal_code: '', cr_number: '', phone: '', email: ''
        });
        fetchBranches();
      }
    } catch (error) {
      console.error('Failed to add branch');
    }
  };

  const handleSelectBranch = (branch: Branch) => {
    setActiveBranchId(String(branch.id));
    setBuildingNumber(branch.building_number);
    setStreetName(branch.street_name);
    setDistrict(branch.district);
    setCity(branch.city);
    setPostalCode(branch.postal_code);
    setCrNumber(branch.cr_number);
    // Auto-save active branch
    fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        activeBranchId: String(branch.id),
        buildingNumber: branch.building_number,
        streetName: branch.street_name,
        district: branch.district,
        city: branch.city,
        postalCode: branch.postal_code,
        crNumber: branch.cr_number
      })
    });
  };

  const isZatcaCompliant = 
    sellerNameEn.length > 0 && 
    sellerNameAr.length > 0 && 
    vatNumber.length === 15 && 
    vatNumber.startsWith('3') && 
    vatNumber.endsWith('3') &&
    buildingNumber.length > 0 &&
    district.length > 0 &&
    city.length > 0;

  const handleSaveStock = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(stockSettings)
      });
      if (res.ok) setMessage('Stock settings saved!');
      else setMessage('Failed to save settings.');
    } catch (error) {
      setMessage('Error saving settings.');
    }
    setLoading(false);
  };

  const handleSaveCloud = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cloudEnabled: cloudSettings.enabled,
          autoSync: cloudSettings.autoSync
        })
      });
      if (res.ok) setMessage('Cloud settings saved!');
      else setMessage('Failed to save settings.');
    } catch (error) {
      setMessage('Error saving settings.');
    }
    setLoading(false);
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userFormData)
      });
      if (res.ok) {
        setIsAddingUser(false);
        setUserFormData({ username: '', password: '', role: 'cashier', full_name: '' });
        fetchUsers();
      }
    } catch (error) {
      console.error('Failed to add user');
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      const res = await fetch(`/api/users/${id}`, { method: 'DELETE' });
      if (res.ok) fetchUsers();
    } catch (error) {
      console.error('Failed to delete user');
    }
  };

  const handleSyncNow = async () => {
    setLoading(true);
    setMessage('Syncing data to cloud...');
    try {
      // Fetch all products
      const pRes = await fetch('/api/products');
      const products = await pRes.json();
      
      // Fetch all sales
      const sRes = await fetch('/api/sales/history');
      const sales = await sRes.json();

      const { syncProductToCloud, syncSaleToCloud } = await import('../services/cloudSync');

      // Sync products
      for (const product of products) {
        await syncProductToCloud(product);
      }

      // Sync sales
      for (const sale of sales) {
        // Fetch full sale details for items
        const detailRes = await fetch(`/api/sales/${sale.id}`);
        const fullSale = await detailRes.json();
        await syncSaleToCloud(fullSale);
      }

      const now = new Date().toLocaleString();
      setCloudSettings(prev => ({ ...prev, lastSync: now }));
      await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lastSync: now })
      });

      setMessage('Cloud sync completed successfully!');
    } catch (error) {
      console.error('Sync failed', error);
      setMessage('Cloud sync failed. Check connection.');
    }
    setLoading(false);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-surface overflow-hidden">
      {/* Settings Navigation */}
      <div className="p-4 md:p-8 border-b border-on-surface/10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-3xl font-bold flex items-center gap-3">
              <SettingsIcon size={32} className="text-primary" />
              System Configuration
            </h2>
            <p className="text-on-surface/60 mt-1">Manage your store, stock, and staff</p>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-4 -mb-2">
          {[
            { id: 'general', label: 'Store Profile', icon: Store },
            { id: 'branches', label: 'Branches', icon: MapPin },
            { id: 'stock', label: 'Stock Control', icon: Package },
            { id: 'users', label: 'User Management', icon: UsersIcon },
            { id: 'cloud', label: 'Cloud Sync', icon: Cloud },
            { id: 'taxation', label: 'Taxation', icon: Receipt },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => { setActiveSubTab(tab.id as any); setMessage(''); }}
              className={`flex items-center gap-2 px-4 md:px-6 py-2.5 md:py-3 rounded-2xl font-bold transition-all whitespace-nowrap shrink-0 ${
                activeSubTab === tab.id 
                  ? 'bg-primary text-on-primary shadow-lg shadow-primary/20' 
                  : 'bg-on-surface/5 hover:bg-on-surface/10'
              }`}
            >
              <tab.icon size={20} />
              <span className="text-sm md:text-base">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <AnimatePresence mode="wait">
            {activeSubTab === 'general' && (
              <motion.div
                key="general"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-8"
              >
                <div className="lg:col-span-2 space-y-6">
                  <form onSubmit={handleSaveGeneral} className="bg-card rounded-[32px] shadow-sm border border-on-surface/10 p-8 space-y-8">
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xl font-bold flex items-center gap-3">
                          <Building2 size={24} className="text-primary" />
                          Business Identity
                        </h3>
                        <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${isZatcaCompliant ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'}`}>
                          {isZatcaCompliant ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                          {isZatcaCompliant ? 'ZATCA Compliant' : 'Compliance Pending'}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-sm font-bold ml-1 opacity-70">Seller Legal Name (EN)</label>
                          <input 
                            type="text" 
                            value={sellerNameEn}
                            onChange={e => setSellerNameEn(e.target.value)}
                            className="w-full px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
                            placeholder="English Name"
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-bold ml-1 opacity-70 text-right block">الاسم القانوني للبائع (AR)</label>
                          <input 
                            type="text" 
                            dir="rtl"
                            value={sellerNameAr}
                            onChange={e => setSellerNameAr(e.target.value)}
                            className="w-full px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all font-arabic"
                            placeholder="الاسم بالعربي"
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-bold ml-1 opacity-70">VAT Registration Number</label>
                          <div className="flex gap-2">
                            <input 
                              type="text" 
                              maxLength={15}
                              value={vatNumber}
                              onChange={e => setVatNumber(e.target.value.replace(/\D/g, ''))}
                              className={`flex-1 px-5 py-3 rounded-2xl bg-on-surface/5 border focus:ring-2 transition-all ${vatNumber.length === 15 && vatNumber.startsWith('3') && vatNumber.endsWith('3') ? 'border-green-500/50 focus:ring-green-500/20' : 'border-on-surface/10 focus:ring-primary/50'}`}
                              placeholder="3xxxxxxxxxxxxxx3"
                              required
                            />
                            <button 
                              type="button"
                              onClick={() => {
                                if (vatNumber.length === 15) {
                                  setMessage('Verifying VAT number with ZATCA...');
                                  setTimeout(() => setMessage('VAT Number verified successfully (GAZT/ZATCA Simulation)'), 1500);
                                }
                              }}
                              className="px-4 bg-on-surface/5 border border-on-surface/10 rounded-2xl hover:bg-on-surface/10 transition-all text-xs font-bold"
                            >
                              Verify
                            </button>
                          </div>
                          <p className="text-[10px] opacity-50 ml-1">Must be 15 digits, starting and ending with 3.</p>
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-bold ml-1 opacity-70">CR Number</label>
                          <input 
                            type="text" 
                            value={crNumber}
                            onChange={e => setCrNumber(e.target.value)}
                            className="w-full px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
                            placeholder="Commercial Registration"
                          />
                        </div>
                      </div>

                      <div className="pt-4 space-y-4">
                        <h4 className="text-sm font-bold opacity-50 uppercase tracking-wider flex items-center gap-2">
                          <MapPin size={14} />
                          National Address (Registered)
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold ml-1 opacity-50 uppercase">Building No.</label>
                            <input 
                              type="text" 
                              value={buildingNumber}
                              onChange={e => setBuildingNumber(e.target.value)}
                              className="w-full px-4 py-2 rounded-xl bg-on-surface/5 border border-on-surface/10 text-sm"
                              placeholder="1234"
                            />
                          </div>
                          <div className="space-y-1 col-span-2">
                            <label className="text-[10px] font-bold ml-1 opacity-50 uppercase">Street</label>
                            <input 
                              type="text" 
                              value={streetName}
                              onChange={e => setStreetName(e.target.value)}
                              className="w-full px-4 py-2 rounded-xl bg-on-surface/5 border border-on-surface/10 text-sm"
                              placeholder="King Fahd Road"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold ml-1 opacity-50 uppercase">District</label>
                            <input 
                              type="text" 
                              value={district}
                              onChange={e => setDistrict(e.target.value)}
                              className="w-full px-4 py-2 rounded-xl bg-on-surface/5 border border-on-surface/10 text-sm"
                              placeholder="Al Olaya"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold ml-1 opacity-50 uppercase">City</label>
                            <input 
                              type="text" 
                              value={city}
                              onChange={e => setCity(e.target.value)}
                              className="w-full px-4 py-2 rounded-xl bg-on-surface/5 border border-on-surface/10 text-sm"
                              placeholder="Riyadh"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold ml-1 opacity-50 uppercase">Postal Code</label>
                            <input 
                              type="text" 
                              value={postalCode}
                              onChange={e => setPostalCode(e.target.value)}
                              className="w-full px-4 py-2 rounded-xl bg-on-surface/5 border border-on-surface/10 text-sm"
                              placeholder="12211"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 space-y-4">
                        <h4 className="text-sm font-bold opacity-50 uppercase tracking-wider flex items-center gap-2">
                          <Globe size={14} />
                          Social Media & Web
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold ml-1 opacity-50 uppercase">Twitter / X</label>
                            <input 
                              type="text" 
                              value={twitter}
                              onChange={e => setTwitter(e.target.value)}
                              className="w-full px-4 py-2 rounded-xl bg-on-surface/5 border border-on-surface/10 text-sm"
                              placeholder="@username"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold ml-1 opacity-50 uppercase">Instagram</label>
                            <input 
                              type="text" 
                              value={instagram}
                              onChange={e => setInstagram(e.target.value)}
                              className="w-full px-4 py-2 rounded-xl bg-on-surface/5 border border-on-surface/10 text-sm"
                              placeholder="@username"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold ml-1 opacity-50 uppercase">Website</label>
                            <input 
                              type="text" 
                              value={website}
                              onChange={e => setWebsite(e.target.value)}
                              className="w-full px-4 py-2 rounded-xl bg-on-surface/5 border border-on-surface/10 text-sm"
                              placeholder="www.example.com"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 space-y-4">
                        <h4 className="text-sm font-bold opacity-50 uppercase tracking-wider flex items-center gap-2">
                          <ImageIcon size={14} />
                          Branding & Display
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-sm font-bold ml-1 opacity-70">Logo URL</label>
                            <input 
                              type="text" 
                              value={storeLogoUrl}
                              onChange={e => setStoreLogoUrl(e.target.value)}
                              className="w-full px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all text-sm"
                              placeholder="https://example.com/logo.png"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            {[
                              { label: 'Show Logo', state: showLogoOnReceipt, setter: setShowLogoOnReceipt },
                              { label: 'Show Phone', state: showPhoneOnReceipt, setter: setShowPhoneOnReceipt },
                              { label: 'Show Email', state: showEmailOnReceipt, setter: setShowEmailOnReceipt },
                              { label: 'Show Social', state: showSocialOnReceipt, setter: setShowSocialOnReceipt },
                            ].map(toggle => (
                              <button
                                key={toggle.label}
                                type="button"
                                onClick={() => toggle.setter(!toggle.state)}
                                className={`flex items-center justify-between p-3 rounded-xl border transition-all ${toggle.state ? 'bg-primary/5 border-primary/20 text-primary' : 'bg-on-surface/5 border-on-surface/10 opacity-50'}`}
                              >
                                <span className="text-[10px] font-bold uppercase">{toggle.label}</span>
                                <div className={`w-6 h-3.5 rounded-full p-0.5 transition-colors ${toggle.state ? 'bg-primary' : 'bg-on-surface/20'}`}>
                                  <div className={`w-2.5 h-2.5 bg-white rounded-full transition-transform ${toggle.state ? 'translate-x-2.5' : 'translate-x-0'}`} />
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-6 border-t border-on-surface/10 flex justify-end">
                      <button 
                        type="submit"
                        disabled={loading}
                        className="flex items-center gap-2 px-8 py-4 bg-primary text-on-primary rounded-2xl font-bold hover:brightness-110 transition-all disabled:opacity-50 shadow-xl shadow-primary/20"
                      >
                        <Save size={20} />
                        {loading ? 'Saving...' : 'Save Store Profile'}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Live Preview */}
                <div className="lg:col-span-1">
                  <div className="sticky top-8 space-y-4">
                    <h3 className="text-sm font-bold opacity-50 uppercase tracking-widest ml-4">Receipt Live Preview</h3>
                    <div className="bg-white text-black p-6 shadow-2xl rounded-sm font-mono text-[10px] leading-tight w-full max-w-[300px] mx-auto border-t-8 border-primary relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-1 bg-primary text-on-primary text-[8px] font-bold uppercase">Thermal 80mm</div>
                      
                      <div className="text-center space-y-2 mb-4">
                        {showLogoOnReceipt && storeLogoUrl && (
                          <img src={storeLogoUrl} alt="Logo" className="h-12 mx-auto mb-2 object-contain" />
                        )}
                        <p className="text-sm font-bold uppercase">{sellerNameEn || 'STORE NAME'}</p>
                        <p className="font-arabic text-xs">{sellerNameAr || 'اسم المتجر'}</p>
                        <div className="text-[8px] opacity-70">
                          <p>{streetName || 'Street Name'}, {district || 'District'}</p>
                          <p>{city || 'City'}, {postalCode || 'Postal Code'}</p>
                          <p>Building: {buildingNumber || '—'}</p>
                        </div>
                      </div>

                      <div className="border-y border-dashed border-black/20 py-2 my-2 space-y-1">
                        <div className="flex justify-between">
                          <span>VAT NO:</span>
                          <span className="font-bold">{vatNumber || '—'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>CR NO:</span>
                          <span>{crNumber || '—'}</span>
                        </div>
                        {showPhoneOnReceipt && (
                          <div className="flex justify-between">
                            <span>TEL:</span>
                            <span>+966 12 345 6789</span>
                          </div>
                        )}
                      </div>

                      <div className="space-y-1 mb-4">
                        <div className="flex justify-between font-bold border-b border-black/10 pb-1 mb-1">
                          <span>ITEM</span>
                          <div className="flex gap-4">
                            <span>QTY</span>
                            <span>TOTAL</span>
                          </div>
                        </div>
                        <div className="flex justify-between">
                          <span>Sample Product A</span>
                          <div className="flex gap-4">
                            <span>1.0</span>
                            <span>15.00</span>
                          </div>
                        </div>
                        <div className="flex justify-between">
                          <span>Sample Product B</span>
                          <div className="flex gap-4">
                            <span>2.0</span>
                            <span>30.00</span>
                          </div>
                        </div>
                      </div>

                      <div className="border-t border-dashed border-black/20 pt-2 space-y-1">
                        <div className="flex justify-between">
                          <span>SUBTOTAL</span>
                          <span>39.13</span>
                        </div>
                        <div className="flex justify-between">
                          <span>VAT (15%)</span>
                          <span>5.87</span>
                        </div>
                        <div className="flex justify-between text-sm font-bold">
                          <span>TOTAL</span>
                          <span>45.00 SAR</span>
                        </div>
                      </div>

                      <div className="mt-6 flex flex-col items-center gap-2">
                        <div className="w-24 h-24 bg-black/5 flex items-center justify-center border border-black/10">
                          <Globe size={40} className="opacity-20" />
                        </div>
                        <p className="text-[8px] opacity-50">ZATCA Compliant E-Invoice</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeSubTab === 'branches' && (
              <motion.div
                key="branches"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div className="bg-card rounded-[32px] shadow-sm border border-on-surface/10 overflow-hidden">
                  <div className="p-8 border-b border-on-surface/10 flex justify-between items-center">
                    <h3 className="text-xl font-bold flex items-center gap-3">
                      <MapPin size={24} className="text-primary" />
                      Branch Management
                    </h3>
                    <button 
                      onClick={() => setIsAddingBranch(true)}
                      className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-xl font-bold hover:brightness-110 transition-all"
                    >
                      <Plus size={18} />
                      Add Branch
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-8">
                    {branches.map(branch => (
                      <div 
                        key={branch.id} 
                        className={`p-6 rounded-3xl border transition-all cursor-pointer relative overflow-hidden group ${activeBranchId === String(branch.id) ? 'bg-primary/5 border-primary shadow-lg' : 'bg-on-surface/5 border-on-surface/10 hover:border-primary/50'}`}
                        onClick={() => handleSelectBranch(branch)}
                      >
                        {activeBranchId === String(branch.id) && (
                          <div className="absolute top-0 right-0 p-2 bg-primary text-on-primary rounded-bl-xl">
                            <CheckCircle2 size={16} />
                          </div>
                        )}
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h4 className="font-bold text-lg">{branch.name}</h4>
                            <p className="text-xs opacity-50">CR: {branch.cr_number}</p>
                          </div>
                          <Store size={24} className={activeBranchId === String(branch.id) ? 'text-primary' : 'opacity-20'} />
                        </div>
                        <div className="space-y-2 text-sm opacity-70">
                          <p className="flex items-center gap-2"><MapPin size={14} /> {branch.city}, {branch.district}</p>
                          <p className="flex items-center gap-2"><Phone size={14} /> {branch.phone || '—'}</p>
                        </div>
                        <div className="mt-4 pt-4 border-t border-on-surface/10 flex justify-between items-center">
                          <span className="text-[10px] font-bold uppercase tracking-widest opacity-50">
                            {activeBranchId === String(branch.id) ? 'Active Profile' : 'Select to Activate'}
                          </span>
                          <ChevronRight size={16} className={`transition-transform ${activeBranchId === String(branch.id) ? 'translate-x-0' : '-translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'}`} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeSubTab === 'stock' && (
              <motion.div
                key="stock"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <form onSubmit={handleSaveStock} className="bg-card rounded-[32px] shadow-sm border border-on-surface/10 p-8 space-y-8">
                  <div className="space-y-6">
                    <h3 className="text-xl font-bold flex items-center gap-3">
                      <Package size={24} className="text-primary" />
                      Stock Control Module
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-sm font-bold ml-1 opacity-70">Global Critical Threshold</label>
                          <input 
                            type="number" 
                            value={stockSettings.globalCriticalThreshold}
                            onChange={e => setStockSettings({...stockSettings, globalCriticalThreshold: e.target.value})}
                            className="w-full px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
                            required
                          />
                          <p className="text-xs opacity-50 ml-1">Default threshold for low stock alerts if not set per product.</p>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-on-surface/5 rounded-2xl border border-on-surface/10">
                          <div>
                            <p className="font-bold">Low Stock Notifications</p>
                            <p className="text-xs opacity-50">Show alerts on dashboard</p>
                          </div>
                          <button 
                            type="button"
                            onClick={() => setStockSettings({...stockSettings, notifyLowStock: stockSettings.notifyLowStock === 'true' ? 'false' : 'true'})}
                            className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 flex items-center ${stockSettings.notifyLowStock === 'true' ? 'bg-primary' : 'bg-on-surface/20'}`}
                          >
                            <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300 ${stockSettings.notifyLowStock === 'true' ? 'translate-x-6' : 'translate-x-0'}`} />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-on-surface/5 rounded-2xl border border-on-surface/10">
                          <div>
                            <p className="font-bold">Auto-Archive Expired</p>
                            <p className="text-xs opacity-50">Automatically hide expired items</p>
                          </div>
                          <button 
                            type="button"
                            onClick={() => setStockSettings({...stockSettings, autoArchiveExpired: stockSettings.autoArchiveExpired === 'true' ? 'false' : 'true'})}
                            className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 flex items-center ${stockSettings.autoArchiveExpired === 'true' ? 'bg-primary' : 'bg-on-surface/20'}`}
                          >
                            <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300 ${stockSettings.autoArchiveExpired === 'true' ? 'translate-x-6' : 'translate-x-0'}`} />
                          </button>
                        </div>

                        <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex gap-3 text-amber-700">
                          <AlertCircle size={20} className="shrink-0" />
                          <p className="text-xs leading-relaxed">
                            Stock control settings affect how the system monitors your inventory. 
                            Changes here will update the dashboard alerts in real-time.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-on-surface/10 flex justify-end">
                    <button 
                      type="submit"
                      disabled={loading}
                      className="flex items-center gap-2 px-8 py-4 bg-primary text-on-primary rounded-2xl font-bold hover:brightness-110 transition-all disabled:opacity-50 shadow-xl shadow-primary/20"
                    >
                      <Save size={20} />
                      {loading ? 'Saving...' : 'Update Stock Config'}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {activeSubTab === 'users' && (
              <motion.div
                key="users"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div className="bg-card rounded-[32px] shadow-sm border border-on-surface/10 overflow-hidden">
                  <div className="p-8 border-b border-on-surface/10 flex justify-between items-center">
                    <h3 className="text-xl font-bold flex items-center gap-3">
                      <UsersIcon size={24} className="text-primary" />
                      Staff & Permissions
                    </h3>
                    <button 
                      onClick={() => setIsAddingUser(true)}
                      className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-xl font-bold hover:brightness-110 transition-all"
                    >
                      <UserPlus size={18} />
                      Add User
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-on-surface/5">
                        <tr>
                          <th className="p-6 font-bold uppercase tracking-widest text-[10px] opacity-50">User</th>
                          <th className="p-6 font-bold uppercase tracking-widest text-[10px] opacity-50">Role</th>
                          <th className="p-6 font-bold uppercase tracking-widest text-[10px] opacity-50">PIN</th>
                          <th className="p-6 font-bold uppercase tracking-widest text-[10px] opacity-50">Joined</th>
                          <th className="p-6 font-bold uppercase tracking-widest text-[10px] opacity-50 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-on-surface/5">
                        {users.map(user => (
                          <tr key={user.id} className="hover:bg-on-surface/5 transition-colors">
                            <td className="p-6">
                              <div>
                                <p className="font-bold">{user.full_name}</p>
                                <p className="text-xs opacity-50">@{user.username}</p>
                              </div>
                            </td>
                            <td className="p-6">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                user.role === 'admin' ? 'bg-red-500/10 text-red-500 border border-red-500/20' :
                                user.role === 'manager' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                                'bg-green-500/10 text-green-500 border border-green-500/20'
                              }`}>
                                {user.role}
                              </span>
                            </td>
                            <td className="p-6 text-sm font-mono opacity-50">
                              {user.pin_code || '—'}
                            </td>
                            <td className="p-6 text-sm opacity-50">
                              {new Date(user.created_at).toLocaleDateString()}
                            </td>
                            <td className="p-6 text-right">
                              <button 
                                onClick={() => handleDeleteUser(user.id)}
                                disabled={user.username === 'admin'}
                                className="p-2 text-red-500 hover:bg-red-500/10 rounded-xl transition-all disabled:opacity-30"
                              >
                                <Trash2 size={18} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {activeSubTab === 'cloud' && (
              <motion.div
                key="cloud"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <form onSubmit={handleSaveCloud} className="bg-card rounded-[32px] shadow-sm border border-on-surface/10 p-8 space-y-8">
                  <div className="space-y-6">
                    <div className="flex justify-between items-start">
                      <h3 className="text-xl font-bold flex items-center gap-3">
                        <Cloud size={24} className="text-primary" />
                        Cloud Synchronization
                      </h3>
                      <div className={`px-4 py-1 rounded-full text-xs font-bold flex items-center gap-2 ${cloudSettings.enabled === 'true' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                        {cloudSettings.enabled === 'true' ? <Cloud size={14} /> : <CloudOff size={14} />}
                        {cloudSettings.enabled === 'true' ? 'Connected' : 'Disconnected'}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-on-surface/5 rounded-2xl border border-on-surface/10">
                          <div>
                            <p className="font-bold">Enable Cloud Sync</p>
                            <p className="text-xs opacity-50">Sync sales & inventory to cloud</p>
                          </div>
                          <button 
                            type="button"
                            onClick={() => setCloudSettings({...cloudSettings, enabled: cloudSettings.enabled === 'true' ? 'false' : 'true'})}
                            className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 flex items-center ${cloudSettings.enabled === 'true' ? 'bg-primary' : 'bg-on-surface/20'}`}
                          >
                            <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300 ${cloudSettings.enabled === 'true' ? 'translate-x-6' : 'translate-x-0'}`} />
                          </button>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-on-surface/5 rounded-2xl border border-on-surface/10">
                          <div>
                            <p className="font-bold">Real-time Auto-sync</p>
                            <p className="text-xs opacity-50">Sync immediately after each sale</p>
                          </div>
                          <button 
                            type="button"
                            onClick={() => setCloudSettings({...cloudSettings, autoSync: cloudSettings.autoSync === 'true' ? 'false' : 'true'})}
                            className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 flex items-center ${cloudSettings.autoSync === 'true' ? 'bg-primary' : 'bg-on-surface/20'}`}
                          >
                            <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300 ${cloudSettings.autoSync === 'true' ? 'translate-x-6' : 'translate-x-0'}`} />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="p-6 bg-primary/5 rounded-3xl border border-primary/10">
                          <p className="text-sm font-bold mb-2">Sync Status</p>
                          <div className="space-y-3">
                            <div className="flex justify-between text-xs">
                              <span className="opacity-60">Last Successful Sync</span>
                              <span className="font-mono">{cloudSettings.lastSync}</span>
                            </div>
                            <div className="flex justify-between text-xs">
                              <span className="opacity-60">Pending Items</span>
                              <span className="font-mono">0</span>
                            </div>
                            <button 
                              type="button"
                              onClick={handleSyncNow}
                              disabled={loading || cloudSettings.enabled === 'false'}
                              className="w-full mt-2 py-2 bg-primary/10 text-primary rounded-xl text-xs font-bold flex items-center justify-center gap-2 hover:bg-primary/20 transition-all disabled:opacity-50"
                            >
                              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                              {loading ? 'Syncing...' : 'Sync Now'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-on-surface/10 flex justify-end">
                    <button 
                      type="submit"
                      disabled={loading}
                      className="flex items-center gap-2 px-8 py-4 bg-primary text-on-primary rounded-2xl font-bold hover:brightness-110 transition-all disabled:opacity-50 shadow-xl shadow-primary/20"
                    >
                      <Save size={20} />
                      {loading ? 'Saving...' : 'Save Cloud Config'}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
            {activeSubTab === 'taxation' && (
              <motion.div
                key="taxation"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <form onSubmit={handleSaveTaxation} className="bg-card rounded-[32px] shadow-sm border border-on-surface/10 p-8 space-y-8">
                  <div className="space-y-6">
                    <h3 className="text-xl font-bold flex items-center gap-3">
                      <Receipt size={24} className="text-primary" />
                      VAT Rates Management
                    </h3>
                    
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-on-surface/5 rounded-2xl border border-on-surface/10">
                        <div className="space-y-2">
                          <label className="text-xs font-bold opacity-50 uppercase">Rate Name</label>
                          <input 
                            type="text" 
                            value={newVatRate.name}
                            onChange={e => setNewVatRate({...newVatRate, name: e.target.value})}
                            className="w-full px-4 py-2 rounded-xl bg-surface border border-on-surface/10 focus:ring-2 focus:ring-primary/50 outline-none"
                            placeholder="e.g. Standard"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold opacity-50 uppercase">Rate (%)</label>
                          <input 
                            type="number" 
                            value={newVatRate.rate}
                            onChange={e => setNewVatRate({...newVatRate, rate: Number(e.target.value)})}
                            className="w-full px-4 py-2 rounded-xl bg-surface border border-on-surface/10 focus:ring-2 focus:ring-primary/50 outline-none"
                            placeholder="15"
                          />
                        </div>
                        <div className="flex items-end">
                          <button 
                            type="button"
                            onClick={addVatRate}
                            className="w-full py-2 bg-primary/10 text-primary rounded-xl font-bold hover:bg-primary/20 transition-all flex items-center justify-center gap-2"
                          >
                            <Plus size={18} />
                            Add Rate
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-bold opacity-70">Configured Rates</label>
                        <div className="grid grid-cols-1 gap-2">
                          {vatRates.map((rate, index) => (
                            <div key={index} className="flex items-center justify-between p-4 bg-on-surface/5 rounded-2xl border border-on-surface/10">
                              <div>
                                <p className="font-bold">{rate.name}</p>
                                <p className="text-xs opacity-50">{rate.rate === -1 ? 'Exempt' : `${rate.rate}%`}</p>
                              </div>
                              <button 
                                type="button"
                                onClick={() => removeVatRate(index)}
                                className="p-2 text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-on-surface/10 flex justify-end">
                    <button 
                      type="submit"
                      disabled={loading}
                      className="flex items-center gap-2 px-8 py-4 bg-primary text-on-primary rounded-2xl font-bold hover:brightness-110 transition-all disabled:opacity-50 shadow-xl shadow-primary/20"
                    >
                      <Save size={20} />
                      {loading ? 'Saving...' : 'Save Taxation Config'}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          {message && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-6 p-4 rounded-2xl text-sm font-bold flex items-center gap-3 ${
                message.includes('success') || message.includes('saved') 
                  ? 'bg-green-500/10 text-green-600 border border-green-500/20' 
                  : 'bg-red-500/10 text-red-600 border border-red-500/20'
              }`}
            >
              <Shield size={18} />
              {message}
            </motion.div>
          )}
        </div>
      </div>

      {/* Add User Modal */}
      <AnimatePresence>
        {isAddingUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-card text-on-surface w-full max-w-md rounded-[40px] overflow-hidden shadow-2xl flex flex-col border border-on-surface/10"
            >
              <div className="p-8 border-b border-on-surface/10 flex justify-between items-center bg-on-surface/5">
                <h3 className="text-2xl font-bold">New Staff Member</h3>
                <button onClick={() => setIsAddingUser(false)} className="p-3 hover:bg-on-surface/10 rounded-full transition-all">
                  <Plus size={24} className="rotate-45" />
                </button>
              </div>
              
              <form onSubmit={handleAddUser} className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold ml-1">Full Name</label>
                  <input 
                    type="text" 
                    value={userFormData.full_name}
                    onChange={e => setUserFormData({...userFormData, full_name: e.target.value})}
                    className="w-full px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
                    placeholder="e.g. Ahmed Ali"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold ml-1">Username</label>
                  <input 
                    type="text" 
                    value={userFormData.username}
                    onChange={e => setUserFormData({...userFormData, username: e.target.value})}
                    className="w-full px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
                    placeholder="e.g. ahmed_ali"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold ml-1">Password</label>
                  <div className="relative">
                    <Key className="absolute left-4 top-1/2 -translate-y-1/2 opacity-30" size={18} />
                    <input 
                      type="password" 
                      value={userFormData.password}
                      onChange={e => setUserFormData({...userFormData, password: e.target.value})}
                      className="w-full pl-12 pr-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold ml-1">PIN Code (4 digits)</label>
                  <div className="relative">
                    <Hash className="absolute left-4 top-1/2 -translate-y-1/2 opacity-30" size={18} />
                    <input 
                      type="text" 
                      maxLength={4}
                      value={userFormData.pin_code}
                      onChange={e => setUserFormData({...userFormData, pin_code: e.target.value.replace(/\D/g, '')})}
                      className="w-full pl-12 pr-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
                      placeholder="e.g. 1234"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold ml-1">Role & Permissions</label>
                  <select 
                    value={userFormData.role}
                    onChange={e => setUserFormData({...userFormData, role: e.target.value})}
                    className="w-full px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
                  >
                    <option value="cashier">Cashier (POS Only)</option>
                    <option value="manager">Manager (Inventory + Reports)</option>
                    <option value="admin">Admin (Full Access)</option>
                  </select>
                </div>

                <div className="pt-4 flex gap-4">
                  <button 
                    type="button"
                    onClick={() => setIsAddingUser(false)}
                    className="flex-1 py-4 rounded-2xl font-bold hover:bg-on-surface/10 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-4 bg-primary text-on-primary rounded-2xl font-bold hover:brightness-110 transition-all shadow-xl shadow-primary/20"
                  >
                    Create User
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Add Branch Modal */}
      <AnimatePresence>
        {isAddingBranch && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-card text-on-surface w-full max-w-2xl rounded-[40px] overflow-hidden shadow-2xl flex flex-col border border-on-surface/10"
            >
              <div className="p-8 border-b border-on-surface/10 flex justify-between items-center bg-on-surface/5">
                <h3 className="text-2xl font-bold">New Branch Profile</h3>
                <button onClick={() => setIsAddingBranch(false)} className="p-3 hover:bg-on-surface/10 rounded-full transition-all">
                  <Plus size={24} className="rotate-45" />
                </button>
              </div>
              
              <form onSubmit={handleAddBranch} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold ml-1">Branch Name</label>
                    <input 
                      type="text" 
                      value={branchFormData.name}
                      onChange={e => setBranchFormData({...branchFormData, name: e.target.value})}
                      className="w-full px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
                      placeholder="e.g. Riyadh Main"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold ml-1">Building Number</label>
                    <input 
                      type="text" 
                      value={branchFormData.building_number}
                      onChange={e => setBranchFormData({...branchFormData, building_number: e.target.value})}
                      className="w-full px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
                      placeholder="e.g. 1234"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold ml-1">Street Name</label>
                    <input 
                      type="text" 
                      value={branchFormData.street_name}
                      onChange={e => setBranchFormData({...branchFormData, street_name: e.target.value})}
                      className="w-full px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
                      placeholder="e.g. King Fahd Rd"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold ml-1">District</label>
                    <input 
                      type="text" 
                      value={branchFormData.district}
                      onChange={e => setBranchFormData({...branchFormData, district: e.target.value})}
                      className="w-full px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
                      placeholder="e.g. Al Olaya"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold ml-1">City</label>
                    <input 
                      type="text" 
                      value={branchFormData.city}
                      onChange={e => setBranchFormData({...branchFormData, city: e.target.value})}
                      className="w-full px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
                      placeholder="e.g. Riyadh"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold ml-1">Postal Code</label>
                    <input 
                      type="text" 
                      value={branchFormData.postal_code}
                      onChange={e => setBranchFormData({...branchFormData, postal_code: e.target.value})}
                      className="w-full px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
                      placeholder="e.g. 12345"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold ml-1">CR Number</label>
                    <input 
                      type="text" 
                      value={branchFormData.cr_number}
                      onChange={e => setBranchFormData({...branchFormData, cr_number: e.target.value})}
                      className="w-full px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
                      placeholder="Commercial Registration"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold ml-1">Phone</label>
                    <input 
                      type="text" 
                      value={branchFormData.phone}
                      onChange={e => setBranchFormData({...branchFormData, phone: e.target.value})}
                      className="w-full px-5 py-3 rounded-2xl bg-on-surface/5 border border-on-surface/10 focus:ring-2 focus:ring-primary/50 transition-all"
                      placeholder="+966 5x xxx xxxx"
                    />
                  </div>
                </div>

                <div className="pt-4 flex gap-4">
                  <button 
                    type="button"
                    onClick={() => setIsAddingBranch(false)}
                    className="flex-1 py-4 rounded-2xl font-bold hover:bg-on-surface/10 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-4 bg-primary text-on-primary rounded-2xl font-bold hover:brightness-110 transition-all shadow-xl shadow-primary/20"
                  >
                    Create Branch
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
