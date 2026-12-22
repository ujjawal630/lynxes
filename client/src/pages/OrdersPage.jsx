import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Package, Heart, Check } from 'lucide-react';
import { apiRequest, formatINR } from '../api/client';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';

const STATUS_STEPS = ['Confirmed', 'Shipped', 'Out for Delivery', 'Delivered'];

export default function OrdersPage() {
  const { user, setAuthModalOpen } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get('tab') || 'orders';

  const [orders, setOrders] = useState([]);
  const [wishlistProducts, setWishlistProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    Promise.all([apiRequest('/orders'), apiRequest('/products?limit=40')])
      .then(([ordData, prodData]) => {
        setOrders(ordData.orders || []);
        const wSet = new Set((user.wishlist || []).map(String));
        setWishlistProducts((prodData.products || []).filter((p) => wSet.has(String(p._id))));
      })
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="container" style={{ marginTop: 32 }}>
        <div className="section-card" style={{ textAlign: 'center', padding: '64px 20px' }}>
          <h2>Sign in to view your Orders & Wishlist</h2>
          <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={() => setAuthModalOpen(true)}>
            Login to Lynxes
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="section-card" style={{ marginTop: 16 }}>
        <div className="section-header">
          <div style={{ display: 'flex', gap: 18 }}>
            <button
              className={`sort-tab ${tab === 'orders' ? 'active' : ''}`}
              onClick={() => setSearchParams({})}
              style={{ fontSize: 15, display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <Package size={16} /> My Orders ({orders.length})
            </button>
            <button
              className={`sort-tab ${tab === 'wishlist' ? 'active' : ''}`}
              onClick={() => setSearchParams({ tab: 'wishlist' })}
              style={{ fontSize: 15, display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <Heart size={16} /> Wishlist ({wishlistProducts.length})
            </button>
          </div>
          <span className="assured-badge">✦ {user.lynxCoins || 0} LynxCoins Available</span>
        </div>

        <div style={{ padding: 20 }}>
          {loading ? (
            <p>Loading...</p>
          ) : tab === 'wishlist' ? (
            wishlistProducts.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <p style={{ color: 'var(--text-muted)', marginBottom: 14 }}>Your wishlist is empty.</p>
                <Link to="/products" className="btn btn-primary btn-sm">Explore Products</Link>
              </div>
            ) : (
              <div className="product-shelf" style={{ padding: 0 }}>
                {wishlistProducts.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>
            )
          ) : orders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <p style={{ color: 'var(--text-muted)', marginBottom: 14 }}>You haven't placed any orders yet.</p>
              <Link to="/products" className="btn btn-primary btn-sm">Start Shopping</Link>
            </div>
          ) : (
            orders.map((ord) => {
              const currentStepIdx = STATUS_STEPS.indexOf(ord.status);
              return (
                <div
                  key={ord._id}
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: 10,
                    padding: 18,
                    marginBottom: 16,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, paddingBottom: 12, borderBottom: '1px solid #f1f3f5' }}>
                    <div>
                      <strong style={{ fontSize: 15 }}>Order #{ord.orderNumber}</strong>
                      <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                        Placed on {new Date(ord.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })} • {ord.paymentMethod}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <strong style={{ fontSize: 17, color: 'var(--brand)' }}>{formatINR(ord.pricing?.finalAmount)}</strong>
                      <div style={{ fontSize: 12, color: 'var(--green)', fontWeight: 700 }}>
                        +{ord.pricing?.coinsEarned || 0} LynxCoins Earned
                      </div>
                    </div>
                  </div>

                  {ord.items.map((item, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 0' }}>
                      <img src={item.image} alt={item.title} style={{ width: 64, height: 64, objectFit: 'contain', background: '#fafafa', borderRadius: 6, padding: 4 }} />
                      <div style={{ flex: 1 }}>
                        <strong style={{ fontSize: 14 }}>{item.title}</strong>
                        <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                          Qty: {item.qty} • {formatINR(item.price)}
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Tracking Timeline */}
                  <div className="timeline">
                    {STATUS_STEPS.map((st, idx) => (
                      <div key={st} className={`timeline-step ${idx <= currentStepIdx ? 'done' : ''}`}>
                        <div className="timeline-dot">
                          {idx <= currentStepIdx && <Check size={12} strokeWidth={3} />}
                        </div>
                        <span>{st}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
