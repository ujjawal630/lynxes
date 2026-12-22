import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import { apiRequest } from '../api/client';
import CategoryBar from '../components/CategoryBar';
import ProductCard from '../components/ProductCard';
import ProductSkeleton from '../components/ProductSkeleton';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const selectedBrand = searchParams.get('brand') || '';
  const minRating = searchParams.get('minRating') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const assured = searchParams.get('assured') === 'true';
  const flashDeal = searchParams.get('flashDeal') === 'true';
  const sort = searchParams.get('sort') || 'popular';

  useEffect(() => {
    apiRequest('/products/meta').then((meta) => {
      setCategories(meta.categories || []);
      setBrands(meta.brands || []);
    });
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (category) params.set('category', category);
    if (selectedBrand) params.set('brand', selectedBrand);
    if (minRating) params.set('minRating', minRating);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (assured) params.set('assured', 'true');
    if (flashDeal) params.set('flashDeal', 'true');
    params.set('sort', sort);

    apiRequest(`/products?${params.toString()}`)
      .then((data) => {
        setProducts(data.products || []);
        setTotal(data.total || 0);
      })
      .finally(() => setLoading(false));
  }, [q, category, selectedBrand, minRating, maxPrice, assured, flashDeal, sort]);

  const updateParam = (key, val) => {
    const next = new URLSearchParams(searchParams);
    if (!val) next.delete(key);
    else next.set(key, val);
    setSearchParams(next);
  };

  const toggleBrand = (b) => {
    const list = selectedBrand ? selectedBrand.split(',') : [];
    const idx = list.indexOf(b);
    if (idx === -1) list.push(b);
    else list.splice(idx, 1);
    updateParam('brand', list.join(','));
  };

  const clearAll = () => setSearchParams({});

  const activeBrandList = selectedBrand ? selectedBrand.split(',') : [];

  return (
    <div>
      <CategoryBar categories={categories} activeCategory={category} />

      <div className="container">
        <div className="plp-layout">
          {/* Left Sticky Filter Sidebar */}
          <aside className="filter-sidebar">
            <div className="filter-header">
              <strong style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 15 }}>
                <SlidersHorizontal size={16} color="var(--brand)" /> Filters
              </strong>
              <button
                onClick={clearAll}
                style={{ background: 'none', border: 'none', color: 'var(--brand)', fontSize: 12.5, fontWeight: 700 }}
              >
                CLEAR ALL
              </button>
            </div>

            <div className="filter-group">
              <h4>Category</h4>
              <label className="filter-option">
                <input
                  type="radio"
                  name="cat"
                  checked={!category}
                  onChange={() => updateParam('category', '')}
                />
                All Categories
              </label>
              {categories.map((c) => (
                <label key={c.id} className="filter-option">
                  <input
                    type="radio"
                    name="cat"
                    checked={category.toLowerCase() === c.id.toLowerCase()}
                    onChange={() => updateParam('category', c.id)}
                  />
                  {c.label}
                </label>
              ))}
            </div>

            <div className="filter-group">
              <h4>Max Price</h4>
              <select
                className="form-input"
                value={maxPrice}
                onChange={(e) => updateParam('maxPrice', e.target.value)}
                style={{ padding: '7px 10px', fontSize: 13 }}
              >
                <option value="">Any Price</option>
                <option value="2000">Under ₹2,000</option>
                <option value="5000">Under ₹5,000</option>
                <option value="15000">Under ₹15,000</option>
                <option value="50000">Under ₹50,000</option>
                <option value="100000">Under ₹1,00,000</option>
              </select>
            </div>

            <div className="filter-group">
              <h4>Customer Rating</h4>
              {['4.5', '4', '3.5'].map((r) => (
                <label key={r} className="filter-option">
                  <input
                    type="radio"
                    name="rating"
                    checked={minRating === r}
                    onChange={() => updateParam('minRating', r)}
                  />
                  {r}★ & above
                </label>
              ))}
              {minRating && (
                <button
                  onClick={() => updateParam('minRating', '')}
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: 12, marginTop: 4 }}
                >
                  Reset rating
                </button>
              )}
            </div>

            <div className="filter-group">
              <h4>Quality & Deals</h4>
              <label className="filter-option">
                <input
                  type="checkbox"
                  checked={assured}
                  onChange={(e) => updateParam('assured', e.target.checked ? 'true' : '')}
                />
                Lynxes Assured Only
              </label>
              <label className="filter-option">
                <input
                  type="checkbox"
                  checked={flashDeal}
                  onChange={(e) => updateParam('flashDeal', e.target.checked ? 'true' : '')}
                />
                Flash Deals Only
              </label>
            </div>

            <div className="filter-group">
              <h4>Brands</h4>
              <div style={{ maxHeight: 200, overflowY: 'auto' }}>
                {brands.map((b) => (
                  <label key={b} className="filter-option">
                    <input
                      type="checkbox"
                      checked={activeBrandList.includes(b)}
                      onChange={() => toggleBrand(b)}
                    />
                    {b}
                  </label>
                ))}
              </div>
            </div>
          </aside>

          {/* Right Results Grid */}
          <div className="section-card" style={{ marginTop: 0 }}>
            <div className="sort-bar">
              <div>
                <h1 style={{ fontSize: 18, fontWeight: 700 }}>
                  {q
                    ? `Results for "${q}"`
                    : flashDeal
                    ? 'Flash Deals of the Day'
                    : category || 'All Products'}
                </h1>
                <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                  Showing {total} {total === 1 ? 'product' : 'products'}
                </span>
              </div>

              <div className="sort-tabs">
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)' }}>Sort By:</span>
                {[
                  { id: 'popular', label: 'Popularity' },
                  { id: 'price_asc', label: 'Price: Low to High' },
                  { id: 'price_desc', label: 'Price: High to Low' },
                  { id: 'rating', label: 'Top Rated' },
                  { id: 'discount', label: 'Discount' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    className={`sort-tab ${sort === tab.id ? 'active' : ''}`}
                    onClick={() => updateParam('sort', tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Filter Chips */}
            {(q || category || selectedBrand || maxPrice || minRating || flashDeal) && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', padding: '12px 20px 0' }}>
                {q && (
                  <span className="assured-badge" style={{ cursor: 'pointer' }} onClick={() => updateParam('q', '')}>
                    Search: {q} <X size={12} />
                  </span>
                )}
                {category && (
                  <span className="assured-badge" style={{ cursor: 'pointer' }} onClick={() => updateParam('category', '')}>
                    {category} <X size={12} />
                  </span>
                )}
                {maxPrice && (
                  <span className="assured-badge" style={{ cursor: 'pointer' }} onClick={() => updateParam('maxPrice', '')}>
                    Under ₹{Number(maxPrice).toLocaleString('en-IN')} <X size={12} />
                  </span>
                )}
                {activeBrandList.map((b) => (
                  <span key={b} className="assured-badge" style={{ cursor: 'pointer' }} onClick={() => toggleBrand(b)}>
                    {b} <X size={12} />
                  </span>
                ))}
              </div>
            )}

            {loading ? (
              <ProductSkeleton count={8} />
            ) : products.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                <img src="/assets/lynxes-mark.png" alt="" style={{ height: 64, margin: '0 auto 12px', opacity: 0.45 }} />
                <h3>No matching products found</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: 14, margin: '6px 0 16px' }}>
                  Try adjusting your filters or searching for something else.
                </p>
                <button className="btn btn-primary" onClick={clearAll}>Reset Filters</button>
              </div>
            ) : (
              <div className="product-shelf">
                {products.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
