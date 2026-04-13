import { Link } from 'react-router-dom';
import StarRating from './StarRating';
import { ArrowRight } from 'lucide-react';

export default function ProductCard({ product }) {
  return (
    <Link to={`/product/${product.id}`} className="product-card" style={{ height: '100%' }}>
      <div className="product-img-wrapper">
        <img src={product.imageUrl} alt={product.name} className="product-img" />
      </div>
      <div className="product-info">
        <h3 className="product-title">{product.name}</h3>
        <p className="product-desc">{product.description}</p>
        
        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column' }}>
          <div className="flex items-center gap-2 mt-4">
            <StarRating rating={Math.round(product.averageRating)} />
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 500 }}>
              ({product.reviewCount})
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '1rem' }}>
            <div className="product-price" style={{ paddingTop: 0 }}>${product.price.toFixed(2)}</div>
            <div style={{ color: 'var(--primary-color)', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.9rem', fontWeight: 600 }}>
              Details <ArrowRight size={16} />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
