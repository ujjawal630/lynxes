import { useState, useEffect } from 'react';
import { Plus, Trash2, ShieldCheck, Package, ShoppingBag, IndianRupee } from 'lucide-react';
import { apiRequest, formatINR } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AdminPage() {
  const { user, setAuthModalOpen } = useAuth();
  const { addToast } = useToast();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({
    title: '',
    brand: '',
    category: 'Electronics',
    price: '',
    mrp: '',
    image: '',
    description: '',
    flashDeal: false,
  });

  const loadData = () => {
    apiRequest('/products?limit=50').then((d) => setProducts(d.products || []));
    apiRequest('/orders?all=true').then((d) => setOrders(d.orders || [])).catch(() => {});
  };

  useEffect(() => {
    if (user?.role === 'admin') loadData();
  }, [user]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="container" style={{ marginTop: 32 }}>
        <div className="section-card" style={{ textAlign: 'center', padding: '64px 20px' }}>
          <ShieldCheck size={48} color="var(--brand)" style={{ margin: '0 auto 12px' }} />
          <h2>Seller / Admin Portal</h2>
          <p style={{ color: 'var(--text-muted)', margin: '8px 0 18px', fontSize: 14 }}>
            Sign in with admin account (<strong>admin@lynxes.in</strong> / <strong>admin123</strong>) to manage inventory & orders.
          </p>
          <button className="btn btn-primary" onClick={() => setAuthModalOpen(true)}>Login as Admin</button>
        </div>
      </div>
    );
  }

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/products', { method: 'POST', body: JSON.stringify(form) });
      addToast('Product added to Lynxes catalog!', 'success');
      setForm({ title: '', brand: '', category: 'Electronics', price: '', mrp: '', image: '', description: '', flashDeal: false });
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    await apiRequest(`/products/${id}`, { method: 'DELETE' });
    addToast('Product deleted.');
    loadData();
  };

  const handleStatusChange = async (orderId, status) => {
    await apiRequest(`/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    addToast(`Order status updated to ${status}.`, 'success');
    loadData();
  };

  const totalRevenue = orders.reduce((s, o) => s + (o.pricing?.finalAmount || 0), 0);

  return (
    <div className="container">
      <h1 style={{ fontSize: 24, marginTop: 18 }}>Lynxes Seller / Admin Dashboard</h1>

      <div className="trust-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="trust-item">
          <div className="trust-icon"><ShoppingBag size={22} /></div>
          <div><strong>{products.length}</strong><span>Active Catalog Products</span></div>
        </div>
        <div className="trust-item">
          <div className="trust-icon"><Package size={22} /></div>
          <div><strong>{orders.length}</strong><span>Total Orders</span></div>
        </div>
        <div className="trust-item">
          <div className="trust-icon"><IndianRupee size={22} /></div>
          <div><strong>{formatINR(totalRevenue)}</strong><span>Gross Merchandise Value</span></div>
        </div>
      </div>

      {/* Add Product Form */}
      <div className="section-card">
        <div className="section-header">
          <h2 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Plus size={18} /> Add New Product
          </h2>
        </div>
        <form onSubmit={handleAddProduct} style={{ padding: 20, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          <input className="form-input" required placeholder="Product Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input className="form-input" required placeholder="Brand Name" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
          <select className="form-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {['Mobiles', 'Laptops', 'Electronics', 'Fashion', 'Footwear', 'Watches', 'Home', 'Beauty'].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input className="form-input" required type="number" placeholder="Selling Price (₹)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          <input className="form-input" type="number" placeholder="MRP (₹)" value={form.mrp} onChange={(e) => setForm({ ...form, mrp: e.target.value })} />
          <input className="form-input" required placeholder="Image URL (https://...)" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
          <input className="form-input" placeholder="Short description" style={{ gridColumn: 'span 2' }} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <button type="submit" className="btn btn-primary">Publish Product</button>
        </form>
      </div>

      {/* Orders Manager */}
      <div className="section-card">
        <div className="section-header">
          <h2 className="section-title">Manage Customer Orders</h2>
        </div>
        <div style={{ overflowX: 'auto', padding: 16 }}>
          <table className="specs-table">
            <thead>
              <tr style={{ textAlign: 'left', color: 'var(--text-muted)', fontSize: 12 }}>
                <th style={{ padding: 10 }}>Order #</th>
                <th style={{ padding: 10 }}>Customer</th>
                <th style={{ padding: 10 }}>Amount</th>
                <th style={{ padding: 10 }}>Payment</th>
                <th style={{ padding: 10 }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td><strong>{o.orderNumber}</strong></td>
                  <td>{o.address?.fullName} ({o.address?.city})</td>
                  <td><strong>{formatINR(o.pricing?.finalAmount)}</strong></td>
                  <td>{o.paymentMethod}</td>
                  <td>
                    <select
                      className="form-input"
                      style={{ width: 170, padding: '5px 8px', fontSize: 13 }}
                      value={o.status}
                      onChange={(e) => handleStatusChange(o._id, e.target.value)}
                    >
                      {['Placed', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Catalog Manager */}
      <div className="section-card">
        <div className="section-header">
          <h2 className="section-title">Product Inventory ({products.length})</h2>
        </div>
        <div style={{ overflowX: 'auto', padding: 16 }}>
          <table className="specs-table">
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td style={{ width: 64 }}>
                    <img src={p.image} alt="" style={{ width: 42, height: 42, objectFit: 'contain' }} />
                  </td>
                  <td><strong>{p.title}</strong><div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{p.brand} • {p.category}</div></td>
                  <td><strong>{formatINR(p.price)}</strong></td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(p._id)} style={{ color: '#b91c1c' }}>
                      <Trash2 size={14} /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
