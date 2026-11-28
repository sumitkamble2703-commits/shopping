import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { money } from '../components/ProductCard.jsx';
import { useSession } from '../auth-client.js';

export default function Checkout() {
  const { cart, cartTotal, placeOrder } = useStore();
  const { data: session } = useSession();
  const [form, setForm] = useState({
    name: session?.user?.name ?? '', email: session?.user?.email ?? '', address: '', city: '', zip: '', payment: 'cod',
    cardName: '', cardNumber: '', expiry: '', cvv: '',
  });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const shipping = cartTotal >= 50 ? 0 : 4.99;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setFormatted = (k, fn) => (e) => setForm((f) => ({ ...f, [k]: fn(e.target.value) }));
  const fmtNumber = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
  const fmtExpiry = (v) => {
    const d = v.replace(/\D/g, '').slice(0, 4);
    return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
  };
  const fmtCvv = (v) => v.replace(/\D/g, '').slice(0, 4);

  function validExpiry(v) {
    const m = /^(\d{2})\/(\d{2})$/.exec(v);
    if (!m) return false;
    const month = Number(m[1]);
    const year = 2000 + Number(m[2]);
    if (month < 1 || month > 12) return false;
    const now = new Date();
    return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
  }

  async function submit(e) {
    e.preventDefault();
    if (submitting) return;
    const errs = {};
    if (!form.name.trim()) errs.name = 'Required';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Enter a valid email';
    if (!form.address.trim()) errs.address = 'Required';
    if (!form.city.trim()) errs.city = 'Required';
    if (!/^\d{4,10}$/.test(form.zip)) errs.zip = 'Enter a valid postal code';
    if (form.payment === 'card') {
      if (!form.cardName.trim()) errs.cardName = 'Required';
      if (form.cardNumber.replace(/\s/g, '').length !== 16) errs.cardNumber = 'Enter a 16-digit card number';
      if (!validExpiry(form.expiry)) errs.expiry = 'Use a future date, MM/YY';
      if (!/^\d{3,4}$/.test(form.cvv)) errs.cvv = '3 or 4 digits';
    }
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const { payment, cardName, cardNumber, expiry, cvv, ...shippingInfo } = form;
    // Never persist the full card number, expiry or CVV - keep only the last 4 digits.
    const card = payment === 'card' ? { name: cardName.trim(), last4: cardNumber.replace(/\s/g, '').slice(-4) } : null;
    setSubmitting(true);
    setSubmitError('');
    try {
      // The server recalculates prices/total and checks stock; we send only ids and quantities.
      setDone(await placeOrder({ shipping: shippingInfo, payment, card }));
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (done)
    return (
      <div className="success">
        <h1>🎉 Order placed!</h1>
        <p>Thanks {done.shipping.name}. Your order <strong>{done.id}</strong> totalling {money(done.total)} is confirmed.</p>
        <Link to="/orders" className="btn">View orders</Link> <Link to="/" className="btn ghost">Keep shopping</Link>
      </div>
    );

  if (cart.length === 0) return <p className="empty">Nothing to check out. <Link to="/">Go shopping</Link></p>;

  const field = (k, label, props = {}) => (
    <label>{label}
      <input value={form[k]} onChange={set(k)} {...props} />
      {errors[k] && <span className="err">{errors[k]}</span>}
    </label>
  );

  return (
    <>
      <h1>Checkout</h1>
      <div className="cart">
        <form className="form" onSubmit={submit} noValidate>
          {field('name', 'Full name')}
          {field('email', 'Email', { type: 'email' })}
          {field('address', 'Address')}
          <div className="two">{field('city', 'City')}{field('zip', 'Postal code')}</div>
          <label>Payment
            <select value={form.payment} onChange={set('payment')}>
              <option value="cod">Cash on delivery</option>
              <option value="card">Credit / debit card (demo - no real payment)</option>
            </select>
          </label>
          {form.payment === 'card' && (
            <fieldset className="card-fields">
              <legend>Card details</legend>
              {field('cardName', 'Name on card', { autoComplete: 'cc-name' })}
              {field('cardNumber', 'Card number', { inputMode: 'numeric', placeholder: '1234 5678 9012 3456', autoComplete: 'cc-number', onChange: setFormatted('cardNumber', fmtNumber) })}
              <div className="two">
                {field('expiry', 'Expiry (MM/YY)', { inputMode: 'numeric', placeholder: 'MM/YY', autoComplete: 'cc-exp', onChange: setFormatted('expiry', fmtExpiry) })}
                {field('cvv', 'CVV', { inputMode: 'numeric', placeholder: '123', type: 'password', autoComplete: 'cc-csc', onChange: setFormatted('cvv', fmtCvv) })}
              </div>
              <small className="muted">Demo only - use any test number, e.g. 4242 4242 4242 4242. Card details are not stored.</small>
            </fieldset>
          )}
          {submitError && <p className="err" role="alert">{submitError}</p>}
          <button className="btn block" type="submit" disabled={submitting}>
            {submitting ? 'Placing order…' : `Place order · ${money(cartTotal + shipping)}`}
          </button>
        </form>
        <aside className="summary">
          <h3>Items</h3>
          {cart.map((i) => (
            <div className="sum-row" key={i.id}><span>{i.product.name} × {i.qty}</span><span>{money(i.product.price * i.qty)}</span></div>
          ))}
          <div className="sum-row"><span>Shipping</span><span>{shipping ? money(shipping) : 'Free'}</span></div>
          <div className="sum-row total"><span>Total</span><span>{money(cartTotal + shipping)}</span></div>
        </aside>
      </div>
    </>
  );
}
