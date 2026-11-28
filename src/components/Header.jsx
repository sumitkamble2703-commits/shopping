import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { useSession, signOut } from '../auth-client.js';

export default function Header() {
  const { cartCount, orders } = useStore();
  const { data: session } = useSession();
  const nav = useNavigate();

  async function logout() {
    await signOut();
    nav('/');
  }

  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="logo">🛍️ ShopEase</Link>
        <nav>
          <NavLink to="/" end>Shop</NavLink>
          {session && <NavLink to="/orders">Orders{orders?.length > 0 && <span className="badge alt">{orders.length}</span>}</NavLink>}
          <NavLink to="/cart">Cart{cartCount > 0 && <span className="badge">{cartCount}</span>}</NavLink>
          {session ? (
            <>
              <span className="muted user" title={session.user.email}>Hi, {session.user.name.split(' ')[0]}</span>
              <button className="link inline" onClick={logout}>Sign out</button>
            </>
          ) : (
            <NavLink to="/login">Sign in</NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}
