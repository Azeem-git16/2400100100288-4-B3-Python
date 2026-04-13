import { Star } from 'lucide-react';

export default function StarRating({ rating, interactive = false, onRatingChange }) {
  const stars = Array.from({ length: 5 }, (_, i) => i + 1);

  return (
    <div className="star-rating">
      {stars.map((star) => (
        <Star
          key={star}
          className={`
            ${star <= rating ? 'star-filled' : 'star-empty'}
            ${interactive ? 'star-interactive' : ''}
          `}
          onClick={() => interactive && onRatingChange(star)}
        />
      ))}
    </div>
  );
}
