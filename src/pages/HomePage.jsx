import { useEffect, useState } from 'react';
import ProductCard from '../components/ProductCard';
import { Sparkles } from 'lucide-react';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('http://localhost:3001/api/products')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch products');
        return res.json();
      })
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="loading-state animate-fade-in-up">Loading amazing products...</div>;
  if (error) return <div className="error-state animate-fade-in-up">Error: {error}</div>;

  return (
    <div>
      <div className="hero-section animate-fade-in-up">
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'var(--border-color)', padding: '0.5rem 1rem', borderRadius: '9999px', fontSize: '0.9rem', fontWeight: 600, marginBottom: '1.5rem', color: 'var(--text-main)' }}>
          <Sparkles size={16} style={{ color: 'var(--primary-color)' }} /> 
          <span>New Arrivals Available Now</span>
        </div>
        <h1 className="hero-title">
          Elevate Your Setup with <br/><span className="gradient-text">Premium Gear.</span>
        </h1>
        <p className="hero-subtitle">
          Discover our meticulously curated collection of top-tier tech accessories. Designed for professionals who demand excellence. Read real reviews from real customers.
        </p>
        <button className="btn btn-primary" onClick={() => window.scrollTo({ top: 600, behavior: 'smooth' })}>
          Explore Collection
        </button>
      </div>

      <div className="products-grid">
        {products.map((product, index) => (
          <div key={product.id} className={`animate-fade-in-up delay-${(index % 3 + 1) * 100}`}>
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </div>
  );
}
