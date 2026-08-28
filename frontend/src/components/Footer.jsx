import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ShieldCheck, Truck, RotateCcw, Headphones, IndianRupee } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 transition-colors">
      {/* Feature Highlights Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-b border-slate-800">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-900/50 text-indigo-400 flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Free Delivery across India</h4>
              <p className="text-[11px] text-slate-400">On all orders over ₹999</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-900/50 text-emerald-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Zero DB Architecture</h4>
              <p className="text-[11px] text-slate-400">Pure Local JSON persistence</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-purple-900/50 text-purple-400 flex items-center justify-center shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">30-Day Easy Returns</h4>
              <p className="text-[11px] text-slate-400">100% money back guarantee</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-900/50 text-amber-400 flex items-center justify-center shrink-0">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">24/7 Priority Support</h4>
              <p className="text-[11px] text-slate-400">Instant expert assistance</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Brand Col */}
          <div className="md:col-span-5 space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <span className="text-xl font-extrabold text-white tracking-tight">ShopVibe</span>
              <span className="bg-indigo-950 text-indigo-300 text-[10px] font-bold px-1.5 py-0.5 rounded border border-indigo-800">
                ₹ INR
              </span>
            </Link>
            <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
              Enterprise Grade 2-Microservice E-Commerce Architecture without Database. Built with React Vite, Express.js, and local JSON storage.
            </p>
            <div className="text-[11px] text-slate-500 font-mono">
              Port 5001 (User & Orders) • Port 5002 (Products & Admin) • Port 5173 (React UI)
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Explore Store</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/products" className="hover:text-indigo-400 transition-colors">All Products</Link></li>
              <li><Link to="/categories" className="hover:text-indigo-400 transition-colors">Categories</Link></li>
              <li><Link to="/products?featured=true" className="hover:text-indigo-400 transition-colors">Flash Deals</Link></li>
              <li><Link to="/cart" className="hover:text-indigo-400 transition-colors">My Cart</Link></li>
            </ul>
          </div>

          {/* Customer Support */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Customer Care</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/profile" className="hover:text-indigo-400 transition-colors">My Profile</Link></li>
              <li><Link to="/orders" className="hover:text-indigo-400 transition-colors">Order Tracking</Link></li>
              <li><Link to="/admin" className="hover:text-amber-400 transition-colors text-amber-400">Admin Control Panel</Link></li>
            </ul>
          </div>

          {/* Architecture info */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Microservices</h4>
            <div className="p-3 bg-slate-800/80 rounded-2xl border border-slate-700/60 text-xs space-y-1.5">
              <div className="flex items-center justify-between text-indigo-400 font-bold">
                <span>Microservice 1</span>
                <span>Port 5001</span>
              </div>
              <p className="text-[11px] text-slate-400">Users, Auth, Cart, Orders, JSON storage</p>
              <div className="flex items-center justify-between text-purple-400 font-bold pt-1 border-t border-slate-700">
                <span>Microservice 2</span>
                <span>Port 5002</span>
              </div>
              <p className="text-[11px] text-slate-400">Products, Admin, Search, Categories</p>
            </div>
          </div>
        </div>

        <div className="pt-8 mt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} ShopVibe Inc. All rights reserved. Indian Rupee (₹) Multi-Service Edition.</p>
          <p className="font-semibold text-slate-400">Crafted with React, Express & Tailwind CSS</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
