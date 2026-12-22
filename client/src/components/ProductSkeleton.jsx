export default function ProductSkeleton({ count = 5 }) {
  return (
    <div className="product-shelf">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="product-card" style={{ gap: 10 }}>
          <div className="skeleton" style={{ height: 168 }} />
          <div className="skeleton" style={{ height: 12, width: '40%' }} />
          <div className="skeleton" style={{ height: 16, width: '90%' }} />
          <div className="skeleton" style={{ height: 16, width: '65%' }} />
          <div className="skeleton" style={{ height: 22, width: '55%' }} />
          <div className="skeleton" style={{ height: 34 }} />
        </div>
      ))}
    </div>
  );
}
