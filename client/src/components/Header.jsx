import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingCart,
  Heart,
  User,
  ChevronDown,
  Package,
  ShieldCheck,
  LogOut,
  MapPin,
  Sparkles,
  Store,
} from 'lucide-react';
import { apiRequest, formatINR } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Header() {
  const { user, setAuthModalOpen, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggest, setShowSuggest] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pincode, setPincode] = useState(() => localStorage.getItem('lynxes_pin') || '110001');
  const searchRef = useRef(null);

  useEffect(() => {
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const data = await apiRequest(`/products/suggestions?q=${encodeURIComponent(query)}`);
        setSuggestions(data.suggestions || []);
      } catch {
        setSuggestions([]);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggest(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setShowSuggest(false);
    navigate(query.trim() ? `/products?q=${encodeURIComponent(query.trim())}` : '/products');
  };

  const handlePinChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 6);
    setPincode(val);
    if (val.length === 6) localStorage.setItem('lynxes_pin', val);
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="logo-link" aria-label="Lynxes Home">
          <img src="/assets/lynxes-mark-white.png" alt="Lynxes shield emblem" className="logo-mark" />
          <div className="logo-text">
            <span className="logo-name">LYNXES</span>
            <span className="logo-tagline">
              QUITE GOOD <Sparkles size={10} />
            </span>
          </div>
        </Link>

        <div className="search-wrapper" ref={searchRef}>
          <form className="search-form" onSubmit={handleSubmit}>
            <input
              type="text"
              className="search-input"
              placeholder="Search for mobiles, laptops, sneakers, brands and more..."
              value={query}
              onFocus={() => setShowSuggest(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowSuggest(true);
              }}
            />
            <button type="submit" className="search-btn" aria-label="Search">
              <Search size={19} />
            </button>
          </form>

          {showSuggest && suggestions.length > 0 && (
            <div className="search-dropdown">
              {suggestions.map((item) => (
                <Link
                  key={item._id}
                  to={`/product/${item.slug || item._id}`}
                  className="suggestion-item"
                  onClick={() => {
                    setShowSuggest(false);
                    setQuery('');
                  }}
                >
                  <img src={item.image} alt={item.title} />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="suggestion-title">{item.title}</div>
                    <div className="suggestion-meta">
                      in {item.category} • {item.brand}
                    </div>
                  </div>
                  <strong style={{ fontSize: 13, color: 'var(--brand)' }}>{formatINR(item.price)}</strong>
                </Link>
              ))}
            </div>
          )}
        </div>

        <nav className="nav-actions">
          {user ? (
            <div
              className="account-dropdown-wrap"
              onMouseEnter={() => setMenuOpen(true)}
              onMouseLeave={() => setMenuOpen(false)}
            >
              <button
                className="nav-item"
                onClick={() => setMenuOpen((o) => !o)}
              >
                <User size={18} />
                <span>{user.name.split(' ')[0]}</span>
                <ChevronDown size={14} />
              </button>
              {menuOpen && (
                <div className="account-menu">
                  <div className="account-menu-header">
                    <strong>{user.name}</strong>
                    <span>✦ {user.lynxCoins || 0} LynxCoins</span>
                  </div>
                  <Link to="/orders" onClick={() => setMenuOpen(false)}>
                    <Package size={15} /> My Orders
                  </Link>
                  <Link to="/orders?tab=wishlist" onClick={() => setMenuOpen(false)}>
                    <Heart size={15} /> Wishlist ({user.wishlist?.length || 0})
                  </Link>
                  {user.role === 'admin' && (
                    <Link to="/admin" onClick={() => setMenuOpen(false)}>
                      <ShieldCheck size={15} /> Seller / Admin Panel
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      logout();
                    }}
                  >
                    <LogOut size={15} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button className="nav-login-btn" onClick={() => setAuthModalOpen(true)}>
              Login
            </button>
          )}

          <Link to="/products?flashDeal=true" className="nav-item">
            <Store size={17} />
            <span>Deals</span>
          </Link>

          <Link to="/cart" className="nav-item" aria-label="Cart">
            <ShoppingCart size={20} />
            {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
            <span>Cart</span>
          </Link>
        </nav>
      </div>

      <div className="subnav-strip">
        <div className="subnav-inner">
          <div className="pincode-pill">
            <MapPin size={13} />
            <span>Deliver to</span>
            <input
              type="text"
              value={pincode}
              onChange={handlePinChange}
              aria-label="Delivery pincode"
            />
          </div>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <span>Use code <strong style={{ color: '#fde68a' }}>LYNXES10</strong> for 10% off</span>
            <span style={{ opacity: 0.7 }}>•</span>
            <span>Free Express Delivery above ₹499</span>
          </div>
        </div>
      </div>
    </header>
  );
}
