import React, { useEffect } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { CheckCircle2, Truck, ShoppingBag } from 'lucide-react';
import confetti from 'canvas-confetti';
import { formatINR } from '../utils/formatCurrency';

const OrderSuccessPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const order = location.state?.order;

  useEffect(() => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch {
      // ignore
    }
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-8 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Success Hero */}
      <div className="space-y-4">
        <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-inner border border-emerald-200 dark:border-emerald-800">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
          Payment & Order Confirmed
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
          Thank you for your order!
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          We have received your order and our microservice fulfillment pipeline has begun dispatching your package.
        </p>
      </div>

      {/* Order Card Summary */}
      <div className="bg-white dark:bg-slate-800/90 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 shadow-sm text-left space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-700">
          <div>
            <span className="text-[11px] text-slate-400 dark:text-slate-500 block uppercase font-bold">Order ID</span>
            <span className="text-base font-black text-indigo-600 dark:text-indigo-400">{id || order?.id}</span>
          </div>
          <div className="text-right">
            <span className="text-[11px] text-slate-400 dark:text-slate-500 block uppercase font-bold">Estimated Delivery</span>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Within 2 - 4 Business Days</span>
          </div>
        </div>

        {/* Items */}
        {order?.items && order.items.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Purchased Items
            </h4>
            <div className="divide-y divide-slate-100 dark:divide-slate-700">
              {order.items.map((item, idx) => (
                <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.productName || item.name}
                        className="w-10 h-10 rounded-lg object-cover bg-slate-100 dark:bg-slate-900"
                      />
                    )}
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white block">{item.productName || item.name}</span>
                      <span className="text-slate-400 text-[11px]">Quantity: {item.quantity}</span>
                    </div>
                  </div>
                  <span className="font-extrabold text-slate-900 dark:text-white">
                    {formatINR((item.price || 0) * (item.quantity || 1))}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Financial Summary & Address */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-100 dark:border-slate-700 text-xs">
          <div>
            <h5 className="font-bold text-slate-700 dark:text-slate-300 uppercase text-[10px] mb-1">Delivery Destination</h5>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              {order?.customerName || order?.shippingAddress?.fullName}<br />
              {order?.shippingAddress?.street}, {order?.shippingAddress?.city}<br />
              {order?.shippingAddress?.state} - {order?.shippingAddress?.pincode}
            </p>
          </div>

          <div className="space-y-1 sm:text-right">
            <h5 className="font-bold text-slate-700 dark:text-slate-300 uppercase text-[10px] mb-1">Payment Details</h5>
            <p className="text-slate-600 dark:text-slate-300">{order?.paymentMethod || 'Mock Online Payment'}</p>
            <p className="text-slate-900 dark:text-white font-extrabold text-sm pt-1">
              Total Paid: {formatINR(order?.totalAmount || 0)}
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
        <Link
          to={`/orders/${id || order?.id}`}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-6 py-3.5 rounded-2xl shadow-md shadow-indigo-200 dark:shadow-none flex items-center gap-2"
        >
          <Truck className="w-4 h-4" />
          <span>Track Live Order Status</span>
        </Link>
        <Link
          to="/products"
          className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs px-6 py-3.5 rounded-2xl flex items-center gap-2"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Continue Shopping</span>
        </Link>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
