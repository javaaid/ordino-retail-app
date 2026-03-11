import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Users, 
  Package, 
  DollarSign, 
  ArrowUpRight, 
  ArrowDownRight,
  Clock,
  Filter
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line,
  AreaChart,
  Area
} from 'recharts';
import { motion } from 'motion/react';
import { subscribeToRealtimeSales, subscribeToRealtimeProducts } from '../services/cloudSync';

const StatCard = ({ title, value, change, icon: Icon, trend }: any) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-card p-6 rounded-3xl shadow-sm border border-on-surface/5"
  >
    <div className="flex justify-between items-start mb-4">
      <div className="p-3 bg-primary/10 rounded-2xl text-primary">
        <Icon size={24} />
      </div>
      <div className={`flex items-center gap-1 text-sm font-medium ${trend === 'up' ? 'text-green-500' : 'text-red-500'}`}>
        {trend === 'up' ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
        {change}%
      </div>
    </div>
    <h3 className="text-on-surface/60 text-sm font-medium mb-1">{title}</h3>
    <p className="text-2xl font-bold">{value}</p>
  </motion.div>
);

export default function Dashboard() {
  const [timeRange, setTimeRange] = useState('7d');
  const [sales, setSales] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribeSales = subscribeToRealtimeSales((data) => {
      setSales(data);
      setLoading(false);
    });
    const unsubscribeProducts = subscribeToRealtimeProducts((data) => {
      setProducts(data);
    });

    return () => {
      unsubscribeSales();
      unsubscribeProducts();
    };
  }, []);

  const totalRevenue = sales.reduce((sum, s) => sum + (s.total || 0), 0);
  const totalVAT = sales.reduce((sum, s) => sum + (s.vat || 0), 0);
  const totalOrders = sales.length;
  const lowStockItems = products.filter(p => p.stock <= (p.critical_threshold || 10));

  // Group sales by day for the chart
  const salesByDay = sales.reduce((acc: any, sale) => {
    const date = new Date(sale.timestamp).toLocaleDateString('en-US', { weekday: 'short' });
    if (!acc[date]) acc[date] = { name: date, revenue: 0, orders: 0 };
    acc[date].revenue += sale.total;
    acc[date].orders += 1;
    return acc;
  }, {});

  const chartData = Object.values(salesByDay).slice(-7);

  return (
    <div className="flex-1 p-6 md:p-10 overflow-y-auto bg-surface">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-1">Business Overview</h1>
          <p className="text-on-surface/60">Real-time performance metrics for your store</p>
        </div>
        
        <div className="flex items-center gap-3 bg-card p-1 rounded-2xl border border-on-surface/10">
          {['24h', '7d', '30d', '1y'].map(range => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                timeRange === range 
                  ? 'bg-primary text-on-primary shadow-sm' 
                  : 'hover:bg-on-surface/5'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard 
          title="Total Revenue" 
          value={`SAR ${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}`} 
          change="12.5" 
          trend="up" 
          icon={DollarSign} 
        />
        <StatCard 
          title="Total Orders" 
          value={totalOrders} 
          change="8.2" 
          trend="up" 
          icon={TrendingUp} 
        />
        <StatCard 
          title="Active Customers" 
          value={new Set(sales.map(s => s.customer)).size} 
          change="3.1" 
          trend="up" 
          icon={Users} 
        />
        <StatCard 
          title="Inventory Items" 
          value={products.length} 
          change="0.5" 
          trend="up" 
          icon={Package} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 bg-card p-6 rounded-3xl shadow-sm border border-on-surface/5 h-[400px]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-lg">Revenue Trends</h3>
            <div className="flex items-center gap-2 text-sm text-on-surface/60">
              <Clock size={16} />
              Updated just now
            </div>
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData.length > 0 ? chartData : [{ name: 'No Data', revenue: 0 }]}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, opacity: 0.5 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, opacity: 0.5 }} />
              <Tooltip 
                contentStyle={{ 
                  borderRadius: '16px', 
                  border: 'none', 
                  boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                  backgroundColor: 'var(--color-card)',
                  color: 'var(--color-on-surface)'
                }}
              />
              <Area 
                type="monotone" 
                dataKey="revenue" 
                stroke="var(--color-primary)" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorRevenue)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card p-6 rounded-3xl shadow-sm border border-on-surface/5 overflow-hidden flex flex-col">
          <h3 className="font-bold text-lg mb-6">Recent Sales</h3>
          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            {sales.slice(0, 10).map((sale, i) => (
              <div key={sale.id} className="flex items-center justify-between p-3 hover:bg-on-surface/5 rounded-2xl transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-secondary/10 rounded-full flex items-center justify-center text-secondary">
                    <Users size={18} />
                  </div>
                  <div>
                    <p className="font-medium text-sm truncate max-w-[120px]">{sale.customer}</p>
                    <p className="text-xs text-on-surface/60">
                      {new Date(sale.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {sale.paymentMethod}
                    </p>
                  </div>
                </div>
                <p className="font-bold text-sm">SAR {sale.total.toFixed(2)}</p>
              </div>
            ))}
            {sales.length === 0 && (
              <div className="text-center py-10 opacity-50">No recent sales</div>
            )}
          </div>
          <button className="w-full mt-6 py-3 text-sm font-medium text-primary hover:bg-primary/5 rounded-xl transition-colors">
            View All Transactions
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-card p-6 rounded-3xl shadow-sm border border-on-surface/5">
          <h3 className="font-bold text-lg mb-6">Inventory Alerts</h3>
          <div className="space-y-4">
            {lowStockItems.slice(0, 5).map((item, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-red-500/5 border border-red-500/10 rounded-2xl">
                <div className="flex items-center gap-3">
                  <Package size={20} className="text-red-500" />
                  <div>
                    <p className="font-medium text-sm">{item.name}</p>
                    <p className="text-xs text-red-500/80">Only {item.stock} left in stock</p>
                  </div>
                </div>
                <button className="px-4 py-2 bg-red-500 text-white text-xs font-bold rounded-lg hover:bg-red-600 transition-colors">
                  Restock
                </button>
              </div>
            ))}
            {lowStockItems.length === 0 && (
              <div className="p-8 text-center bg-green-500/5 border border-green-500/10 rounded-2xl text-green-600 font-medium">
                All inventory levels are healthy!
              </div>
            )}
          </div>
        </div>

        <div className="bg-card p-6 rounded-3xl shadow-sm border border-on-surface/5">
          <h3 className="font-bold text-lg mb-6">VAT Summary</h3>
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <span className="text-on-surface/60">Taxable Amount</span>
              <span className="font-bold">SAR {(totalRevenue - totalVAT).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-on-surface/60">VAT (15%)</span>
              <span className="font-bold">SAR {totalVAT.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="h-px bg-on-surface/10"></div>
            <div className="flex justify-between items-center text-lg">
              <span className="font-bold">Total VAT Due</span>
              <span className="font-bold text-primary">SAR {totalVAT.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>
            <button className="w-full py-3 bg-on-surface/5 hover:bg-on-surface/10 rounded-xl text-sm font-medium transition-colors">
              Generate VAT Report
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
