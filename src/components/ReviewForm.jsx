import { useState } from 'react';
import { Link } from 'react-router-dom';
import StarRating from './StarRating';
import { useAuth } from '../context/AuthContext';

export default function ReviewForm({ productId, onReviewAdded }) {
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  if (!user) {
    return (
      <div className="review-form-container" style={{ textAlign: 'center', padding: '2rem' }}>
        <h3 className="mb-4">Write a Review</h3>
        <p className="mb-4" style={{ color: 'var(--text-muted)' }}>You must be logged in to write a review.</p>
        <Link to="/login" className="btn btn-primary">Log In to Review</Link>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      setError('Please select a rating');
      return;
    }
    if (!comment.trim()) {
      setError('Please provide a comment');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`http://localhost:3001/api/products/${productId}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: user.username, rating, comment })
      });

      if (!res.ok) {
        throw new Error('Failed to submit review');
      }

      const newReview = await res.json();
      onReviewAdded(newReview);
      
      // Reset form
      setRating(0);
      setComment('');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="review-form-container">
      <h3 className="mb-4" style={{ fontSize: '1.25rem' }}>Write a Review</h3>
      
      {error && <div style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
           <p style={{ fontWeight: 500, marginBottom: '0.5rem' }}>Posting as: <span style={{ color: 'var(--primary-color)' }}>{user.username}</span></p>
        </div>

        <div className="form-group">
          <label className="form-label">Rating</label>
          <div style={{ paddingTop: '0.25rem' }}>
            <StarRating 
              rating={rating} 
              interactive={true} 
              onRatingChange={setRating} 
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Review</label>
          <textarea 
            className="form-control" 
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="What did you like or dislike about this product?"
          />
        </div>

        <button 
          type="submit" 
          className="btn btn-primary" 
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Submitting...' : 'Submit Review'}
        </button>
      </form>
    </div>
  );
}

