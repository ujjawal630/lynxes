import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, MapPin, CreditCard, Smartphone, Wallet, Banknote } from 'lucide-react';
import { apiRequest, formatINR } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function CheckoutPage() {
  const { user, addAddress, refreshUser, setAuthModalOpen } = useAuth();
  const { items, mrpTotal, productDiscount, coupon, couponDiscount, deliveryFee, finalAmount, clearCart } = useCart();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(2);
  const [selectedAddrIdx, setSelectedAddrIdx] = useState(0);
  const [showNewAddr, setShowNewAddr] = useState(!user?.addresses?.length);
  const [addrForm, setAddrForm] = useState({
    fullName: user?.name || '',
    phone: '',
    pincode: '',
    street: '',
    city: '',
    state: '',
    label: 'Home',
  });
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [placing, setPlacing] = useState(false);

  if (!user) {
    return (
      <div className="container" style={{ marginTop: 32, textAlign: 'center' }}>
        <div className="section-card" style={{ padding: '60px 20px' }}>
          <h2>Please log in to complete your order</h2>
          <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={() => setAuthModalOpen(true)}>
            Login / Sign Up
          </button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    try {
      const updated = await addAddress(addrForm);
      setSelectedAddrIdx(updated.addresses.length - 1);
      setShowNewAddr(false);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handlePlaceOrder = async () => {
    const address = user.addresses?.[selectedAddrIdx];
    if (!address) {
      addToast('Please add and select a delivery address.', 'error');
      setStep(2);
      return;
    }
    setPlacing(true);
    try {
      const data = await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, qty: i.qty, variant: i.variant })),
          address,
          paymentMethod,
          couponCode: coupon?.code || '',
        }),
      });
      clearCart();
      await refreshUser();
      addToast(`Order ${data.order.orderNumber} confirmed! Earned ${data.order.pricing.coinsEarned} LynxCoins.`, 'success');
      navigate('/orders');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="container">
      <div className="two-col-layout">
        <div>
          {/* Step 1: Login */}
          <div className="checkout-step">
            <div className="step-head">
              <div>
                <span className="step-num">1</span>
                <strong>LOGIN</strong>
                <Check size={15} color="var(--green)" style={{ verticalAlign: 'middle', marginLeft: 8 }} />
                <span style={{ marginLeft: 10, fontSize: 13.5, color: 'var(--text-secondary)' }}>
                  {user.name} ({user.email})
                </span>
              </div>
            </div>
          </div>

          {/* Step 2: Delivery Address */}
          <div className="checkout-step">
            <div className={`step-head ${step === 2 ? 'active' : ''}`} onClick={() => setStep(2)} style={{ cursor: 'pointer' }}>
              <div>
                <span className="step-num">2</span>
                <strong>DELIVERY ADDRESS</strong>
              </div>
              {step !== 2 && <span style={{ fontSize: 12.5, color: 'var(--brand)', fontWeight: 700 }}>CHANGE</span>}
            </div>
            {step === 2 && (
              <div className="step-body">
                {(user.addresses || []).map((addr, idx) => (
                  <label
                    key={addr._id || idx}
                    style={{
                      display: 'flex',
                      gap: 12,
                      padding: 12,
                      border: `1.5px solid ${selectedAddrIdx === idx ? 'var(--brand)' : 'var(--border)'}`,
                      background: selectedAddrIdx === idx ? 'var(--brand-soft)' : '#fff',
                      borderRadius: 8,
                      marginBottom: 10,
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="radio"
                      name="addr"
                      checked={selectedAddrIdx === idx}
                      onChange={() => setSelectedAddrIdx(idx)}
                      style={{ accentColor: 'var(--brand)' }}
                    />
                    <div style={{ fontSize: 13.5 }}>
                      <strong>{addr.fullName}</strong>{' '}
                      <span className="assured-badge" style={{ marginLeft: 6 }}>{addr.label || 'Home'}</span>{' '}
                      <span style={{ marginLeft: 6, color: 'var(--text-secondary)' }}>{addr.phone}</span>
                      <div style={{ color: 'var(--text-secondary)', marginTop: 3 }}>
                        {addr.street}, {addr.city}, {addr.state} - <strong>{addr.pincode}</strong>
                      </div>
                    </div>
                  </label>
                ))}

                {!showNewAddr ? (
                  <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
                    <button className="btn btn-outline btn-sm" onClick={() => setShowNewAddr(true)}>
                      <MapPin size={14} /> + Add New Address
                    </button>
                    {user.addresses?.length > 0 && (
                      <button className="btn btn-buy" onClick={() => setStep(3)}>
                        Deliver Here
                      </button>
                    )}
                  </div>
                ) : (
                  <form onSubmit={handleSaveAddress} style={{ marginTop: 12, background: 'var(--bg)', padding: 14, borderRadius: 8 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                      <input className="form-input" required placeholder="Full Name" value={addrForm.fullName} onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })} />
                      <input className="form-input" required placeholder="10-digit Phone" value={addrForm.phone} onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })} />
                      <input className="form-input" required placeholder="Pincode" value={addrForm.pincode} onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })} />
                      <input className="form-input" required placeholder="City" value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })} />
                      <input className="form-input" required placeholder="State" value={addrForm.state} onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })} />
                      <select className="form-input" value={addrForm.label} onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}>
                        <option value="Home">Home</option>
                        <option value="Work">Work</option>
                      </select>
                    </div>
                    <input className="form-input" required placeholder="House No., Street, Landmark" style={{ marginTop: 10 }} value={addrForm.street} onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })} />
                    <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
                      <button type="submit" className="btn btn-primary btn-sm">Save Address</button>
                      {user.addresses?.length > 0 && (
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowNewAddr(false)}>Cancel</button>
                      )}
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>

          {/* Step 3: Payment Options */}
          <div className="checkout-step">
            <div className={`step-head ${step === 3 ? 'active' : ''}`} onClick={() => user.addresses?.length && setStep(3)} style={{ cursor: 'pointer' }}>
              <div>
                <span className="step-num">3</span>
                <strong>PAYMENT OPTIONS</strong>
              </div>
            </div>
            {step === 3 && (
              <div className="step-body">
                {[
                  { id: 'UPI', label: 'UPI (GPay, PhonePe, Paytm, BHIM)', icon: Smartphone },
                  { id: 'CARD', label: 'Credit / Debit / ATM Card', icon: CreditCard },
                  { id: 'NETBANKING', label: 'Net Banking (All Major Banks)', icon: Wallet },
                  { id: 'COD', label: 'Cash on Delivery (COD)', icon: Banknote },
                ].map((opt) => {
                  const Icon = opt.icon;
                  return (
                    <label
                      key={opt.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: 13,
                        border: `1.5px solid ${paymentMethod === opt.id ? 'var(--brand)' : 'var(--border)'}`,
                        background: paymentMethod === opt.id ? 'var(--brand-soft)' : '#fff',
                        borderRadius: 8,
                        marginBottom: 10,
                        cursor: 'pointer',
                        fontWeight: 600,
                        fontSize: 14,
                      }}
                    >
                      <input
                        type="radio"
                        name="pay"
                        checked={paymentMethod === opt.id}
                        onChange={() => setPaymentMethod(opt.id)}
                        style={{ accentColor: 'var(--brand)' }}
                      />
                      <Icon size={18} color="var(--brand)" />
                      <span>{opt.label}</span>
                    </label>
                  );
                })}

                <button
                  className="btn btn-buy"
                  style={{ width: '100%', padding: '14px', fontSize: 15, marginTop: 8 }}
                  onClick={handlePlaceOrder}
                  disabled={placing}
                >
                  {placing ? 'Processing Order...' : `CONFIRM & PAY ${formatINR(finalAmount)}`}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Summary */}
        <aside className="summary-card">
          <h3 style={{ fontSize: 14, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', paddingBottom: 10, borderBottom: '1px solid var(--border)', marginBottom: 8 }}>
            Order Summary ({items.length})
          </h3>
          {items.map((i) => (
            <div key={i.productId} style={{ display: 'flex', gap: 10, padding: '6px 0', fontSize: 13 }}>
              <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {i.qty}× {i.product.title}
              </span>
              <strong>{formatINR(i.product.price * i.qty)}</strong>
            </div>
          ))}
          <div style={{ borderTop: '1px solid var(--border)', marginTop: 10, paddingTop: 10 }}>
            <div className="summary-row"><span>MRP Total</span><span>{formatINR(mrpTotal)}</span></div>
            <div className="summary-row"><span>Product Savings</span><span style={{ color: 'var(--green)' }}>−{formatINR(productDiscount)}</span></div>
            {couponDiscount > 0 && (
              <div className="summary-row"><span>Coupon ({coupon.code})</span><span style={{ color: 'var(--green)' }}>−{formatINR(couponDiscount)}</span></div>
            )}
            <div className="summary-row"><span>Delivery</span><span style={{ color: 'var(--green)' }}>{deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}</span></div>
            <div className="summary-row summary-total"><span>Total Payable</span><span>{formatINR(finalAmount)}</span></div>
          </div>
        </aside>
      </div>
    </div>
  );
}
