import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { money } from '../components/ProductCard.jsx';

export default function Cart() {
  const { cart, cartTotal, setQty, removeFromCart } = useStore();
  if (cart.length === 0)
    return <p className="empty">Your cart is empty. <Link to="/">Start shopping</Link></p>;
  const shipping = cartTotal >= 50 ? 0 : 4.99;

  return (
    <>
      <h1>Your cart</h1>
      <div className="cart">
        <ul className="lines">
          {cart.map(({ id, qty, product }) => (
            <li key={id}>
              <img src={product.image} alt="" />
              <div className="grow">
                <Link to={`/product/${id}`}>{product.name}</Link>
                <div className="muted">{money(product.price)} each</div>
              </div>
              <div className="qty">
                <button onClick={() => setQty(id, qty - 1)} aria-label="Decrease">−</button>
                <span>{qty}</span>
                <button onClick={() => setQty(id, qty + 1)} disabled={qty >= product.stock} aria-label="Increase">+</button>
              </div>
              <strong className="line-total">{money(product.price * qty)}</strong>
              <button className="link danger" onClick={() => removeFromCart(id)}>Remove</button>
            </li>
          ))}
        </ul>
        <aside className="summary">
          <h3>Order summary</h3>
          <div className="sum-row"><span>Subtotal</span><span>{money(cartTotal)}</span></div>
          <div className="sum-row"><span>Shipping</span><span>{shipping ? money(shipping) : 'Free'}</span></div>
          <div className="sum-row total"><span>Total</span><span>{money(cartTotal + shipping)}</span></div>
          <Link to="/checkout" className="btn block">Checkout</Link>
          <small className="muted">Free shipping on orders over $50</small>
        </aside>
      </div>
    </>
  );
}
