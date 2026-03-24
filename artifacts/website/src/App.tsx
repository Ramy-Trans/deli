import { useState } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import AuthModal from "@/components/AuthModal";
import CartDrawer from "@/components/CartDrawer";
import HomePage from "@/pages/Home";
import MenuPage from "@/pages/Menu";
import CheckoutPage from "@/pages/Checkout";
import OrdersPage from "@/pages/Orders";
import OrderDetailPage from "@/pages/OrderDetail";

const queryClient = new QueryClient();
const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

function App() {
  const [showAuth, setShowAuth] = useState(false);
  const [showCart, setShowCart] = useState(false);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <CartProvider>
          <WouterRouter base={BASE}>
            <Navbar onAuthClick={() => setShowAuth(true)} onCartClick={() => setShowCart(true)} />

            <Switch>
              <Route path="/" component={() => <HomePage onAuthRequired={() => setShowAuth(true)} />} />
              <Route path="/menu" component={MenuPage} />
              <Route path="/checkout" component={CheckoutPage} />
              <Route path="/orders" component={() => <OrdersPage onAuthRequired={() => setShowAuth(true)} />} />
              <Route path="/orders/:id" component={OrderDetailPage} />
              <Route component={() => (
                <div style={{ textAlign: "center", padding: "80px 24px" }}>
                  <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 48, marginBottom: 12 }}>404</p>
                  <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 16 }}>Page not found</p>
                </div>
              )} />
            </Switch>

            {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
            {showCart && <CartDrawer onClose={() => setShowCart(false)} onAuthRequired={() => { setShowCart(false); setShowAuth(true); }} />}
          </WouterRouter>
        </CartProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
