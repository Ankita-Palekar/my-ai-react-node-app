import type { FC } from 'react';
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../store/store';
import { addToCart, removeFromCart } from '../store/cartSlice';

export interface Product {
  id: number;
  title: string;
  price: number;
  thumbnail?: string;
}

interface ProductsPageProps {
  onGoHome: () => void;
  onGoToCart: () => void;
  cartCount: number;
}

const BACKEND_URL = 'http://localhost:3000';

const ProductsPage: FC<ProductsPageProps> = ({ onGoHome, onGoToCart, cartCount }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const dispatch = useDispatch<AppDispatch>();

  const loadProducts = async (query?: string) => {
    try {
      setLoading(true);
      setError(null);
      const endpoint = query ? `/api/products/search?q=${encodeURIComponent(query)}` : '/api/products';
      const res = await fetch(`${BACKEND_URL}${endpoint}`);
      const data = await res.json();
      setProducts(data.data || []);
    } catch (err) {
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
        <div className="flex gap-3">
          <button
            onClick={onGoHome}
            className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Home
          </button>
          <button
            onClick={onGoToCart}
            className="rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Cart ({cartCount})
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
          {products.map((p) => (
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
              <p className="text-sm font-semibold text-emerald-600 mb-3">${p.price}</p>
              <div className="mt-auto flex gap-2">
                <button
                  onClick={() =>
                    dispatch(
                      addToCart({ id: p.id, title: p.title, price: p.price, thumbnail: p.thumbnail })
                    )
                  }
                  className="flex-1 rounded-full bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-700"
                >
                  +
                </button>
                <button
                  onClick={() => dispatch(removeFromCart(p.id))}
                  className="rounded-full border border-slate-300 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
                >
                  -
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default ProductsPage;
