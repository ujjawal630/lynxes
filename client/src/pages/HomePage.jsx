import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Clock, ArrowRight, ShieldCheck, Truck, RotateCcw, Award } from 'lucide-react';
import { apiRequest } from '../api/client';
import CategoryBar from '../components/CategoryBar';
import HeroCarousel from '../components/HeroCarousel';
import ProductCard from '../components/ProductCard';
import ProductSkeleton from '../components/ProductSkeleton';

function useCountdown(initialSeconds = 5 * 3600 + 42 * 60 + 18) {
  const [left, setLeft] = useState(initialSeconds);
  useEffect(() => {
    const id = setInterval(() => setLeft((s) => (s > 0 ? s - 1 : initialSeconds)), 1000);
    return () => clearInterval(id);
  }, [initialSeconds]);
  const hrs = String(Math.floor(left / 3600)).padStart(2, '0');
  const mins = String(Math.floor((left % 3600) / 60)).padStart(2, '0');
  const secs = String(left % 60).padStart(2, '0');
  return `${hrs}h : ${mins}m : ${secs}s`;
}

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const timer = useCountdown();

  useEffect(() => {
    Promise.all([apiRequest('/products/meta'), apiRequest('/products?limit=40')])
      .then(([meta, prodData]) => {
        setCategories(meta.categories || []);
        setProducts(prodData.products || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const flashDeals = products.filter((p) => p.flashDeal).slice(0, 5);
  const techShelf = products.filter((p) => ['Mobiles', 'Laptops', 'Electronics'].includes(p.category)).slice(0, 5);
  const styleShelf = products.filter((p) => ['Fashion', 'Footwear', 'Watches'].includes(p.category)).slice(0, 5);
  const homeBeautyShelf = products.filter((p) => ['Home', 'Beauty'].includes(p.category)).slice(0, 5);

  return (
    <div>
      <CategoryBar categories={categories} />

      <div className="container">
        <HeroCarousel />

        {/* Flash Deals Shelf */}
        <section className="section-card">
          <div className="section-header">
            <div className="section-title-group">
              <h2 className="section-title">⚡ Deals of the Day</h2>
              <span className="countdown-pill">
                <Clock size={14} /> Ends in {timer}
              </span>
            </div>
            <Link to="/products?flashDeal=true" className="btn btn-primary btn-sm">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          {loading ? (
            <ProductSkeleton count={5} />
          ) : (
            <div className="product-shelf">
              {flashDeals.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}
        </section>

        {/* Trust Bar */}
        <div className="trust-grid">
          <div className="trust-item">
            <div className="trust-icon"><ShieldCheck size={22} /></div>
            <div><strong>Lynxes Assured</strong><span>Quality & warranty verified</span></div>
          </div>
          <div className="trust-item">
            <div className="trust-icon"><Truck size={22} /></div>
            <div><strong>Free Fast Delivery</strong><span>On orders above ₹499</span></div>
          </div>
          <div className="trust-item">
            <div className="trust-icon"><RotateCcw size={22} /></div>
            <div><strong>7-Day Replacement</strong><span>Hassle-free doorstep pickup</span></div>
          </div>
          <div className="trust-item">
            <div className="trust-icon"><Award size={22} /></div>
            <div><strong>LynxCoins Rewards</strong><span>Earn on every purchase</span></div>
          </div>
        </div>

        {/* Electronics & Tech */}
        <section className="section-card">
          <div className="section-header">
            <div className="section-title-group">
              <h2 className="section-title">Best of Mobiles, Laptops & Audio</h2>
            </div>
            <Link to="/products?category=Electronics" className="btn btn-outline btn-sm">
              Explore Tech <ArrowRight size={14} />
            </Link>
          </div>
          {loading ? (
            <ProductSkeleton count={5} />
          ) : (
            <div className="product-shelf">
              {techShelf.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}
        </section>

        {/* 3 Promo Category Banners */}
        <div className="promo-grid">
          <Link
            to="/products?category=Laptops"
            className="promo-tile"
            style={{ background: 'linear-gradient(135deg, #3d1012, #88292c)' }}
          >
            <div>
              <span style={{ fontSize: 11, fontWeight: 700, color: '#fde68a', textTransform: 'uppercase' }}>
                Pro Workstations
              </span>
              <h3>Up to ₹35,000 Off Laptops</h3>
              <p>MacBook Pro, Dell XPS & Asus Zenbook Duo</p>
            </div>
            <span style={{ fontSize: 13, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              Shop Now <ArrowRight size={14} />
            </span>
          </Link>

          <Link
            to="/products?category=Footwear"
            className="promo-tile"
            style={{ background: 'linear-gradient(135deg, #1f2937, #631b1d)' }}
          >
            <div>
              <span style={{ fontSize: 11, fontWeight: 700, color: '#fde68a', textTransform: 'uppercase' }}>
                Sneaker Edit
              </span>
              <h3>Iconic Crimson Kicks</h3>
              <p>Authentic Nike & Puma drops starting ₹4,499</p>
            </div>
            <span style={{ fontSize: 13, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              Shop Now <ArrowRight size={14} />
            </span>
          </Link>

          <Link
            to="/products?category=Beauty"
            className="promo-tile"
            style={{ background: 'linear-gradient(135deg, #7c2d12, #b45309)' }}
          >
            <div>
              <span style={{ fontSize: 11, fontWeight: 700, color: '#fef3c7', textTransform: 'uppercase' }}>
                Coupon: QUITEGOOD
              </span>
              <h3>Flat ₹500 Off Fragrances</h3>
              <p>Calvin Klein & beauty essentials above ₹2,499</p>
            </div>
            <span style={{ fontSize: 13, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              Grab Offer <ArrowRight size={14} />
            </span>
          </Link>
        </div>

        {/* Fashion & Footwear */}
        <section className="section-card">
          <div className="section-header">
            <h2 className="section-title">Trending in Fashion, Sneakers & Watches</h2>
            <Link to="/products?category=Fashion" className="btn btn-outline btn-sm">
              See All Style <ArrowRight size={14} />
            </Link>
          </div>
          {loading ? (
            <ProductSkeleton count={5} />
          ) : (
            <div className="product-shelf">
              {styleShelf.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}
        </section>

        {/* Home & Beauty */}
        <section className="section-card">
          <div className="section-header">
            <h2 className="section-title">Home Living, Fragrances & Beauty</h2>
            <Link to="/products?category=Home" className="btn btn-outline btn-sm">
              Explore Living <ArrowRight size={14} />
            </Link>
          </div>
          {loading ? (
            <ProductSkeleton count={5} />
          ) : (
            <div className="product-shelf">
              {homeBeautyShelf.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
