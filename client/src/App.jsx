import {useEffect, useState} from 'react';
import {Route, Routes, useNavigate} from 'react-router-dom';
import Home from './views/Home';
import Header from './components/Header';
import Footer from './components/Footer';
import LunchMenu from './components/LunchMenu';
import MenuPage from './views/MenuPage';
import CartView from './views/CartView';
import RestaurantInfoPage from './views/RestaurantInfoPage';
import OrdersView from './views/OrdersView';
import AccountSettingsView from './views/AccountSettingsView';
import {supabase} from './lib/supabaseClient';

/**
 * Renders the application shell, routes, and shared shopping-cart state.
 *
 * @returns {JSX.Element} The application router content.
 */
function App() {
  const [cart, setCart] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const {
      data: {subscription},
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') navigate('/', {replace: true});
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  function addToCart(product, quantity = 1) {
    setCart((currentCart) => {
      const existing = currentCart.find(
        (item) => item.product.product_id === product.product_id,
      );

      if (existing) {
        return currentCart.map((item) =>
          item.product.product_id === product.product_id
            ? {...item, quantity: item.quantity + quantity}
            : item,
        );
      }

      return [...currentCart, {product, quantity}];
    });
  }

  function updateQuantity(productId, newQuantity) {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCart((currentCart) =>
      currentCart.map((item) =>
        item.product.product_id === productId
          ? {...item, quantity: newQuantity}
          : item,
      ),
    );
  }

  function removeFromCart(productId) {
    setCart((currentCart) =>
      currentCart.filter((item) => item.product.product_id !== productId),
    );
  }

  function clearCart() {
    setCart([]);
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="flex min-h-screen flex-col font-sans">
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-4 sm:px-6 sm:py-8">
        <Header cartCount={cartCount} onOpenCart={() => navigate('/cart')} />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/menu"
            element={
              <MenuPage cart={cart} setCart={setCart} addToCart={addToCart} />
            }
          />
          <Route path="/lunch-menu" element={<LunchMenu />} />

          <Route path="/lunch-menu/" element={<LunchMenu />} />

          <Route path="/restaurant" element={<RestaurantInfoPage />} />

          <Route
            path="/cart"
            element={
              <CartView
                cart={cart}
                updateQuantity={updateQuantity}
                removeFromCart={removeFromCart}
                clearCart={clearCart}
              />
            }
          />
          <Route path="/orders" element={<OrdersView />} />
          <Route path="/account" element={<AccountSettingsView />} />
        </Routes>
      </div>

      <Footer />
    </div>
  );
}

export default App;
