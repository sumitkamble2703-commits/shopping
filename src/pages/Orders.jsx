import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { money } from '../components/ProductCard.jsx';

export default function Orders() {
  const { orders } = useStore();
  if (orders === null) return <p className="empty">Loading…</p>;
  if (orders.length === 0) return <p className="empty">No orders yet. <Link to="/">Start shopping</Link></p>;
  return (
    <>
      <h1>Your orders</h1>
      {orders.map((o) => (
        <section className="order" key={o.id}>
          <header>
            <strong>{o.id}</strong>
            <span className="muted">{new Date(o.date).toLocaleString()}</span>
            <strong>{money(o.total)}</strong>
          </header>
          <ul>
            {o.items.map((i) => (
              <li key={i.id}><img src={i.image} alt="" /><span className="grow">{i.name} × {i.qty}</span><span>{money(i.price * i.qty)}</span></li>
            ))}
          </ul>
          <small className="muted">Payment: {o.card ? `Card ending ${o.card.last4}` : 'Cash on delivery'}</small>
          <small className="muted">Ship to: {o.shipping.name}, {o.shipping.address}, {o.shipping.city} {o.shipping.zip}</small>
        </section>
      ))}
    </>
  );
}
