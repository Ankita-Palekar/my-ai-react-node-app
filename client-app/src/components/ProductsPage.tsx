import type { FC } from 'react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../store/store';
import { addToCart, removeFromCart } from '../store/cartSlice';
import { useAuth } from '../context/AuthContext';

export interface Product {
  id: number;
  title: string;
  price: number;
  thumbnail?: string;
}

const BACKEND_URL = 'http://localhost:3000';

const ProductsPage: FC = () => {
  const navigate = useNavigate();
  const { userEmail, logout } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const dispatch = useDispatch<AppDispatch>();
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const cartCount = cartItems.length;

  const getCartQuantity = (id: number) =>
    cartItems.find(item => item.id === id)?.quantity ?? 0;

  const loadProducts = async (query?: string) => {
    try {
      setLoading(true);
      setError(null);
      const endpoint = query
        ? `/api/products/search?q=${encodeURIComponent(query)}`
        : '/api/products';
      const res = await fetch(`${BACKEND_URL}${endpoint}`);
      const data = await res.json();
      setProducts(data.data || []);
    } catch {
      setError('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearch(value);
    loadProducts(value);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="flex items-center justify-between px-8 py-4 bg-white shadow-sm">
        <h1 className="text-xl font-semibold text-slate-900">Products</h1>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Home
          </button>
          <button
            onClick={() => navigate('/orders')}
            className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            My Orders
          </button>
          <button
            onClick={() => navigate('/cart')}
            className="rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Cart ({cartCount})
          </button>
          <span className="text-xs text-slate-400 hidden sm:block">{userEmail}</span>
          <button
            onClick={logout}
            className="rounded-full border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
          >
            Logout
          </button>
        </div>
      </header>
      <main className="flex-1 px-8 py-6 max-w-6xl mx-auto w-full">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={handleSearchChange}
          className="w-full max-w-md rounded-full border border-slate-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        {loading && <p className="mt-4 text-slate-500">Loading...</p>}
        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        <div className="mt-6 grid gap-6 grid-cols-[repeat(auto-fill,minmax(180px,1fr))]">
          {products.map((p) => {
            const qty = getCartQuantity(p.id);
            return (
              <div key={p.id} className="bg-white rounded-xl shadow-sm p-4 flex flex-col">
                {p.thumbnail && (
                  <img
                    src={p.thumbnail}
                    alt={p.title}
                    className="h-40 w-full rounded-lg object-cover mb-3"
                  />
                )}
                <h3 className="text-sm font-semibold text-slate-900 mb-1 line-clamp-2">
                  {p.title}
                </h3>
                <p className="text-sm font-semibold text-emerald-600 mb-3">
                  ${Number(p.price).toFixed(2)}
                </p>
                <div className="mt-auto flex items-center gap-2">
                  <button
                    onClick={() =>
                      dispatch(addToCart({ id: p.id, title: p.title, price: Number(p.price), thumbnail: p.thumbnail }))
                    }
                    className="flex-1 rounded-full bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-700"
                  >
                    +
                  </button>
                  {qty > 0 && (
                    <span className="min-w-[1.5rem] text-center text-sm font-medium text-slate-700">
                      {qty}
                    </span>
                  )}
                  <button
                    disabled={qty === 0}
                    onClick={() => dispatch(removeFromCart(p.id))}
                    className="rounded-full border border-slate-300 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    -
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
};

export default ProductsPage;
