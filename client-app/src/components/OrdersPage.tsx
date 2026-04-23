import type { FC } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { gql } from '@apollo/client/core';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../store/store';
import { addToCart } from '../store/cartSlice';
import { useAuth } from '../context/AuthContext';

interface Order {
  order_id: number;
  product_id: number;
  quantity: number;
  order_date: string;
  title: string;
  price: number;
  thumbnail?: string;
}

const GET_ORDERS = gql`
  query GetOrders($userId: Int!) {
    orders(userId: $userId) {
      order_id product_id quantity order_date title price thumbnail
    }
  }
`;

const OrdersPage: FC = () => {
  const navigate = useNavigate();
  const { userId, userEmail, logout } = useAuth();
  const dispatch = useDispatch<AppDispatch>();

  const { data, loading, error } = useQuery<{ orders: Order[] }>(GET_ORDERS, {
    variables: { userId },
    skip: !userId,
  });
  const orders: Order[] = data?.orders ?? [];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="flex items-center justify-between px-8 py-4 bg-white shadow-sm">
        <h1 className="text-xl font-semibold text-slate-900">My Orders</h1>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Home
          </button>
          <button
            onClick={() => navigate('/products')}
            className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Products
          </button>
          <button
            onClick={() => navigate('/cart')}
            className="rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Cart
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
        {loading && <p className="text-slate-500 mt-4">Loading orders…</p>}
        {error && <p className="mt-4 text-sm text-red-600">{error.message}</p>}

        {!loading && !error && orders.length === 0 && (
          <div className="mt-10 text-center space-y-4">
            <p className="text-slate-500">You haven't placed any orders yet.</p>
            <button
              onClick={() => navigate('/products')}
              className="rounded-full bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Start Shopping
            </button>
          </div>
        )}

        {orders.length > 0 && (
          <div className="space-y-3">
            {orders.map(order => (
              <div key={order.order_id} className="bg-white rounded-xl shadow-sm p-4 flex items-center gap-4">
                {order.thumbnail && (
                  <img
                    src={order.thumbnail}
                    alt={order.title}
                    className="h-16 w-16 rounded-lg object-cover flex-shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{order.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Qty: {order.quantity} &nbsp;·&nbsp; ${Number(order.price).toFixed(2)} each
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Ordered on {new Date(order.order_date).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex-shrink-0 text-right space-y-2">
                  <p className="text-sm font-semibold text-emerald-600">
                    ${(Number(order.price) * order.quantity).toFixed(2)}
                  </p>
                  <button
                    onClick={() => {
                      dispatch(addToCart({
                        id: order.product_id,
                        title: order.title,
                        price: Number(order.price),
                        thumbnail: order.thumbnail,
                      }));
                      navigate('/cart');
                    }}
                    className="rounded-full bg-blue-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                  >
                    Buy Again
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default OrdersPage;
