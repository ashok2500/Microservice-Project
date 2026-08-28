import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, ShoppingBag, Heart, Check, Eye } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../utils/formatCurrency';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { showToast } = useToast();
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const isFavorited = isInWishlist(product.id);
  const discountPercent = product.discountPrice
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock === 0) {
      showToast('Item is out of stock', 'error');
      return;
    }
    setAdding(true);
    const result = await addToCart(product, 1);
    setAdding(false);
    if (result.success) {
      setJustAdded(true);
      showToast(`${product.name} added to cart!`, 'success');
      setTimeout(() => setJustAdded(false), 2000);
    } else {
      showToast(result.message, 'error');
    }
  };

  const handleToggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
    showToast(
      isFavorited ? 'Removed from wishlist' : 'Added to wishlist!',
      isFavorited ? 'info' : 'success'
    );
  };

  return (
    <div className="group relative bg-white dark:bg-slate-800/90 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 hover:border-indigo-300 dark:hover:border-indigo-500 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden">
      {/* Top image & badges */}
      <div className="relative aspect-square overflow-hidden bg-slate-100 dark:bg-slate-900">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Discount Badge */}
        {discountPercent > 0 && (
          <span className="absolute top-3 left-3 bg-rose-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow-sm">
            {discountPercent}% OFF
          </span>
        )}

        {/* Stock Status Badge */}
        {product.stock <= 0 ? (
          <span className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-sm text-slate-200 text-[10px] font-bold px-2 py-0.5 rounded-md">
            Out of Stock
          </span>
        ) : product.stock <= 10 ? (
          <span className="absolute bottom-3 left-3 bg-amber-500/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
            Only {product.stock} left
          </span>
        ) : null}

        {/* Wishlist Button */}
        <button
          onClick={handleToggleWishlist}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-transform active:scale-90 ${
            isFavorited
              ? 'bg-rose-500 text-white shadow-md'
              : 'bg-white/80 dark:bg-slate-800/80 hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-rose-500 shadow-sm'
          }`}
          title={isFavorited ? 'Remove from Wishlist' : 'Add to Wishlist'}
        >
          <Heart className={`w-4 h-4 ${isFavorited ? 'fill-white' : ''}`} />
        </button>

        {/* Quick View Link overlay */}
        <Link
          to={`/products/${product.id}`}
          className="absolute inset-0 bg-slate-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none"
        >
          <span className="bg-white/90 dark:bg-slate-800/90 text-slate-900 dark:text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-md flex items-center gap-1.5 pointer-events-auto hover:bg-white dark:hover:bg-slate-700">
            <Eye className="w-3.5 h-3.5" /> View Details
          </span>
        </Link>
      </div>

      {/* Product Information */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
            <span className="font-semibold uppercase tracking-wider text-[11px] text-indigo-600 dark:text-indigo-400">
              {product.brand || 'Premium'}
            </span>
            <div className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span className="font-bold text-slate-700 dark:text-slate-300">
                {product.rating ? product.rating.toFixed(1) : '4.5'}
              </span>
              <span className="text-[10px] text-slate-400">({product.reviewCount || 10})</span>
            </div>
          </div>

          <Link to={`/products/${product.id}`} className="block group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white line-clamp-2 leading-snug">
              {product.name}
            </h3>
          </Link>
        </div>

        <div>
          {/* Price details in INR */}
          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
              {formatINR(product.discountPrice || product.price)}
            </span>
            {product.discountPrice && (
              <span className="text-xs sm:text-sm font-semibold text-slate-400 dark:text-slate-500 line-through">
                {formatINR(product.price)}
              </span>
            )}
          </div>

          {/* Add to Cart button */}
          <button
            onClick={handleAddToCart}
            disabled={adding || product.stock === 0}
            className={`w-full py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all ${
              product.stock === 0
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                : justAdded
                ? 'bg-emerald-600 text-white'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-200 dark:shadow-none active:scale-[0.98]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4" /> Added to Cart
              </>
            ) : adding ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : product.stock === 0 ? (
              'Sold Out'
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" /> Add to Cart
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
