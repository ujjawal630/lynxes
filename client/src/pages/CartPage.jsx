import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Tag, ShieldCheck, ArrowRight, ShoppingBag } from 'lucide-react';
import { apiRequest, formatINR, getDiscountPercent } from '../api/client';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function CartPage() {
  const {
    items,
    mrpTotal,
    sellingTotal,
    productDiscount,
    deliveryFee,
    coupon,
    setCoupon,
    couponDiscount,
    finalAmount,
    updateQty,
    removeFromCart,
  } = useCart();
  const { user, setAuthModalOpen } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState('');

  const applyCoupon = async (e) => {
    e.preventDefault();
    setCouponMsg('');
    try {
      const data = await apiRequest('/orders/validate-coupon', {
        method: 'POST',
        body: JSON.stringify({ code: couponInput, subtotal: sellingTotal }),
      });
      setCoupon(data);
      addToast(`Coupon ${data.code} applied! You saved ${formatINR(data.discount)}.`, 'success');
    } catch (err) {
      setCoupon(null);
      setCouponMsg(err.message);
    }
  };

  const handleCheckout = () => {
    if (!user) {
      setAuthModalOpen(true);
      addToast('Please log in to continue to checkout.', 'info');
      return;
    }
    navigate('/checkout');
  };

  if (items.length === 0) {
    return (
      <div className="container" style={{ marginTop: 28 }}>
        <div className="section-card" style={{ textAlign: 'center', padding: '70px 20px' }}>
          <ShoppingBag size={54} color="var(--brand)" style={{ margin: '0 auto 14px', opacity: 0.7 }} />
          <h2>Your Lynxes Cart is empty!</h2>
          <p style={{ color: 'var(--text-muted)', margin: '8px 0 20px', fontSize: 14.5 }}>
            Explore today's deals and discover something <em>quite good</em>.
          </p>
          <Link to="/products" className="btn btn-primary">Shop Now</Link>
        </div>
      </div>
    );
  }

  const totalSavings = productDiscount + couponDiscount;

  return (
    <div className="container">
      <div className="two-col-layout">
        <div className="section-card" style={{ marginTop: 0 }}>
          <div className="section-header">
            <h1 className="section-title">My Cart ({items.reduce((s, i) => s + i.qty, 0)})</h1>
            <Link to="/products" style={{ fontSize: 13.5, color: 'var(--brand)', fontWeight: 600 }}>
              + Add more items
            </Link>
          </div>

          {items.map((item) => {
            const p = item.product;
            const discount = getDiscountPercent(p.mrp, p.price);
            return (
              <div key={item.productId} className="cart-item">
                <Link to={`/product/${p.slug || p._id}`}>
                  <img src={p.image} alt={p.title} />
                </Link>

                <div>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                    {p.brand}
                  </div>
                  <Link to={`/product/${p.slug || p._id}`} style={{ fontWeight: 600, fontSize: 15 }}>
                    {p.title}
                  </Link>
                  {(item.variant?.color || item.variant?.size) && (
                    <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 3 }}>
                      {[item.variant.color, item.variant.size].filter(Boolean).join(' • ')}
                    </div>
                  )}
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 6 }}>
                    <strong style={{ fontSize: 17 }}>{formatINR(p.price)}</strong>
                    {discount > 0 && (
                      <>
                        <span style={{ textDecoration: 'line-through', color: 'var(--text-muted)', fontSize: 13 }}>
                          {formatINR(p.mrp)}
                        </span>
                        <span className="discount-text">{discount}% off</span>
                      </>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div className="qty-stepper">
                      <button onClick={() => updateQty(item.productId, -1)} aria-label="Decrease">−</button>
                      <span>{item.qty}</span>
                      <button onClick={() => updateQty(item.productId, 1)} aria-label="Increase">+</button>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.productId)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-secondary)',
                        fontSize: 13,
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        marginTop: 10,
                      }}
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <strong style={{ fontSize: 16 }}>{formatINR(p.price * item.qty)}</strong>
                  <div style={{ fontSize: 11.5, color: 'var(--green)', fontWeight: 600, marginTop: 4 }}>
                    Free Delivery
                  </div>
                </div>
              </div>
            );
          })}

          <div style={{ padding: '16px 20px', display: 'flex', justifyContent: 'flex-end', background: '#fafafa' }}>
            <button className="btn btn-buy" style={{ padding: '12px 32px', fontSize: 15 }} onClick={handleCheckout}>
              PLACE ORDER <ArrowRight size={17} />
            </button>
          </div>
        </div>

        {/* Right Price Summary */}
        <aside className="summary-card">
          <h3 style={{ fontSize: 14, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', paddingBottom: 10, borderBottom: '1px solid var(--border)', marginBottom: 8 }}>
            Price Details
          </h3>

          <div className="summary-row">
            <span>Price ({items.reduce((s, i) => s + i.qty, 0)} items)</span>
            <span>{formatINR(mrpTotal)}</span>
          </div>
          <div className="summary-row">
            <span>Discount</span>
            <span style={{ color: 'var(--green)', fontWeight: 600 }}>−{formatINR(productDiscount)}</span>
          </div>
          {couponDiscount > 0 && (
            <div className="summary-row">
              <span>Coupon ({coupon.code})</span>
              <span style={{ color: 'var(--green)', fontWeight: 600 }}>−{formatINR(couponDiscount)}</span>
            </div>
          )}
          <div className="summary-row">
            <span>Delivery Charges</span>
            <span style={{ color: deliveryFee === 0 ? 'var(--green)' : undefined, fontWeight: 600 }}>
              {deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}
            </span>
          </div>

          <div className="summary-row summary-total">
            <span>Total Amount</span>
            <span>{formatINR(finalAmount)}</span>
          </div>

          <div style={{ color: 'var(--green)', fontSize: 13, fontWeight: 700, margin: '10px 0 14px' }}>
            You will save {formatINR(totalSavings)} on this order!
          </div>

          {/* Coupon Form */}
          <form onSubmit={applyCoupon} style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>
              <Tag size={14} color="var(--brand)" /> Have a Coupon?
            </label>
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                className="form-input"
                placeholder="LYNXES10 / QUITEGOOD"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                style={{ padding: '7px 10px', fontSize: 13 }}
              />
              <button type="submit" className="btn btn-outline btn-sm">Apply</button>
            </div>
            {couponMsg && <div style={{ color: '#b91c1c', fontSize: 12, marginTop: 6 }}>{couponMsg}</div>}
          </form>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 16, fontSize: 12, color: 'var(--text-muted)' }}>
            <ShieldCheck size={16} color="var(--green)" />
            <span>Safe and Secure Payments. 100% Authentic products.</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
