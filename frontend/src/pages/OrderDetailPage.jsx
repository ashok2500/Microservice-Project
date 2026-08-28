import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Package,
  CheckCircle2,
  Truck,
  Box,
  ChevronLeft,
  MapPin,
  CreditCard,
} from 'lucide-react';
import { orderApi } from '../services/orderApi';
import { formatINR } from '../utils/formatCurrency';

const STEPS = ['Confirmed', 'Packed', 'Shipped', 'Delivered'];

const OrderDetailPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        const res = await orderApi.getOrderById(id);
        if (res.success && res.data) {
          setOrder(res.data);
        }
      } catch (err) {
        console.error('Error fetching order details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Order Not Found</h2>
        <Link to="/orders" className="text-xs font-bold text-indigo-600">
          ← Return to My Orders
        </Link>
      </div>
    );
  }

  const currentStepIndex = STEPS.indexOf(order.orderStatus);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Back button & Title */}
      <div className="flex items-center justify-between">
        <Link
          to="/orders"
          className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-600 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to All Orders</span>
        </Link>
        <span className="text-xs font-mono text-slate-400 font-bold">
          ID: {order.id}
        </span>
      </div>

      {/* 1. Live Order Tracker */}
      <div className="bg-white dark:bg-slate-800/90 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-700">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Order Tracking Status</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Placed on {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
          <span
            className={`text-xs font-bold px-3 py-1 rounded-full ${
              order.orderStatus === 'Delivered'
                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                : order.orderStatus === 'Cancelled'
                ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300'
                : 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300'
            }`}
          >
            Status: {order.orderStatus}
          </span>
        </div>

        {/* Step progress bar */}
        {order.orderStatus !== 'Cancelled' && (
          <div className="relative pt-4 pb-2">
            <div className="grid grid-cols-4 gap-2 relative z-10">
              {STEPS.map((step, idx) => {
                const isPassed = currentStepIndex >= idx;
                const isCurrent = currentStepIndex === idx;

                return (
                  <div key={step} className="flex flex-col items-center text-center">
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-xs mb-2 transition-all ${
                        isPassed
                          ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200 dark:shadow-none'
                          : 'bg-slate-100 dark:bg-slate-900 text-slate-400'
                      }`}
                    >
                      {idx === 0 && <CheckCircle2 className="w-5 h-5" />}
                      {idx === 1 && <Box className="w-5 h-5" />}
                      {idx === 2 && <Truck className="w-5 h-5" />}
                      {idx === 3 && <Package className="w-5 h-5" />}
                    </div>
                    <span
                      className={`text-xs font-bold ${
                        isCurrent
                          ? 'text-indigo-600 dark:text-indigo-400'
                          : isPassed
                          ? 'text-slate-800 dark:text-slate-200'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 2. Items in Order */}
      <div className="bg-white dark:bg-slate-800/90 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-700">
          Order Items ({order.items?.length || 0})
        </h3>
        <div className="divide-y divide-slate-100 dark:divide-slate-700">
          {(order.items || []).map((item, idx) => (
            <div key={idx} className="py-3 flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.productName}
                    className="w-14 h-14 rounded-xl object-cover bg-slate-100 dark:bg-slate-900"
                  />
                )}
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">{item.productName}</h4>
                  <span className="text-slate-400 text-[11px]">
                    {formatINR(item.price)} × {item.quantity} units
                  </span>
                </div>
              </div>
              <span className="font-black text-slate-900 dark:text-white text-sm">
                {formatINR((item.price || 0) * item.quantity)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Address & Invoice Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800/90 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
            <MapPin className="w-4 h-4" />
            <h4 className="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wider">
              Shipping Destination
            </h4>
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <p className="font-bold text-slate-900 dark:text-white text-sm mb-1">
              {order.customerName || order.shippingAddress?.fullName}
            </p>
            <p>{order.shippingAddress?.street}</p>
            <p>
              {order.shippingAddress?.city}, {order.shippingAddress?.state} -{' '}
              <span className="font-bold">{order.shippingAddress?.pincode}</span>
            </p>
            {(order.customerPhone || order.shippingAddress?.phone) && (
              <p className="text-[11px] text-slate-400 mt-1">
                Phone: {order.customerPhone || order.shippingAddress?.phone}
              </p>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800/90 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
            <CreditCard className="w-4 h-4" />
            <h4 className="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wider">
              Payment & Invoice
            </h4>
          </div>
          <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex justify-between">
              <span>Payment Mode</span>
              <span className="font-bold text-slate-900 dark:text-white">{order.paymentMethod}</span>
            </div>
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-bold text-slate-900 dark:text-white">{formatINR(order.subtotal || 0)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                <span>Discount Applied</span>
                <span>-{formatINR(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Delivery Fee</span>
              <span className="font-bold text-slate-900 dark:text-white">
                {order.deliveryCharge === 0 ? 'FREE' : formatINR(order.deliveryCharge)}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-700 font-extrabold text-slate-900 dark:text-white text-sm">
              <span>Grand Total</span>
              <span className="text-base text-indigo-600 dark:text-indigo-400">{formatINR(order.totalAmount || 0)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailPage;
