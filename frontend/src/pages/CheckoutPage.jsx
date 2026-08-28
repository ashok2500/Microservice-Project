import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  MapPin,
  CreditCard,
  Banknote,
  ShieldCheck,
  CheckCircle,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { userApi } from '../services/userApi';
import { orderApi } from '../services/orderApi';
import { formatINR } from '../utils/formatCurrency';

const CheckoutPage = () => {
  const { user, isAuthenticated } = useAuth();
  const { items, cartSummary, clearCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  // Address state
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [useCustomAddress, setUseCustomAddress] = useState(false);

  // Address form fields
  const [addressForm, setAddressForm] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    street: '',
    city: '',
    state: '',
    pincode: '',
  });

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState('Mock Online UPI / Card / NetBanking');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect if empty cart
  useEffect(() => {
    if (items.length === 0) {
      navigate('/cart');
    }
  }, [items, navigate]);

  // Load user saved addresses
  useEffect(() => {
    const loadAddresses = async () => {
      if (isAuthenticated) {
        try {
          const res = await userApi.getAddresses();
          if (res.success && res.data && res.data.length > 0) {
            setAddresses(res.data);
            const def = res.data.find((a) => a.isDefault) || res.data[0];
            setSelectedAddressId(def.id);
            setAddressForm({
              fullName: def.fullName,
              email: user?.email || '',
              phone: def.phone || '',
              street: def.street,
              city: def.city,
              state: def.state,
              pincode: def.pincode,
            });
          } else {
            setUseCustomAddress(true);
          }
        } catch {
          setUseCustomAddress(true);
        }
      } else {
        setUseCustomAddress(true);
      }
    };

    loadAddresses();
  }, [isAuthenticated, user]);

  const handleSelectSavedAddress = (addr) => {
    setSelectedAddressId(addr.id);
    setUseCustomAddress(false);
    setAddressForm({
      fullName: addr.fullName,
      email: user?.email || '',
      phone: addr.phone || '',
      street: addr.street,
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
    });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (!addressForm.street || !addressForm.city || !addressForm.state || !addressForm.pincode) {
      showToast('Please provide a complete shipping address', 'error');
      return;
    }

    if (!addressForm.fullName) {
      showToast('Please enter customer full name', 'error');
      return;
    }

    try {
      setIsSubmitting(true);

      const orderPayload = {
        customerName: addressForm.fullName,
        customerEmail: addressForm.email || user?.email,
        customerPhone: addressForm.phone,
        shippingAddress: {
          fullName: addressForm.fullName,
          phone: addressForm.phone,
          street: addressForm.street,
          city: addressForm.city,
          state: addressForm.state,
          pincode: addressForm.pincode,
        },
        paymentMethod,
        items: items.map((i) => ({
          productId: i.productId || i.id,
          name: i.name,
          brand: i.brand,
          image: i.image,
          price: i.price,
          quantity: i.quantity,
        })),
        subtotal: cartSummary.subtotal,
        discount: cartSummary.discount,
        deliveryCharge: cartSummary.deliveryCharge,
      };

      const res = await orderApi.createOrder(orderPayload);
      if (res.success && res.data) {
        showToast('Order placed successfully!', 'success');
        clearCart();
        navigate(`/order-success/${res.data.id}`, {
          state: { order: res.data },
        });
      } else {
        showToast(res.message || 'Failed to place order', 'error');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Error processing order';
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-slate-900 dark:text-slate-100 transition-colors">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Secure Checkout (₹ INR)</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Complete your delivery address and choose your preferred mock payment gateway.
        </p>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Delivery & Payment Details */}
        <div className="lg:col-span-7 space-y-6">
          {/* Section 1: Customer Details & Shipping Address */}
          <div className="bg-white dark:bg-slate-800/90 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-700 shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="font-bold text-slate-900 dark:text-white text-base">1. Delivery Address</h3>
              </div>
              {addresses.length > 0 && (
                <button
                  type="button"
                  onClick={() => setUseCustomAddress(!useCustomAddress)}
                  className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700"
                >
                  {useCustomAddress ? 'Choose from Saved' : '+ Enter New Address'}
                </button>
              )}
            </div>

            {/* Saved addresses selection */}
            {!useCustomAddress && addresses.length > 0 ? (
              <div className="space-y-3">
                {addresses.map((addr) => {
                  const isSelected = selectedAddressId === addr.id;
                  return (
                    <div
                      key={addr.id}
                      onClick={() => handleSelectSavedAddress(addr)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-start justify-between ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/40 shadow-sm ring-2 ring-indigo-200 dark:ring-indigo-800'
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">{addr.fullName}</span>
                          {addr.isDefault && (
                            <span className="text-[10px] font-bold bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {addr.street}, {addr.city}, {addr.state} - {addr.pincode}
                        </p>
                        {addr.phone && (
                          <p className="text-[11px] text-slate-400 mt-1">Phone: {addr.phone}</p>
                        )}
                      </div>
                      <div
                        className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-600 text-white'
                            : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800'
                        }`}
                      >
                        {isSelected && <CheckCircle className="w-4 h-4" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Custom Address Form */
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={addressForm.fullName}
                      onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}
                      placeholder="Receiver's Name"
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">Phone Number</label>
                    <input
                      type="tel"
                      required
                      value={addressForm.phone}
                      onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">Email (For invoice)</label>
                  <input
                    type="email"
                    required
                    value={addressForm.email}
                    onChange={(e) => setAddressForm({ ...addressForm, email: e.target.value })}
                    placeholder="email@example.com"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">Street Address</label>
                  <input
                    type="text"
                    required
                    value={addressForm.street}
                    onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                    placeholder="Flat / Building, Road Name, Area"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">City</label>
                    <input
                      type="text"
                      required
                      value={addressForm.city}
                      onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                      placeholder="Mumbai"
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">State</label>
                    <input
                      type="text"
                      required
                      value={addressForm.state}
                      onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                      placeholder="Maharashtra"
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">PIN Code</label>
                    <input
                      type="text"
                      required
                      value={addressForm.pincode}
                      onChange={(e) => setAddressForm({ ...addressForm, pincode: e.target.value })}
                      placeholder="400001"
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Payment Method */}
          <div className="bg-white dark:bg-slate-800/90 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-700">
              <CreditCard className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h3 className="font-bold text-slate-900 dark:text-white text-base">2. Payment Method (Demo)</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                  paymentMethod === 'Mock Online UPI / Card / NetBanking'
                    ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/40 shadow-sm ring-2 ring-indigo-200 dark:ring-indigo-800'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-indigo-600 text-white rounded-xl">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white block">
                      Mock UPI / Cards
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">GPay, PhonePe, Cards, NetBanking</span>
                  </div>
                </div>
                <input
                  type="radio"
                  name="payment"
                  value="Mock Online UPI / Card / NetBanking"
                  checked={paymentMethod === 'Mock Online UPI / Card / NetBanking'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="text-indigo-600 focus:ring-indigo-500"
                />
              </label>

              <label
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                  paymentMethod === 'Cash on Delivery'
                    ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/40 shadow-sm ring-2 ring-indigo-200 dark:ring-indigo-800'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-emerald-600 text-white rounded-xl">
                    <Banknote className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white block">
                      Cash on Delivery (COD)
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">Pay cash/UPI at doorstep</span>
                  </div>
                </div>
                <input
                  type="radio"
                  name="payment"
                  value="Cash on Delivery"
                  checked={paymentMethod === 'Cash on Delivery'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="text-indigo-600 focus:ring-indigo-500"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Order Summary & Confirm */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-slate-800/90 rounded-3xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm space-y-4 sticky top-28">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-700">
              Order Items ({items.length})
            </h3>

            {/* Scrollable items mini list */}
            <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="flex items-center justify-between text-xs gap-2">
                  <div className="flex items-center gap-2">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-10 h-10 rounded-lg object-cover bg-slate-100 dark:bg-slate-900 shrink-0"
                    />
                    <div className="max-w-[170px]">
                      <span className="font-bold text-slate-800 dark:text-slate-200 line-clamp-1">{item.name}</span>
                      <span className="text-[10px] text-slate-400">Qty: {item.quantity}</span>
                    </div>
                  </div>
                  <span className="font-extrabold text-slate-900 dark:text-white">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Calculations in INR */}
            <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-bold text-slate-900 dark:text-white">{formatINR(cartSummary.subtotal)}</span>
              </div>
              {cartSummary.discount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                  <span>Cart Savings</span>
                  <span>-{formatINR(cartSummary.discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery Charge</span>
                {cartSummary.deliveryCharge === 0 ? (
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">FREE</span>
                ) : (
                  <span className="font-bold text-slate-900 dark:text-white">{formatINR(cartSummary.deliveryCharge)}</span>
                )}
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-700 text-sm font-extrabold text-slate-900 dark:text-white">
                <span>Total Amount</span>
                <span className="text-xl text-indigo-600 dark:text-indigo-400 font-black">
                  {formatINR(cartSummary.grandTotal)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold text-sm shadow-xl shadow-indigo-200 dark:shadow-none flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Place Order ({formatINR(cartSummary.grandTotal)})</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="text-center text-[10px] text-slate-400">
              By clicking "Place Order", your stock is safely decremented in JSON microservices.
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CheckoutPage;
