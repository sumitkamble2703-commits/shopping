import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { getProduct } from '../api.js';
import { useStore } from '../context/StoreContext.jsx';
import { money, Stars } from '../components/ProductCard.jsx';

export default function ProductPage() {
  const { id } = useParams();
  const nav = useNavigate();
  const { addToCart, wishlist, toggleWishlist } = useStore();
  const [product, setProduct] = useState(undefined);
  const [qty, setQty] = useState(1);

  useEffect(() => { setProduct(undefined); setQty(1); getProduct(id).then(setProduct).catch(() => setProduct(null)); }, [id]);

  if (product === undefined) return <p className="empty">Loading…</p>;
  if (product === null) return <p className="empty">Product not found. <Link to="/">Back to shop</Link></p>;
  const liked = wishlist.includes(product.id);

  return (
    <>
      <Link to="/" className="back">← Back to shop</Link>
      <div className="detail">
        <img src={product.image} alt={product.name} />
        <div>
          <small className="muted">{product.category}</small>
          <h1>{product.name}</h1>
          <Stars rating={product.rating} />
          <p className="price">{money(product.price)}</p>
          <p>{product.description}</p>
          <p className={product.stock > 0 ? 'in' : 'out'}>
            {product.stock > 0 ? `In stock (${product.stock} available)` : 'Out of stock'}
          </p>
          {product.stock > 0 && (
            <div className="row">
              <div className="qty">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                <span>{qty}</span>
                <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))}>+</button>
              </div>
              <button className="btn" onClick={() => addToCart(product, qty)}>Add to cart</button>
              <button className="btn ghost" onClick={() => { addToCart(product, qty); nav('/cart'); }}>Buy now</button>
            </div>
          )}
          <button className="link" onClick={() => toggleWishlist(product.id)}>
            {liked ? '♥ Remove from wishlist' : '♡ Add to wishlist'}
          </button>
        </div>
      </div>
    </>
  );
}
