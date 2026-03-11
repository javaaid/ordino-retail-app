import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Calendar, Filter, Download } from 'lucide-react';

export default function Reports() {
  const [activeTab, setActiveTab] = useState('sales');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [categories, setCategories] = useState<any[]>([]);
  
  const [salesData, setSalesData] = useState<any[]>([]);
  const [inventoryData, setInventoryData] = useState<any[]>([]);
  const [expenseReportData, setExpenseReportData] = useState<any[]>([]);
  const [analyticsData, setAnalyticsData] = useState<any>({ paymentMethods: [], topProducts: [] });

  useEffect(() => {
    fetch('/api/categories').then(res => res.json()).then(setCategories);
  }, []);

  useEffect(() => {
    fetchData();
  }, [activeTab, startDate, endDate, categoryId]);

  const fetchData = async () => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    if (categoryId) params.append('categoryId', categoryId);

    if (activeTab === 'sales') {
      const res = await fetch(`/api/reports/sales?${params.toString()}`);
      const data = await res.json();
      setSalesData(data);
    } else if (activeTab === 'inventory') {
      const res = await fetch(`/api/reports/inventory?${params.toString()}`);
      const data = await res.json();
      setInventoryData(data);
    } else if (activeTab === 'expenses') {
      const res = await fetch(`/api/reports/expenses?${params.toString()}`);
      const data = await res.json();
      setExpenseReportData(data);
    } else if (activeTab === 'analytics') {
      const res = await fetch(`/api/reports/analytics?${params.toString()}`);
      const data = await res.json();
      setAnalyticsData(data);
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  return (
    <div className="flex-1 flex flex-col p-4 md:p-8 overflow-hidden">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <h1 className="text-3xl font-bold">Reports & Analytics</h1>
        
        <div className="flex flex-wrap items-center gap-4 bg-on-surface/5 p-2 rounded-2xl">
          <div className="flex items-center gap-2 px-3">
            <Calendar size={18} className="opacity-50" />
            <input 
              type="date" 
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              className="bg-transparent border-none outline-none text-sm"
            />
            <span className="opacity-50">to</span>
            <input 
              type="date" 
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              className="bg-transparent border-none outline-none text-sm"
            />
          </div>
          
          <div className="w-px h-6 bg-on-surface/10 hidden md:block"></div>
          
          <div className="flex items-center gap-2 px-3">
            <Filter size={18} className="opacity-50" />
            <select 
              value={categoryId}
              onChange={e => setCategoryId(e.target.value)}
              className="bg-transparent border-none outline-none text-sm"
            >
              <option value="all">All Categories</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button 
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 bg-secondary/10 text-secondary rounded-xl font-bold hover:bg-secondary/20 transition-all"
          >
            <Download size={18} />
            X-Report
          </button>
          <button 
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-xl font-bold hover:brightness-110 transition-all shadow-lg shadow-primary/20"
          >
            <Download size={18} />
            Z-Report
          </button>
        </div>
      </header>

      <div className="flex gap-2 md:gap-4 mb-6 border-b border-on-surface/10 pb-4 overflow-x-auto flex-nowrap">
        {['sales', 'inventory', 'expenses', 'analytics'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 md:px-6 py-2 rounded-full font-medium capitalize transition-all whitespace-nowrap shrink-0 ${
              activeTab === tab 
                ? 'bg-primary text-on-primary shadow-md' 
                : 'bg-on-surface/5 hover:bg-on-surface/10'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto pr-2">
        {activeTab === 'sales' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-on-surface/5 p-6 rounded-3xl">
                <h3 className="opacity-60 mb-2">Total Revenue</h3>
                <p className="text-3xl font-bold text-primary">
                  {salesData.reduce((sum, item) => sum + item.revenue, 0).toFixed(2)} SAR
                </p>
              </div>
              <div className="bg-on-surface/5 p-6 rounded-3xl">
                <h3 className="opacity-60 mb-2">Total Orders</h3>
                <p className="text-3xl font-bold">
                  {salesData.reduce((sum, item) => sum + item.orders, 0)}
                </p>
              </div>
              <div className="bg-on-surface/5 p-6 rounded-3xl">
                <h3 className="opacity-60 mb-2">Average Order Value</h3>
                <p className="text-3xl font-bold">
                  {(salesData.reduce((sum, item) => sum + item.revenue, 0) / 
                    Math.max(1, salesData.reduce((sum, item) => sum + item.orders, 0))).toFixed(2)} SAR
                </p>
              </div>
            </div>

            <div className="bg-on-surface/5 p-6 rounded-3xl h-[400px]">
              <h3 className="font-bold mb-6 text-lg">Revenue Over Time</h3>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip 
                    contentStyle={{ 
                      borderRadius: '16px', 
                      border: 'none', 
                      boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
                      backgroundColor: 'var(--color-card)',
                      color: 'var(--color-on-surface)'
                    }}
                    itemStyle={{ color: 'var(--color-on-surface)' }}
                  />
                  <Legend />
                  <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Revenue (SAR)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {activeTab === 'inventory' && (
          <div className="space-y-6">
            <div className="bg-on-surface/5 rounded-3xl overflow-auto">
              <table className="w-full text-left border-collapse whitespace-nowrap md:whitespace-normal">
                <thead>
                  <tr className="bg-on-surface/10">
                    <th className="p-4 font-bold">Product</th>
                    <th className="p-4 font-bold">Category</th>
                    <th className="p-4 font-bold text-right">Price</th>
                    <th className="p-4 font-bold text-right">Stock Level</th>
                    <th className="p-4 font-bold text-center">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {inventoryData.map(item => (
                    <tr key={item.id} className="border-b border-on-surface/5 hover:bg-on-surface/5 transition-colors">
                      <td className="p-4 font-medium">{item.name}</td>
                      <td className="p-4 opacity-70">{item.category}</td>
                      <td className="p-4 text-right">{item.price.toFixed(2)} SAR</td>
                      <td className="p-4 text-right font-mono">{item.stock}</td>
                      <td className="p-4 text-center">
                        {item.stock <= 10 ? (
                          <span className="px-3 py-1 bg-red-500/20 text-red-500 rounded-full text-xs font-bold">Low Stock</span>
                        ) : item.stock <= 30 ? (
                          <span className="px-3 py-1 bg-yellow-500/20 text-yellow-600 rounded-full text-xs font-bold">Medium</span>
                        ) : (
                          <span className="px-3 py-1 bg-green-500/20 text-green-600 rounded-full text-xs font-bold">Good</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {inventoryData.length === 0 && (
                <div className="p-8 text-center opacity-50">No inventory data found.</div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'expenses' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-on-surface/5 p-6 rounded-3xl h-[400px] flex flex-col">
                <h3 className="font-bold mb-6 text-lg">Expenses by Category</h3>
                <div className="flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={expenseReportData}
                        cx="50%"
                        cy="50%"
                        innerRadius={80}
                        outerRadius={120}
                        paddingAngle={5}
                        dataKey="total"
                        nameKey="category"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {expenseReportData.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          borderRadius: '16px', 
                          border: 'none', 
                          boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
                          backgroundColor: 'var(--color-card)',
                          color: 'var(--color-on-surface)'
                        }}
                        itemStyle={{ color: 'var(--color-on-surface)' }}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-on-surface/5 p-6 rounded-3xl overflow-auto">
                <h3 className="font-bold mb-6 text-lg">Expense Breakdown</h3>
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-on-surface/10">
                      <th className="p-4 font-bold">Category</th>
                      <th className="p-4 font-bold text-right">Total Amount</th>
                      <th className="p-4 font-bold text-right">% of Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {expenseReportData.map(item => (
                      <tr key={item.category} className="border-b border-on-surface/5 hover:bg-on-surface/5 transition-colors">
                        <td className="p-4 font-medium">{item.category}</td>
                        <td className="p-4 text-right font-bold text-primary">{item.total.toFixed(2)} SAR</td>
                        <td className="p-4 text-right opacity-60">
                          {((item.total / expenseReportData.reduce((sum, i) => sum + i.total, 0)) * 100).toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {expenseReportData.length === 0 && (
                  <div className="p-8 text-center opacity-50">No expense data found.</div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-on-surface/5 p-6 rounded-3xl h-[400px] flex flex-col">
              <h3 className="font-bold mb-6 text-lg">Sales by Payment Method</h3>
              <div className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analyticsData.paymentMethods}
                      cx="50%"
                      cy="50%"
                      innerRadius={80}
                      outerRadius={120}
                      paddingAngle={5}
                      dataKey="revenue"
                      nameKey="payment_method"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {analyticsData.paymentMethods.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: '16px', 
                        border: 'none', 
                        boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
                        backgroundColor: 'var(--color-card)',
                        color: 'var(--color-on-surface)'
                      }}
                      itemStyle={{ color: 'var(--color-on-surface)' }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-on-surface/5 p-6 rounded-3xl h-[400px] flex flex-col">
              <h3 className="font-bold mb-6 text-lg">Top Selling Products</h3>
              <div className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analyticsData.topProducts} layout="vertical" margin={{ left: 40 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} horizontal={true} vertical={false} />
                    <XAxis type="number" />
                    <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 12 }} />
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: '16px', 
                        border: 'none', 
                        boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
                        backgroundColor: 'var(--color-card)',
                        color: 'var(--color-on-surface)'
                      }}
                      itemStyle={{ color: 'var(--color-on-surface)' }}
                    />
                    <Bar dataKey="total_quantity" fill="#10b981" radius={[0, 4, 4, 0]} name="Quantity Sold" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
