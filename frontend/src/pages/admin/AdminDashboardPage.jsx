import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  ShoppingBag,
  Package,
  Users,
  AlertTriangle,
  TrendingUp,
  Plus,
  ChevronRight,
} from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { formatINR } from '../../utils/formatCurrency';

const AdminDashboardPage = () => {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    customersCount: 0,
    lowStockCount: 0,
    recentOrders: [],
    categoryDistribution: [],
    lowStockProducts: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const res = await adminApi.getDashboardStats();
        if (res.success && res.data) {
          setStats(res.data);
        }
      } catch (err) {
        console.error('Error fetching admin dashboard statistics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Header with Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-3 py-1 rounded-full border border-amber-200 dark:border-amber-800">
            Admin Control Center
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            Store Performance Dashboard (₹ INR)
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/admin/products/new"
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md shadow-indigo-200 dark:shadow-none transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </Link>
          <Link
            to="/admin/orders"
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all"
          >
            <Package className="w-4 h-4" />
            <span>Manage Orders</span>
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Revenue */}
        <div className="bg-white dark:bg-slate-800/90 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Total Revenue
            </span>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
              {formatINR(stats.totalRevenue || 0)}
            </div>
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1 mt-1">
              <TrendingUp className="w-3.5 h-3.5" /> Synchronized Orders
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <IndianRupee className="w-6 h-6" />
          </div>
        </div>

        {/* Total Orders */}
        <div className="bg-white dark:bg-slate-800/90 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Total Orders
            </span>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
              {stats.totalOrders || 0}
            </div>
            <Link to="/admin/orders" className="text-[11px] text-indigo-600 dark:text-indigo-400 font-bold hover:underline mt-1 block">
              View all orders →
            </Link>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Package className="w-6 h-6" />
          </div>
        </div>

        {/* Active Catalog Products */}
        <div className="bg-white dark:bg-slate-800/90 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Products In Store
            </span>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
              {stats.totalProducts || 0}
            </div>
            <Link to="/admin/products" className="text-[11px] text-indigo-600 dark:text-indigo-400 font-bold hover:underline mt-1 block">
              Manage inventory →
            </Link>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </div>

        {/* Registered Customers */}
        <div className="bg-white dark:bg-slate-800/90 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Total Customers
            </span>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
              {stats.customersCount || 5}
            </div>
            <span className="text-[11px] text-slate-400 mt-1 block">Active Profiles</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Grid: Low Stock Alert & Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Recent Customer Orders */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-800/90 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Recent Customer Orders</h3>
            <Link to="/admin/orders" className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700">
              View All Orders
            </Link>
          </div>

          {(stats.recentOrders || []).length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No orders recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 dark:bg-slate-900/60 text-slate-600 dark:text-slate-300 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-3 rounded-l-xl">Order ID</th>
                    <th className="p-3">Customer</th>
                    <th className="p-3">Total</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 rounded-r-xl">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {stats.recentOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                      <td className="p-3 font-mono font-bold text-indigo-600 dark:text-indigo-400">{ord.id}</td>
                      <td className="p-3 font-semibold text-slate-800 dark:text-slate-200">{ord.customerName}</td>
                      <td className="p-3 font-black text-slate-900 dark:text-white">{formatINR(ord.totalAmount || 0)}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                          {ord.orderStatus}
                        </span>
                      </td>
                      <td className="p-3 text-slate-400">
                        {new Date(ord.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right: Low Stock Alert & Shortcuts */}
        <div className="lg:col-span-4 space-y-6">
          {/* Low stock card */}
          <div className="bg-white dark:bg-slate-800/90 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700">
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
                <AlertTriangle className="w-4 h-4" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                  Low Stock Watchlist ({stats.lowStockCount || 0})
                </h4>
              </div>
              <Link to="/admin/products?stockStatus=low" className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                Manage
              </Link>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {(stats.lowStockProducts || []).slice(0, 5).map((prod) => (
                <div key={prod.id} className="flex items-center justify-between text-xs p-2 bg-rose-50/50 dark:bg-rose-950/30 rounded-xl">
                  <span className="font-bold text-slate-800 dark:text-slate-200 line-clamp-1 max-w-[170px]">
                    {prod.name}
                  </span>
                  <span className="font-bold text-rose-600 dark:text-rose-400 px-2 py-0.5 bg-rose-100 dark:bg-rose-900/60 rounded-md">
                    {prod.stock} Left
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Management Links */}
          <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-md space-y-3 border border-slate-800">
            <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-300">
              Admin Shortcuts
            </h4>
            <div className="space-y-2 text-xs">
              <Link
                to="/admin/products"
                className="flex items-center justify-between p-2.5 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
              >
                <span>Product Catalog & Stock Editor</span>
                <ChevronRight className="w-4 h-4 text-indigo-300" />
              </Link>
              <Link
                to="/admin/categories"
                className="flex items-center justify-between p-2.5 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
              >
                <span>Category Hierarchy & Banners</span>
                <ChevronRight className="w-4 h-4 text-indigo-300" />
              </Link>
              <Link
                to="/admin/orders"
                className="flex items-center justify-between p-2.5 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
              >
                <span>Process Customer Orders</span>
                <ChevronRight className="w-4 h-4 text-indigo-300" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
