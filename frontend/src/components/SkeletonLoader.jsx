import React from 'react';

export const ProductCardSkeleton = () => {
  return (
    <div className="bg-white dark:bg-slate-800/90 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 shadow-sm space-y-4 animate-pulse">
      <div className="aspect-square bg-slate-100 dark:bg-slate-700 rounded-xl"></div>
      <div className="space-y-2">
        <div className="h-3 bg-slate-100 dark:bg-slate-700 rounded w-1/3"></div>
        <div className="h-4 bg-slate-200 dark:bg-slate-600 rounded w-4/5"></div>
      </div>
      <div className="pt-2 flex items-center justify-between">
        <div className="h-5 bg-slate-200 dark:bg-slate-600 rounded w-1/4"></div>
        <div className="h-8 bg-slate-100 dark:bg-slate-700 rounded-xl w-1/3"></div>
      </div>
    </div>
  );
};

export const TableRowSkeleton = ({ columns = 5 }) => {
  return (
    <tr className="animate-pulse">
      {[...Array(columns)].map((_, i) => (
        <td key={i} className="p-4">
          <div className="h-4 bg-slate-100 dark:bg-slate-700 rounded w-full"></div>
        </td>
      ))}
    </tr>
  );
};
