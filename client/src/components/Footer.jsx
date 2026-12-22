import { Link } from 'react-router-dom';
import { ShieldCheck, Truck, CreditCard, RotateCcw } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <img
              src="/assets/lynxes-logo-white.png"
              alt="Lynxes — Quite Good"
              style={{ height: 86, width: 'auto', marginBottom: 12 }}
            />
            <p style={{ fontSize: 13, maxWidth: 320, color: '#c2b4b0' }}>
              Lynxes — <em>Quite Good</em> shopping across mobiles, laptops, electronics, fashion, footwear, and living.
              Powered by a modern MERN stack architecture.
            </p>
          </div>
          <div>
            <h4>Shop Categories</h4>
            <Link to="/products?category=Mobiles">Mobiles & Tablets</Link>
            <Link to="/products?category=Laptops">Laptops & Ultrabooks</Link>
            <Link to="/products?category=Electronics">Audio & Smart Home</Link>
            <Link to="/products?category=Fashion">Fashion & Bags</Link>
            <Link to="/products?category=Footwear">Sneakers & Footwear</Link>
          </div>
          <div>
            <h4>Customer Care</h4>
            <Link to="/orders">Track Your Order</Link>
            <Link to="/cart">Shopping Cart</Link>
            <Link to="/products?flashDeal=true">Today's Flash Deals</Link>
            <Link to="/admin">Seller / Admin Portal</Link>
          </div>
          <div>
            <h4>Lynxes Promise</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9, fontSize: 13 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ShieldCheck size={15} color="#fde68a" /> 100% Genuine Products
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Truck size={15} color="#fde68a" /> Free Express Shipping
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <RotateCcw size={15} color="#fde68a" /> Easy 7-Day Returns
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CreditCard size={15} color="#fde68a" /> UPI, Cards & COD
              </span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 Lynxes Retail Pvt. Ltd. — Quite Good. Demo MERN Stack Build.</span>
          <span>MongoDB • Express.js • React 19 • Node.js</span>
        </div>
      </div>
    </footer>
  );
}
