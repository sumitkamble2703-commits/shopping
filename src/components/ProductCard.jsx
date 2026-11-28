import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';

export const money = (n) => `$${n.toFixed(2)}`;
export const Stars = ({ rating }) => (
  <span className="stars" title={`${rating} / 5`}>
    {'★'.repeat(Math.round(rating))}{'☆'.repeat(5 - Math.round(rating))} <small>{rating}</small>
  </span>
);

export default function ProductCard({ product }) {
  const { addToCart, wishlist, toggleWishlist } = useStore();
  const liked = wishlist.includes(product.id);
  return (
    <article className="card">
      <button className={'heart' + (liked ? ' on' : '')} onClick={() => toggleWishlist(product.id)}
        aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}>{liked ? '♥' : '♡'}</button>
      <Link to={`/product/${product.id}`}>
        <img src={product.image} alt={product.name} loading="lazy" />
      </Link>
      <div className="card-body">
        <small className="muted">{product.category}</small>
        <Link to={`/product/${product.id}`} className="card-title">{product.name}</Link>
        <Stars rating={product.rating} />
        <div className="card-foot">
          <strong>{money(product.price)}</strong>
          {product.stock > 0
            ? <button className="btn" onClick={() => addToCart(product)}>Add to cart</button>
            : <span className="out">Out of stock</span>}
        </div>
      </div>
    </article>
  );
}
