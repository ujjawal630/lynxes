import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Zap, ArrowRight } from 'lucide-react';
import { formatINR } from '../api/client';

const SLIDES = [
  {
    kicker: 'The Lynxes Crimson Sale',
    title: 'Flagship Tech. Quite Good Prices.',
    subtitle: 'Save up to 35% on iPhone 13 Pro, MacBook Pro M3 & AirPods Max with instant bank offers.',
    ctaText: 'Shop Mobiles & Tech',
    ctaLink: '/products?category=Mobiles',
    bg: 'linear-gradient(125deg, #4a1114 0%, #88292c 55%, #b23a3f 100%)',
    cardTitle: 'iPhone 13 Pro',
    cardPrice: 79999,
    cardTag: '33% OFF',
    image: 'https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/thumbnail.webp',
  },
  {
    kicker: 'Creator Workstations',
    title: 'Power Up Your Studio Setup',
    subtitle: 'MacBook Pro, Asus Zenbook Duo & Dell XPS — verified warranty + free next-day delivery.',
    ctaText: 'Explore Laptops',
    ctaLink: '/products?category=Laptops',
    bg: 'linear-gradient(125deg, #1e1b2e 0%, #3d1624 55%, #88292c 100%)',
    cardTitle: 'MacBook Pro 14"',
    cardPrice: 164990,
    cardTag: 'FLAT ₹34K OFF',
    image: 'https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/thumbnail.webp',
  },
  {
    kicker: 'Streetwear Drops',
    title: 'Crimson Heat & Everyday Style',
    subtitle: 'Step into authentic Nike Air Jordans, Puma trainers & sharp flannel layers. Use LYNXES10.',
    ctaText: 'Shop Footwear',
    ctaLink: '/products?category=Footwear',
    bg: 'linear-gradient(125deg, #271515 0%, #631b1d 52%, #c2410c 100%)',
    cardTitle: 'Air Jordan 1 OG',
    cardPrice: 11995,
    cardTag: 'HOT DROP',
    image: 'https://cdn.dummyjson.com/product-images/mens-shoes/nike-air-jordan-1-red-and-black/thumbnail.webp',
  },
];

export default function HeroCarousel() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % SLIDES.length);
    }, 5200);
    return () => clearInterval(id);
  }, []);

  const slide = SLIDES[index];
  const prev = () => setIndex((i) => (i - 1 + SLIDES.length) % SLIDES.length);
  const next = () => setIndex((i) => (i + 1) % SLIDES.length);

  return (
    <div className="hero-wrap">
      <div className="hero-carousel" style={{ background: slide.bg }}>
        <div className="hero-slide">
          <div>
            <div className="hero-kicker">
              <Zap size={13} fill="#fde68a" color="#fde68a" />
              {slide.kicker}
            </div>
            <h1 className="hero-title">{slide.title}</h1>
            <p className="hero-subtitle">{slide.subtitle}</p>
            <div className="hero-actions">
              <Link to={slide.ctaLink} className="btn btn-gold">
                {slide.ctaText} <ArrowRight size={16} />
              </Link>
              <Link to="/products?flashDeal=true" className="btn" style={{ background: 'rgba(255,255,255,0.16)', color: '#fff', border: '1px solid rgba(255,255,255,0.3)' }}>
                View Flash Deals
              </Link>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-product-card">
              <img src={slide.image} alt={slide.cardTitle} />
              <span
                style={{
                  display: 'inline-block',
                  background: 'var(--brand)',
                  color: '#fff',
                  fontSize: 10.5,
                  fontWeight: 800,
                  padding: '2px 9px',
                  borderRadius: 999,
                  marginBottom: 4,
                }}
              >
                {slide.cardTag}
              </span>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{slide.cardTitle}</div>
              <div style={{ fontWeight: 800, fontSize: 18, color: 'var(--brand)' }}>
                From {formatINR(slide.cardPrice)}
              </div>
            </div>
          </div>
        </div>

        <button className="hero-arrow prev" onClick={prev} aria-label="Previous slide">
          <ChevronLeft size={22} />
        </button>
        <button className="hero-arrow next" onClick={next} aria-label="Next slide">
          <ChevronRight size={22} />
        </button>

        <div className="hero-dots">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              className={`hero-dot ${i === index ? 'active' : ''}`}
              onClick={() => setIndex(i)}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
