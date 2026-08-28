import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Plus,
  Search,
  Edit,
  Trash2,
} from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { useToast } from '../../context/ToastContext';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import { formatINR } from '../../utils/formatCurrency';

const ManageProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [stockStatus, setStockStatus] = useState(searchParams.get('stockStatus') || 'all');
  const [productToDelete, setProductToDelete] = useState(null);

  // Stock edit modal
  const [stockModalProduct, setStockModalProduct] = useState(null);
  const [newStockVal, setNewStockVal] = useState(0);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getProducts({
        search: searchTerm,
        stockStatus: stockStatus !== 'all' ? stockStatus : undefined,
      });
      if (res.success) {
        setProducts(res.data || []);
      }
    } catch (err) {
      console.error('Error fetching admin products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [stockStatus]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  const handleDeleteProduct = async () => {
    if (!productToDelete) return;
    try {
      const res = await adminApi.deleteProduct(productToDelete.id);
      if (res.success) {
        showToast('Product deleted from inventory', 'info');
        setProductToDelete(null);
        fetchProducts();
      }
    } catch (err) {
      showToast('Could not delete product', 'error');
    }
  };

  const handleSaveStock = async (e) => {
    e.preventDefault();
    if (!stockModalProduct) return;
    try {
      const res = await adminApi.updateProductStock(stockModalProduct.id, {
        stock: newStockVal,
      });
      if (res.success) {
        showToast(`Stock updated for ${stockModalProduct.name}`, 'success');
        setStockModalProduct(null);
        fetchProducts();
      }
    } catch (err) {
      showToast('Failed to update stock level', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Manage Products</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Total {products.length} products listed in the store catalog (₹ INR).
          </p>
        </div>

        <Link
          to="/admin/products/new"
          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md shadow-indigo-200 dark:shadow-none"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </Link>
      </div>

      {/* Toolbar & Filter */}
      <div className="bg-white dark:bg-slate-800/90 rounded-3xl p-4 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="Search by name, brand..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-indigo-500"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
        </form>

        {/* Stock Filter Pills */}
        <div className="flex items-center gap-2 text-xs font-bold w-full md:w-auto overflow-x-auto">
          {['all', 'low', 'out', 'in'].map((status) => (
            <button
              key={status}
              onClick={() => setStockStatus(status)}
              className={`py-1.5 px-3 rounded-xl uppercase text-[10px] tracking-wider transition-colors ${
                stockStatus === status
                  ? 'bg-slate-900 dark:bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
              }`}
            >
              {status === 'all'
                ? 'All Stock'
                : status === 'low'
                ? 'Low Stock (≤10)'
                : status === 'out'
                ? 'Out of Stock'
                : 'Healthy Stock'}
            </button>
          ))}
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white dark:bg-slate-800/90 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading catalog inventory...</div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500">
            No products match the selected criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-900/60 text-slate-600 dark:text-slate-300 font-bold uppercase text-[10px]">
                <tr>
                  <th className="p-4">Product</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Brand</th>
                  <th className="p-4">Price (₹)</th>
                  <th className="p-4">Stock Level</th>
                  <th className="p-4">Rating</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {products.map((prod) => (
                  <tr key={prod.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-700/50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={prod.image}
                          alt={prod.name}
                          className="w-12 h-12 rounded-xl object-cover bg-slate-100 dark:bg-slate-900 shrink-0"
                        />
                        <div className="max-w-[200px]">
                          <span className="font-bold text-slate-900 dark:text-white block truncate">{prod.name}</span>
                          <span className="text-[10px] text-slate-400 font-mono">ID: {prod.id}</span>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 text-slate-600 dark:text-slate-300 font-medium">{prod.categoryName}</td>
                    <td className="p-4 text-slate-800 dark:text-slate-200 font-bold">{prod.brand}</td>

                    <td className="p-4">
                      <span className="font-black text-slate-900 dark:text-white">
                        {formatINR(prod.discountPrice || prod.price)}
                      </span>
                      {prod.discountPrice && (
                        <span className="text-[10px] text-slate-400 line-through block">
                          {formatINR(prod.price)}
                        </span>
                      )}
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() => {
                          setStockModalProduct(prod);
                          setNewStockVal(prod.stock || 0);
                        }}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-bold text-[10px] hover:ring-2 hover:ring-indigo-200 transition-all ${
                          prod.stock <= 0
                            ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                            : prod.stock <= 10
                            ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                            : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                        }`}
                        title="Click to edit stock level"
                      >
                        <span>{prod.stock} in stock</span>
                        <Edit className="w-2.5 h-2.5 opacity-60" />
                      </button>
                    </td>

                    <td className="p-4 font-bold text-slate-700 dark:text-slate-300">★ {prod.rating || 4.5}</td>

                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/admin/products/edit/${prod.id}`}
                          className="p-2 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-indigo-50 dark:hover:bg-slate-700"
                          title="Edit product"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => setProductToDelete(prod)}
                          className="p-2 text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-slate-700"
                          title="Delete product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Stock Edit Modal */}
      {stockModalProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-slate-100 dark:border-slate-700 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Update Stock Inventory</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{stockModalProduct.name}</p>

            <form onSubmit={handleSaveStock} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Available Quantity</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={newStockVal}
                  onChange={(e) => setNewStockVal(Number(e.target.value))}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 font-bold"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStockModalProduct(null)}
                  className="flex-1 py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-200 dark:shadow-none"
                >
                  Save Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmationDialog
        isOpen={Boolean(productToDelete)}
        title="Delete Product?"
        message={`Are you sure you want to permanently remove "${productToDelete?.name}" from your store catalog?`}
        confirmText="Delete"
        isDangerous={true}
        onConfirm={handleDeleteProduct}
        onCancel={() => setProductToDelete(null)}
      />
    </div>
  );
};

export default ManageProductsPage;
