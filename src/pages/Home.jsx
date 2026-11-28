import { useEffect, useMemo, useState } from 'react';
import { getProducts } from '../api.js';
import ProductCard from '../components/ProductCard.jsx';
import { useStore } from '../context/StoreContext.jsx';

export default function Home() {
  const [products, setProducts] = useState(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('featured');
  const [onlyWishlist, setOnlyWishlist] = useState(false);
  const { wishlist } = useStore();

  const [error, setError] = useState('');

  useEffect(() => {
    getProducts().then(setProducts).catch((e) => setError(e.message));
  }, []);

  const categories = useMemo(() => ['All', ...new Set((products ?? []).map((p) => p.category))], [products]);

  const visible = useMemo(() => {
    if (!products) return [];
    const q = query.trim().toLowerCase();
    let list = products.filter((p) =>
      (category === 'All' || p.category === category) &&
      (!onlyWishlist || wishlist.includes(p.id)) &&
      (!q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)));
    const sorters = {
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      rating: (a, b) => b.rating - a.rating,
    };
    if (sorters[sort]) list = [...list].sort(sorters[sort]);
    return list;
  }, [products, query, category, sort, onlyWishlist, wishlist]);

  return (
    <>
      <section className="toolbar">
        <input type="search" placeholder="Search products…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          <option value="featured">Featured</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="rating">Top rated</option>
        </select>
        <label className="check"><input type="checkbox" checked={onlyWishlist} onChange={(e) => setOnlyWishlist(e.target.checked)} /> ♥ Wishlist ({wishlist.length})</label>
      </section>
      <div className="chips">
        {categories.map((c) => (
          <button key={c} className={'chip' + (c === category ? ' active' : '')} onClick={() => setCategory(c)}>{c}</button>
        ))}
      </div>
      {error ? <p className="empty">Couldn't load products: {error}</p>
        : !products ? <p className="empty">Loading…</p>
        : visible.length === 0 ? <p className="empty">No products match your filters.</p>
        : <div className="grid">{visible.map((p) => <ProductCard key={p.id} product={p} />)}</div>}
    </>
  );
}
