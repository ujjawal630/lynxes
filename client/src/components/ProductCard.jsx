import { Link } from 'react-router-dom';
import { Heart, Star, ShoppingCart } from 'lucide-react';
import { formatINR, getDiscountPercent } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { user, toggleWishlist } = useAuth();
  const { addToCart } = useCart();

  const discount = getDiscountPercent(product.mrp, product.price);
  const isWishlisted = user?.wishlist?.includes(String(product._id));

  return (
    <article className="product-card">
      <button
        className={`wishlist-btn ${isWishlisted ? 'active' : ''}`}
        onClick={(e) => {
          e.preventDefault();
          toggleWishlist(product._id);
        }}
        aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
      >
        <Heart size={15} fill={isWishlisted ? 'currentColor' : 'none'} />
      </button>

      <Link to={`/product/${product.slug || product._id}`} className="product-thumb">
        <img
          src={product.image}
          alt={product.title}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = '/assets/lynxes-mark.png';
          }}
        />
      </Link>

      <div className="product-brand">{product.brand}</div>

      <Link to={`/product/${product.slug || product._id}`} className="product-title" title={product.title}>
        {product.title}
      </Link>

      <div className="product-meta-row">
        <span className="rating-pill">
          {Number(product.rating || 4.3).toFixed(1)} <Star size={10} fill="#fff" />
        </span>
        <span className="review-count">({(product.reviewCount || 0).toLocaleString('en-IN')})</span>
        {product.assured && (
          <span className="assured-badge">
            <img src="/assets/lynxes-mark.png" alt="" /> Assured
          </span>
        )}
      </div>

      <div className="price-row">
        <span className="price-now">{formatINR(product.price)}</span>
        {discount > 0 && (
          <>
            <span className="price-mrp">{formatINR(product.mrp)}</span>
            <span className="discount-text">{discount}% off</span>
          </>
        )}
      </div>

      <button
        className="btn btn-outline card-add-btn"
        onClick={() => addToCart(product, 1)}
      >
        <ShoppingCart size={14} /> Add to Cart
      </button>
    </article>
  );
}
