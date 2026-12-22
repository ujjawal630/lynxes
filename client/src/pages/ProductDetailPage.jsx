import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Star,
  ShoppingCart,
  Zap,
  Heart,
  MapPin,
  Tag,
  CheckCircle2,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { apiRequest, formatINR, getDiscountPercent } from '../api/client';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ProductCard from '../components/ProductCard';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user, setAuthModalOpen, toggleWishlist } = useAuth();
  const { addToast } = useToast();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState('');
  const [color, setColor] = useState('');
  const [size, setSize] = useState('');
  const [pincode, setPincode] = useState(() => localStorage.getItem('lynxes_pin') || '110001');
  const [pinMsg, setPinMsg] = useState('');

  // Review state
  const [rating, setRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    apiRequest(`/products/${id}`)
      .then((data) => {
        setProduct(data.product);
        setRelated(data.related || []);
        setActiveImg(data.product.images?.[0] || data.product.image);
        setColor(data.product.variants?.colors?.[0] || '');
        setSize(data.product.variants?.sizes?.[0] || '');
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="container" style={{ marginTop: 20 }}>
        <div className="pdp-card">
          <div className="skeleton" style={{ height: 400 }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="skeleton" style={{ height: 26, width: '70%' }} />
            <div className="skeleton" style={{ height: 38, width: '40%' }} />
            <div className="skeleton" style={{ height: 120 }} />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '80px 16px' }}>
        <h2>Product not found</h2>
        <Link to="/products" className="btn btn-primary" style={{ marginTop: 14 }}>Browse Catalog</Link>
      </div>
    );
  }

  const discount = getDiscountPercent(product.mrp, product.price);
  const isWishlisted = user?.wishlist?.includes(String(product._id));
  const images = product.images?.length ? product.images : [product.image];

  const handleBuyNow = () => {
    addToCart(product, 1, { color, size });
    navigate('/cart');
  };

  const checkPincode = () => {
    if (!/^\d{6}$/.test(pincode)) {
      setPinMsg('Enter a valid 6-digit Indian pincode.');
      return;
    }
    localStorage.setItem('lynxes_pin', pincode);
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + (product.deliveryDays || 2));
    setPinMsg(
      `Express delivery available to ${pincode} by ${deliveryDate.toLocaleDateString('en-IN', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      })} • FREE`
    );
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      setAuthModalOpen(true);
      addToast('Please log in to write a review.', 'info');
      return;
    }
    try {
      const data = await apiRequest(`/products/${product._id}/reviews`, {
        method: 'POST',
        body: JSON.stringify({ rating, title: revTitle, comment: revComment }),
      });
      setProduct(data.product);
      setRevTitle('');
      setRevComment('');
      addToast('Thank you! Your review has been published.', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="container">
      <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 14 }}>
        <Link to="/">Home</Link> / <Link to={`/products?category=${product.category}`}>{product.category}</Link> /{' '}
        <span style={{ color: 'var(--text)' }}>{product.title}</span>
      </div>

      <div className="pdp-card">
        {/* Left Gallery & Sticky Actions */}
        <div className="pdp-gallery">
          <div className="pdp-main-img">
            <img src={activeImg} alt={product.title} />
          </div>
          {images.length > 1 && (
            <div className="pdp-thumbs">
              {images.map((img, i) => (
                <button
                  key={i}
                  className={`pdp-thumb-btn ${activeImg === img ? 'active' : ''}`}
                  onClick={() => setActiveImg(img)}
                >
                  <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </button>
              ))}
            </div>
          )}
          <div className="pdp-cta-row">
            <button
              className="btn btn-gold"
              onClick={() => addToCart(product, 1, { color, size })}
            >
              <ShoppingCart size={18} /> ADD TO CART
            </button>
            <button className="btn btn-buy" onClick={handleBuyNow}>
              <Zap size={18} /> BUY NOW
            </button>
          </div>
        </div>

        {/* Right Details */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--brand)', textTransform: 'uppercase' }}>
              {product.brand}
            </span>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => toggleWishlist(product._id)}
              style={{ color: isWishlisted ? 'var(--brand)' : undefined }}
            >
              <Heart size={15} fill={isWishlisted ? 'currentColor' : 'none'} />
              {isWishlisted ? 'Saved' : 'Wishlist'}
            </button>
          </div>

          <h1 className="pdp-title">{product.title}</h1>

          <div className="product-meta-row" style={{ gap: 10 }}>
            <span className="rating-pill" style={{ fontSize: 13, padding: '3px 9px' }}>
              {Number(product.rating).toFixed(1)} <Star size={12} fill="#fff" />
            </span>
            <span style={{ fontSize: 13.5, color: 'var(--text-secondary)', fontWeight: 500 }}>
              {(product.reviewCount || 0).toLocaleString('en-IN')} Ratings & Reviews
            </span>
            {product.assured && (
              <span className="assured-badge">
                <img src="/assets/lynxes-mark.png" alt="" /> Lynxes Assured
              </span>
            )}
          </div>

          <div className="pdp-price-block">
            <span className="pdp-price">{formatINR(product.price)}</span>
            {discount > 0 && (
              <>
                <span className="pdp-mrp">{formatINR(product.mrp)}</span>
                <span style={{ color: 'var(--green)', fontSize: 16, fontWeight: 800 }}>
                  {discount}% off
                </span>
              </>
            )}
          </div>

          {/* Offers */}
          <div style={{ background: '#fafafa', border: '1px solid var(--border)', borderRadius: 8, padding: 14, marginBottom: 18 }}>
            <strong style={{ display: 'block', fontSize: 13.5, marginBottom: 8 }}>Available Offers</strong>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <Tag size={14} color="var(--green)" />
                <span><strong>Special Code:</strong> Apply <code>LYNXES10</code> for 10% off (up to ₹3,000)</span>
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <Tag size={14} color="var(--green)" />
                <span><strong>Flat Bonus:</strong> Apply <code>QUITEGOOD</code> for ₹500 off orders above ₹2,499</span>
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <ShieldCheck size={14} color="var(--brand)" />
                <span>Earn <strong>{Math.floor(product.price / 100)} LynxCoins</strong> on this purchase</span>
              </span>
            </div>
          </div>

          {/* Variants */}
          {product.variants?.colors?.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <strong style={{ display: 'block', fontSize: 13, marginBottom: 8 }}>
                Color: <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{color}</span>
              </strong>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {product.variants.colors.map((c) => (
                  <button
                    key={c}
                    className={`variant-chip ${color === c ? 'active' : ''}`}
                    onClick={() => setColor(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.variants?.sizes?.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <strong style={{ display: 'block', fontSize: 13, marginBottom: 8 }}>
                Variant / Size: <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{size}</span>
              </strong>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {product.variants.sizes.map((s) => (
                  <button
                    key={s}
                    className={`variant-chip ${size === s ? 'active' : ''}`}
                    onClick={() => setSize(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Pincode Delivery Check */}
          <div className="pincode-box">
            <MapPin size={17} color="var(--brand)" />
            <span style={{ fontSize: 13.5, fontWeight: 600 }}>Delivery:</span>
            <input
              type="text"
              className="pincode-input"
              maxLength={6}
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
              placeholder="Enter pincode"
            />
            <button className="btn btn-outline btn-sm" onClick={checkPincode}>Check</button>
          </div>
          {pinMsg && (
            <div style={{ fontSize: 13, color: pinMsg.startsWith('Enter') ? '#b91c1c' : 'var(--green)', fontWeight: 600, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Truck size={15} /> {pinMsg}
            </div>
          )}

          {/* Highlights */}
          <div style={{ margin: '18px 0' }}>
            <h3 style={{ fontSize: 16, marginBottom: 8 }}>Highlights</h3>
            <ul style={{ paddingLeft: 18, fontSize: 14, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 5 }}>
              {(product.highlights || []).map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          </div>

          <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 18 }}>
            {product.description}
          </p>

          {/* Specs Table */}
          {product.specs && Object.keys(product.specs).length > 0 && (
            <div style={{ border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden', marginBottom: 24 }}>
              <div style={{ padding: '12px 14px', background: '#fafafa', fontWeight: 700, fontSize: 15, borderBottom: '1px solid var(--border)' }}>
                Specifications
              </div>
              <table className="specs-table">
                <tbody>
                  {Object.entries(product.specs).map(([k, v]) => (
                    <tr key={k}>
                      <td>{k}</td>
                      <td><strong>{v}</strong></td>
                    </tr>
                  ))}
                  <tr>
                    <td>Seller</td>
                    <td><strong>{product.seller || 'Lynxes Retail Pvt. Ltd.'}</strong></td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {/* Reviews */}
          <div style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 18 }}>
            <h3 style={{ fontSize: 17, marginBottom: 12 }}>Customer Ratings & Reviews</h3>

            <form onSubmit={submitReview} style={{ background: 'var(--bg)', padding: 14, borderRadius: 8, marginBottom: 16 }}>
              <strong style={{ display: 'block', fontSize: 13.5, marginBottom: 8 }}>Write a Review</strong>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: 12.5 }}>Rating:</span>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    style={{ background: 'none', border: 'none', color: n <= rating ? '#f59e0b' : '#d1d5db' }}
                  >
                    <Star size={18} fill={n <= rating ? '#f59e0b' : 'none'} />
                  </button>
                ))}
              </div>
              <input
                className="form-input"
                placeholder="Review headline (e.g. Quite good value!)"
                required
                value={revTitle}
                onChange={(e) => setRevTitle(e.target.value)}
                style={{ marginBottom: 8, background: '#fff' }}
              />
              <textarea
                className="form-input"
                rows={2}
                placeholder="Share your experience with this product..."
                required
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                style={{ marginBottom: 8, background: '#fff' }}
              />
              <button type="submit" className="btn btn-primary btn-sm">Submit Review</button>
            </form>

            {(!product.reviews || product.reviews.length === 0) ? (
              <p style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
                No written reviews yet. Be the first to review this product!
              </p>
            ) : (
              product.reviews.map((r, i) => (
                <div key={i} style={{ padding: '12px 0', borderBottom: '1px solid #f1f3f5' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span className="rating-pill">{r.rating} <Star size={9} fill="#fff" /></span>
                    <strong style={{ fontSize: 14 }}>{r.title}</strong>
                  </div>
                  <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginBottom: 4 }}>{r.comment}</p>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span>{r.userName}</span>
                    <CheckCircle2 size={12} color="var(--green)" />
                    <span>Certified Buyer</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="section-card">
          <div className="section-header">
            <h2 className="section-title">Similar Products You May Like</h2>
          </div>
          <div className="product-shelf">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
