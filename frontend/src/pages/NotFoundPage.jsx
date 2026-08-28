import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ArrowLeft } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 py-16">
      <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center mb-6 shadow-sm">
        <ShoppingBag className="w-10 h-10" />
      </div>
      <span className="text-sm font-black text-indigo-600 tracking-widest uppercase mb-1">
        404 Page Not Found
      </span>
      <h1 className="text-3xl sm:text-5xl font-black text-slate-900 mb-3">
        Lost in the Shopping Mall?
      </h1>
      <p className="text-xs sm:text-sm text-slate-500 max-w-md mb-8 leading-relaxed">
        The page or product you are looking for might have been moved, deleted, or does not exist.
      </p>
      <div className="flex gap-4">
        <Link
          to="/"
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-6 py-3 rounded-xl shadow-md shadow-indigo-200 flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Homepage</span>
        </Link>
        <Link
          to="/products"
          className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-6 py-3 rounded-xl"
        >
          Browse Products
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
