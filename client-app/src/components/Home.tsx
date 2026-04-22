import type { FC } from 'react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../store/store';
import { useAuth } from '../context/AuthContext';
import banner1 from '../images/attractive-stylish-ginger-girl-with-confident-glance-selfassured-smile-pulling-mobile-phone.jpg';
import banner2 from '../images/girl-showing-good-app-recommend-download-very-useful-application-cute-redhead-woman-yellow-sweate.jpg';
import banner3 from '../images/redhead-caucasian-girl-showing-application-smartphone-as-holding-mobile-phone-credit-card-usi.jpg';

const Home: FC = () => {
  const navigate = useNavigate();
  const { userEmail, logout } = useAuth();
  const cartCount = useSelector((state: RootState) => state.cart.items.length);
  const [activeIndex, setActiveIndex] = useState(0);
  const banners = [banner1, banner2, banner3];

  useEffect(() => {
    const id = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % banners.length);
    }, 4000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="flex items-center justify-between px-8 py-4 bg-gradient-to-r from-sky-600 to-blue-700 text-white shadow-md">
        <h1 className="text-2xl font-semibold tracking-tight">My Shop</h1>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/orders')}
            className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium hover:bg-white/20"
          >
            My Orders
          </button>
          <button
            onClick={() => navigate('/cart')}
            className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium hover:bg-white/20"
          >
            Cart
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-sky-700 text-xs font-semibold">
              {cartCount}
            </span>
          </button>
          <span className="text-xs opacity-75 hidden sm:block">{userEmail}</span>
          <button
            onClick={logout}
            className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium hover:bg-white/20"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="flex-1 px-8 py-10 max-w-6xl mx-auto w-full flex flex-col gap-8">
        <section className="relative w-full overflow-hidden rounded-3xl shadow-md h-64">
          {banners.map((src, idx) => (
            <img
              key={idx}
              src={src}
              alt={`Shopping banner ${idx + 1}`}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                idx === activeIndex ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))}
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2">
            {banners.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`h-2 w-2 rounded-full ${
                  idx === activeIndex ? 'bg-white' : 'bg-white/50'
                }`}
              />
            ))}
          </div>
        </section>

        <section className="flex flex-col items-center gap-3 mt-4">
          <h2 className="text-3xl font-semibold text-slate-900 mb-1">Grab a deal.</h2>
          <p className="text-slate-600 mb-4 text-center max-w-xl">
            Explore our curated collection of phones. Start shopping now or jump straight to your cart.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={() => navigate('/products')}
              className="rounded-full bg-blue-600 px-8 py-3 text-sm font-medium text-white shadow hover:bg-blue-700"
            >
              Start Shopping
            </button>
            <button
              onClick={() => navigate('/cart')}
              className="rounded-full border border-slate-300 px-8 py-3 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              View Cart ({cartCount})
            </button>
            <button
              onClick={() => navigate('/orders')}
              className="rounded-full border border-slate-300 px-8 py-3 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              My Orders
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Home;
