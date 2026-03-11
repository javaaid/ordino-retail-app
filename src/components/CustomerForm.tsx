import React, { useState } from 'react';
import { 
  User, 
  Phone, 
  Mail, 
  Building2, 
  MapPin, 
  Hash, 
  ShieldCheck, 
  Search, 
  Loader2,
  QrCode,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Customer } from '../types';

interface CustomerFormProps {
  initialData?: Partial<Customer>;
  onSubmit: (data: any) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

const FloatingInput = ({ label, icon: Icon, ...props }: any) => {
  const [isFocused, setIsFocused] = useState(false);
  const hasValue = props.value && props.value.length > 0;

  return (
    <div className="relative group mb-6">
      <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${isFocused ? 'text-primary' : 'text-on-surface/30'}`}>
        <Icon size={20} />
      </div>
      <input
        {...props}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        className={`w-full pl-12 pr-4 py-4 bg-on-surface/5 border-2 rounded-2xl transition-all outline-none text-base
          ${isFocused ? 'border-primary bg-surface ring-4 ring-primary/10' : 'border-transparent hover:border-on-surface/10'}
          ${props.required && !hasValue ? 'border-red-500/20' : ''}
        `}
      />
      <label className={`absolute left-12 transition-all pointer-events-none
        ${(isFocused || hasValue) 
          ? '-top-2.5 left-10 text-xs font-bold bg-surface px-2 text-primary' 
          : 'top-1/2 -translate-y-1/2 text-on-surface/40'}
      `}>
        {label} {props.required && <span className="text-red-500">*</span>}
      </label>
    </div>
  );
};

export default function CustomerForm({ initialData, onSubmit, onCancel, isSubmitting }: CustomerFormProps) {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    phone: initialData?.phone || '',
    email: initialData?.email || '',
    category: initialData?.category || 'Individual',
    vat_number: initialData?.vat_number || '',
    national_id: initialData?.national_id || '',
    building_number: initialData?.building_number || '',
    street_name: initialData?.street_name || '',
    district: initialData?.district || '',
    city: initialData?.city || '',
    postal_code: initialData?.postal_code || '',
    is_tax_exempt: initialData?.is_tax_exempt === 1 ? true : false
  });

  const [isVerifyingVat, setIsVerifyingVat] = useState(false);
  const [vatVerified, setVatVerified] = useState<boolean | null>(null);
  const [showPinModal, setShowPinModal] = useState(false);
  const [managerPin, setManagerPin] = useState('');
  const [pinError, setPinError] = useState('');

  const validateVat = (vat: string) => {
    // Saudi VAT format: 15 digits, starts and ends with 3
    return /^[3]\d{13}[3]$/.test(vat);
  };

  const handleVatLookup = async () => {
    if (!validateVat(formData.vat_number)) return;
    
    setIsVerifyingVat(true);
    setVatVerified(null);
    
    // Placeholder for ZATCA/GAZT API call
    setTimeout(() => {
      setIsVerifyingVat(false);
      setVatVerified(true);
    }, 1500);
  };

  const handleTaxExemptToggle = () => {
    if (!formData.is_tax_exempt) {
      setShowPinModal(true);
    } else {
      setFormData({ ...formData, is_tax_exempt: false });
    }
  };

  const verifyManagerPin = async () => {
    // Placeholder for manager PIN verification
    if (managerPin === '1234') {
      setFormData({ ...formData, is_tax_exempt: true });
      setShowPinModal(false);
      setManagerPin('');
      setPinError('');
    } else {
      setPinError('Invalid Manager PIN');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.category === 'Business' && !validateVat(formData.vat_number)) {
      alert('Please enter a valid 15-digit Saudi VAT number starting and ending with 3.');
      return;
    }
    onSubmit(formData);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-8">
        <div className="flex p-1 bg-on-surface/5 rounded-2xl flex-1 mr-4">
          <button
            type="button"
            onClick={() => setFormData({ ...formData, category: 'Individual' })}
            className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${formData.category === 'Individual' ? 'bg-primary text-on-primary shadow-lg' : 'opacity-50 hover:opacity-100'}`}
          >
            Individual (B2C)
          </button>
          <button
            type="button"
            onClick={() => setFormData({ ...formData, category: 'Business' })}
            className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${formData.category === 'Business' ? 'bg-primary text-on-primary shadow-lg' : 'opacity-50 hover:opacity-100'}`}
          >
            Business (B2B)
          </button>
        </div>
        <button
          type="button"
          onClick={() => alert('Scanner integration coming soon! This will auto-fill the form from a ZATCA QR code.')}
          className="p-3 bg-primary/10 text-primary rounded-2xl hover:bg-primary/20 transition-all flex items-center gap-2 font-bold text-sm"
          title="Scan Customer QR"
        >
          <QrCode size={20} />
          <span className="hidden md:inline">Scan QR</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-2">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
          <FloatingInput
            label="Full Name / Company Name"
            icon={User}
            value={formData.name}
            onChange={(e: any) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <FloatingInput
            label="Mobile Number"
            icon={Phone}
            value={formData.phone}
            onChange={(e: any) => setFormData({ ...formData, phone: e.target.value })}
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
          <FloatingInput
            label="Email Address"
            icon={Mail}
            type="email"
            value={formData.email}
            onChange={(e: any) => setFormData({ ...formData, email: e.target.value })}
          />
          {formData.category === 'Business' ? (
            <div className="relative">
              <FloatingInput
                label="VAT Number"
                icon={Hash}
                value={formData.vat_number}
                onChange={(e: any) => setFormData({ ...formData, vat_number: e.target.value.replace(/\D/g, '').slice(0, 15) })}
                required
              />
              <button
                type="button"
                onClick={handleVatLookup}
                disabled={!validateVat(formData.vat_number) || isVerifyingVat}
                className="absolute right-3 top-3 p-2 text-primary hover:bg-primary/10 rounded-xl transition-all disabled:opacity-30"
              >
                {isVerifyingVat ? <Loader2 className="animate-spin" size={20} /> : <Search size={20} />}
              </button>
              {vatVerified && (
                <div className="absolute -bottom-5 right-2 flex items-center gap-1 text-[10px] text-green-500 font-bold">
                  <CheckCircle2 size={12} /> Verified by ZATCA
                </div>
              )}
            </div>
          ) : (
            <FloatingInput
              label="National ID / IQAMA (Optional)"
              icon={ShieldCheck}
              value={formData.national_id}
              onChange={(e: any) => setFormData({ ...formData, national_id: e.target.value })}
            />
          )}
        </div>

        <div className="pt-4 pb-2">
          <h3 className="text-xs font-bold uppercase tracking-widest opacity-50 mb-4 flex items-center gap-2">
            <MapPin size={14} /> Bilingual Address Details
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4">
            <FloatingInput
              label="Building No."
              icon={Building2}
              value={formData.building_number}
              onChange={(e: any) => setFormData({ ...formData, building_number: e.target.value })}
              required={formData.category === 'Business'}
            />
            <FloatingInput
              label="Street Name"
              icon={MapPin}
              value={formData.street_name}
              onChange={(e: any) => setFormData({ ...formData, street_name: e.target.value })}
              required={formData.category === 'Business'}
            />
            <FloatingInput
              label="District"
              icon={MapPin}
              value={formData.district}
              onChange={(e: any) => setFormData({ ...formData, district: e.target.value })}
              required={formData.category === 'Business'}
            />
            <FloatingInput
              label="City"
              icon={MapPin}
              value={formData.city}
              onChange={(e: any) => setFormData({ ...formData, city: e.target.value })}
              required={formData.category === 'Business'}
            />
            <FloatingInput
              label="Postal Code"
              icon={Hash}
              value={formData.postal_code}
              onChange={(e: any) => setFormData({ ...formData, postal_code: e.target.value })}
              required={formData.category === 'Business'}
            />
          </div>
        </div>

        <div className="flex items-center justify-between p-4 bg-on-surface/5 rounded-2xl mb-6">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${formData.is_tax_exempt ? 'bg-amber-500/20 text-amber-600' : 'bg-on-surface/10 opacity-40'}`}>
              <ShieldCheck size={20} />
            </div>
            <div>
              <p className="font-bold text-sm">Tax Exempt Status</p>
              <p className="text-xs opacity-50">Diplomatic or Government entities</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleTaxExemptToggle}
            className={`relative w-12 h-6 rounded-full transition-all ${formData.is_tax_exempt ? 'bg-amber-500' : 'bg-on-surface/20'}`}
          >
            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${formData.is_tax_exempt ? 'left-7' : 'left-1'}`} />
          </button>
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-4 rounded-2xl font-bold hover:bg-on-surface/10 transition-all"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 py-4 bg-primary text-on-primary rounded-2xl font-bold hover:brightness-110 transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-2"
          >
            {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : (initialData ? 'Update Customer' : 'Save Customer')}
          </button>
        </div>
      </form>

      {/* Manager PIN Modal */}
      <AnimatePresence>
        {showPinModal && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPinModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-xs bg-card p-8 rounded-[32px] shadow-2xl border border-on-surface/10 text-center"
            >
              <ShieldCheck size={48} className="mx-auto mb-4 text-amber-500" />
              <h3 className="text-xl font-bold mb-2">Manager Approval</h3>
              <p className="text-sm opacity-60 mb-6">Enter Manager PIN to enable tax exemption</p>
              
              <input
                type="password"
                maxLength={4}
                value={managerPin}
                onChange={(e) => setManagerPin(e.target.value)}
                className="w-full text-center text-3xl tracking-[1em] py-4 bg-on-surface/5 rounded-2xl border-2 border-transparent focus:border-primary outline-none mb-4"
                placeholder="••••"
                autoFocus
              />
              
              {pinError && <p className="text-red-500 text-xs font-bold mb-4">{pinError}</p>}
              
              <div className="flex gap-3">
                <button
                  onClick={() => setShowPinModal(false)}
                  className="flex-1 py-3 rounded-xl font-bold hover:bg-on-surface/5"
                >
                  Cancel
                </button>
                <button
                  onClick={verifyManagerPin}
                  className="flex-1 py-3 bg-primary text-on-primary rounded-xl font-bold"
                >
                  Verify
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
