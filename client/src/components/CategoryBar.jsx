import { Link } from 'react-router-dom';
import {
  Smartphone,
  Laptop,
  Headphones,
  Shirt,
  Footprints,
  Watch,
  Armchair,
  Sparkles,
  LayoutGrid,
} from 'lucide-react';

const ICON_MAP = {
  Smartphone,
  Laptop,
  Headphones,
  Shirt,
  Footprints,
  Watch,
  Armchair,
  Sparkles,
};

export default function CategoryBar({ categories = [], activeCategory = '' }) {
  return (
    <div className="category-bar">
      <div className="category-list">
        <Link to="/products" className={`cat-item ${!activeCategory ? 'active' : ''}`}>
          <div className="cat-icon-box">
            <LayoutGrid size={22} />
          </div>
          <span className="cat-label">All Deals</span>
        </Link>
        {categories.map((cat) => {
          const Icon = ICON_MAP[cat.icon] || Sparkles;
          const isActive = activeCategory.toLowerCase() === cat.id.toLowerCase();
          return (
            <Link
              key={cat.id}
              to={`/products?category=${encodeURIComponent(cat.id)}`}
              className={`cat-item ${isActive ? 'active' : ''}`}
            >
              <div className="cat-icon-box">
                <Icon size={22} />
              </div>
              <span className="cat-label">{cat.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
