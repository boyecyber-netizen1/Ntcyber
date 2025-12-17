import React, { useState } from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
  max?: number;
  value: number;
  onChange?: (val: number) => void;
  readOnly?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const StarRating: React.FC<StarRatingProps> = ({ 
  max = 5, 
  value, 
  onChange, 
  readOnly = false,
  size = 'md' 
}) => {
  const [hover, setHover] = useState<number | null>(null);

  const starSize = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-8 h-8' : 'w-6 h-6';

  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: max }).map((_, i) => {
        const ratingValue = i + 1;
        const isFilled = ratingValue <= (hover ?? value);

        return (
          <button
            key={i}
            type="button"
            disabled={readOnly}
            onClick={() => onChange?.(ratingValue)}
            onMouseEnter={() => !readOnly && setHover(ratingValue)}
            onMouseLeave={() => !readOnly && setHover(null)}
            className={`transition-transform ${!readOnly && 'hover:scale-110 focus:outline-none'}`}
          >
            <Star 
              className={`${starSize} ${isFilled ? 'text-yellow-400' : 'text-slate-300'}`} 
              fill={isFilled ? "currentColor" : "none"}
            />
          </button>
        );
      })}
    </div>
  );
};