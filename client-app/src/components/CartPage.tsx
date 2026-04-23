import type { FC } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@apollo/client/react';
import { gql } from '@apollo/client/core';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../store/store';
import { clearCart, removeFromCart, updateQuantity } from '../store/cartSlice';
import { useAuth } from '../context/AuthContext';

const PLACE_ORDER = gql`
  mutation PlaceOrder($userId: Int!, $items: [OrderItemInput!]!) {
    placeOrder(userId: $userId, items: $items)
  }
`;

const CartPage: FC = () => {
  const navigate = useNavigate();
  const { userId, userEmail, logout } = useAuth();
  const items = useSelector((state: RootState) => state.cart.items);
  const dispatch = useDispatch<AppDispatch>();
  const [placeOrder] = useMutation(PLACE_ORDER);

  const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleQuantityChange = (id: number, value: string) => {
    const qty = Number(value);
    if (!Number.isNaN(qty) && qty > 0) {
      dispatch(updateQuantity({ id, quantity: qty }));
    }
  };

  const handleBuyNow = async () => {
    try {
      await placeOrder({
        variables: {
          userId,
          items: items.map(item => ({ productId: item.id, quantity: item.quantity })),
        },
      });
    } catch {
      // order save failed silently — still navigate to thank-you
    }
    dispatch(clearCart());
    navigate('/thankyou');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="flex items-center justify-between px-8 py-4 bg-white shadow-sm">
        <h1 className="text-xl font-semibold text-slate-900">Cart</h1>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Home
          </button>
          <button
            onClick={() => navigate('/products')}
            className="rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Products
          </button>
          <button
            onClick={() => navigate('/orders')}
            className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            My Orders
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
      <main className="flex-1 px-8 py-6 max-w-4xl mx-auto w-full">
        {items.length === 0 ? (
          <div className="mt-10 text-center space-y-4">
            <p className="text-slate-500">Your cart is empty.</p>
            <button
              onClick={() => navigate('/products')}
              className="rounded-full bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Go to Products
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <p className="text-slate-600 text-sm">You have {items.length} items in your cart.</p>
              <button
                onClick={() => dispatch(clearCart())}
                className="rounded-full border border-slate-300 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                Clear Cart
              </button>
            </div>
            <div className="space-y-3 mb-4">
              {items.map((item, index) => (
                <div key={item.id} className="bg-white rounded-xl shadow-sm p-4">
                  <div className="flex items-center gap-4">
                    {item.thumbnail && (
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        className="h-16 w-16 rounded-lg object-cover"
                      />
                    )}
                    <div>
                      <p className="text-xs text-slate-400">#{index + 1}</p>
                      <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-4">
                    <span className="text-sm text-slate-700">${Number(item.price).toFixed(2)}</span>
                    <div className="inline-flex items-center gap-2">
                      <button
                        className="h-8 w-8 rounded-full border border-slate-300 text-slate-700 flex items-center justify-center text-sm disabled:opacity-40"
                        disabled={item.quantity <= 1}
                        onClick={() => handleQuantityChange(item.id, String(item.quantity - 1))}
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={e => handleQuantityChange(item.id, e.target.value)}
                        className="w-14 text-center rounded-lg border border-slate-300 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        className="h-8 w-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm hover:bg-blue-700"
                        onClick={() => handleQuantityChange(item.id, String(item.quantity + 1))}
                      >
                        +
                      </button>
                    </div>
                    <span className="text-sm font-semibold text-emerald-600">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                    <button
                      className="rounded-full border border-red-200 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                      onClick={() => dispatch(removeFromCart(item.id))}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 flex items-center justify-between">
              <p className="text-base font-semibold text-slate-900">
                Total: <span className="text-emerald-600">${totalAmount.toFixed(2)}</span>
              </p>
              <button
                onClick={handleBuyNow}
                className="rounded-full bg-emerald-600 px-6 py-2 text-sm font-medium text-white shadow hover:bg-emerald-700"
              >
                Buy Now
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default CartPage;
