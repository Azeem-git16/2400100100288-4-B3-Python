import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import StarRating from '../components/StarRating';
import ReviewForm from '../components/ReviewForm';
import { ArrowLeft } from 'lucide-react';

export default function ProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`http://localhost:3001/api/products/${id}`)
      .then(res => {
        if (!res.ok) throw new Error('Product not found');
        return res.json();
      })
      .then(data => {
        setProduct(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [id]);

  const handleReviewAdded = (newReview) => {
    const updatedReviews = [newReview, ...product.reviews];
    const newAverage = updatedReviews.reduce((acc, curr) => acc + curr.rating, 0) / updatedReviews.length;
    
    setProduct({
      ...product,
      reviews: updatedReviews,
      reviewCount: updatedReviews.length,
      averageRating: newAverage
    });
  };

  if (loading) return <div className="loading-state">Loading product details...</div>;
  if (error) return <div className="error-state">Error: {error}</div>;
  if (!product) return <div className="error-state">Product not found</div>;

  return (
    <div>
      <Link to="/" className="btn btn-secondary mb-6 gap-2">
        <ArrowLeft size={20} /> Back to Products
      </Link>

      <div className="product-detail">
        <img src={product.imageUrl} alt={product.name} className="product-detail-img" />
        <div className="product-detail-info">
          <h1>{product.name}</h1>
          <div className="flex items-center gap-4">
            <StarRating rating={Math.round(product.averageRating)} />
            <span style={{ color: 'var(--text-muted)' }}>
              {product.averageRating.toFixed(1)} out of 5 ({product.reviewCount} reviews)
            </span>
          </div>
          <div className="product-detail-price">${product.price.toFixed(2)}</div>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)', lineHeight: '1.8' }}>
            {product.description}
          </p>
          <button className="btn btn-primary mt-8" style={{ width: '100%', padding: '1rem' }}>
            Add to Cart
          </button>
        </div>
      </div>

      <div className="reviews-section">
        <div>
          <h2 className="mb-6">Customer Reviews</h2>
          {product.reviews.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No reviews yet. Be the first to review this product!</p>
          ) : (
            <div className="review-list">
              {product.reviews.map(review => (
                <div key={review.id} className="review-card">
                  <div className="review-header">
                    <span className="reviewer-name">{review.username}</span>
                    <span className="review-date">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="mb-2">
                    <StarRating rating={review.rating} />
                  </div>
                  <p>{review.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div>
          <ReviewForm productId={product.id} onReviewAdded={handleReviewAdded} />
        </div>
      </div>
    </div>
  );
}
