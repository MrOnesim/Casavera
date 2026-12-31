import { useState, type FormEvent } from 'react';
import { Star } from 'lucide-react';
import { submitReview } from '../lib/storeService';
import type { ReviewRecord } from '../types';

interface ReviewListProps {
  reviews: ReviewRecord[];
  productId: string;
}

export function ReviewList({ reviews, productId }: ReviewListProps) {
  const averageRating = reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  const ratingDistribution = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => r.rating === star).length;
    return { star, count, percentage: reviews.length > 0 ? (count / reviews.length) * 100 : 0 };
  });

  return (
    <section className="mt-16 pt-12 border-t border-[#E5E5E0] grid grid-cols-1 lg:grid-cols-12 gap-10">
      <div className="lg:col-span-7 space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h2 className="font-serif-display text-[clamp(1.7rem,3vw,2.3rem)] font-medium text-[#141413]">
              Opiniones <em className="italic text-[#876E3A]">verificadas</em>
            </h2>
            <p className="text-sm text-[#5A5A56] mt-0.5">
              {reviews.length} {reviews.length === 1 ? 'reseña' : 'reseñas'} de clientes que compraron este producto
            </p>
          </div>
          <div className="flex items-center gap-2 text-gold-text" aria-label={`${averageRating.toFixed(1)} de 5 estrellas`}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className="w-5 h-5"
                fill={i < Math.round(averageRating) ? 'currentColor' : 'none'}
                stroke="currentColor"
              />
            ))}
            <span className="text-lg font-semibold text-[#141413] ml-1">{averageRating.toFixed(1)}</span>
          </div>
        </div>

        {/* Rating distribution bars */}
        <div className="hidden md:block space-y-1.5">
          {ratingDistribution.map(({ star, count, percentage }) => (
            <div key={star} className="flex items-center gap-3 text-xs">
              <span className="w-10 text-right text-[#5A5A56] font-mono tabular-nums">{star}★</span>
              <div className="flex-1 h-2 bg-[#F1F1EE] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#A6894E] rounded-full transition-all duration-500"
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <span className="w-12 text-right text-[#5A5A56] font-mono tabular-nums">{count}</span>
            </div>
          ))}
        </div>

        {reviews.length === 0 ? (
          <p className="text-sm text-[#5A5A56] py-8 text-center">
            Aún no hay reseñas publicadas para este producto.
          </p>
        ) : (
          <div className="divide-y divide-[#E5E5E0]">
            {reviews.map((rev) => (
              <article key={rev.id} className="py-4">
                <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
                  <span className="text-sm font-semibold text-[#141413]">{rev.authorName}</span>
                  <div className="flex items-center gap-0.5 text-gold-text" aria-label={`${rev.rating} de 5 estrellas`}>
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <time className="text-xs text-[#5A5A56]" dateTime={rev.createdAt as string}>
                    {new Date(rev.createdAt as string).toLocaleDateString('es-ES', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </time>
                </div>
                <p className="text-sm text-[#5A5A56] leading-relaxed">{rev.comment}</p>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Write a review form */}
      <div className="lg:col-span-5 bg-[#F6F6F4] p-6 border border-[#E5E5E0]">
        <ReviewForm productId={productId} />
      </div>
    </section>
  );
}

// Separate component for the review form to avoid re-rendering the whole list
interface ReviewFormProps {
  productId: string;
}

function ReviewForm({ productId }: ReviewFormProps) {
  const [authorName, setAuthorName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const handleReview = async (e: FormEvent) => {
    e.preventDefault();
    setReviewError('');
    if (authorName.trim().length < 2 || comment.trim().length < 4) {
      setReviewError('Completa tu nombre y tu opinión (mínimo 4 caracteres).');
      return;
    }
    try {
      await submitReview({ productId, authorName, rating, comment });
      setReviewSubmitted(true);
      setAuthorName('');
      setComment('');
      setRating(5);
    } catch {
      setReviewError('No se pudo enviar la reseña en este momento.');
    }
  };

  return (
    <div>
      <h3 className="text-sm font-semibold text-[#141413] mb-3">Escribir una reseña</h3>
      {reviewSubmitted ? (
        <p className="text-xs text-[#141413] leading-relaxed">
          Gracias por tu valoración. Será revisada por nuestro equipo antes de su publicación.
        </p>
      ) : (
        <form onSubmit={handleReview} className="space-y-3">
          <div>
            <label htmlFor="rev-name" className="block text-xs text-[#5A5A56] mb-1">Tu nombre</label>
            <input
              id="rev-name"
              type="text"
              value={authorName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAuthorName(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-[#E5E5E0] text-sm"
            />
          </div>
          <div>
            <label htmlFor="rev-rating" className="block text-xs text-[#5A5A56] mb-1">Valoración</label>
            <div className="flex items-center gap-1" role="radiogroup" aria-label="Selecciona tu valoración">
              {Array.from({ length: 5 }).map((_, i) => {
                const value = 5 - i;
                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={rating === value}
                    aria-label={`${value} estrella${value > 1 ? 's' : ''}`}
                    onClick={() => setRating(value)}
                    className={`p-1 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E] rounded ${
                      rating >= value ? 'text-gold-text' : 'text-[#E5E5E0] hover:text-gold-text'
                    }`}
                  >
                    <Star className="w-6 h-6 fill-current" />
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <label htmlFor="rev-comment" className="block text-xs text-[#5A5A56] mb-1">Comentario</label>
            <textarea
              id="rev-comment"
              rows={3}
              value={comment}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setComment(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-[#E5E5E0] text-sm"
            />
          </div>
          {reviewError && <p className="text-xs text-[#B91C1C]" role="alert">{reviewError}</p>}
          <button
            type="submit"
            className="w-full py-2.5 bg-[#141413] text-white text-xs font-medium cursor-pointer hover:bg-[#2a2a27]"
          >
            Enviar reseña
          </button>
        </form>
      )}
    </div>
  );
}