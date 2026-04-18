// import './App.css';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from './store/store';
import Home from './components/Home';
import ProductsPage from './components/ProductsPage';
import CartPage from './components/CartPage';

type View = 'home' | 'products' | 'cart' | 'thankyou';

function App() {
  const [view, setView] = useState<View>('home');
  const cartItems = useSelector((state: RootState) => state.cart.items);

  if (view === 'home') {
    return (
      <Home
        onGoToProducts={() => setView('products')}
        onGoToCart={() => setView('cart')}
        cartCount={cartItems.length}
      />
    );
  }

  if (view === 'products') {
    return (
      <ProductsPage
        onGoHome={() => setView('home')}
        onGoToCart={() => setView('cart')}
        cartCount={cartItems.length}
      />
    );
  }

  if (view === 'cart') {
    return (
      <CartPage
        onGoHome={() => setView('home')}
        onGoToProducts={() => setView('products')}
        onBuyNow={() => setView('thankyou')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="flex items-center justify-between px-8 py-4 bg-white shadow-sm">
        <h1 className="text-xl font-semibold text-slate-900">Thank you</h1>
      </header>
      <main className="flex-1 flex flex-col items-center justify-center px-4">
        <div className="max-w-md text-center space-y-4">
          <p className="text-slate-700 text-base">
            Thank you for buying and we added 10 percent of the shopping amount in the credit
            points.
          </p>
          <button
            onClick={() => setView('products')}
            className="rounded-full bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Back to Products
          </button>
        </div>
      </main>
    </div>
  );
}

export default App;
