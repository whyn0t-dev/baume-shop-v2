import React from "react";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import Header from "./components/Header";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import { CartProvider } from "./lib/cart";
import { AuthProvider, useAuth } from "./lib/auth";
import { initAnalytics } from "./lib/analytics";
import { lazyPage, whenIdle } from "./lib/lazyPage";
import HomePage from "./pages/HomePage";
import SiteLoader from "./components/SiteLoader";
import ChatBubble from "./components/ChatBubble";
import CookieBanner from "./components/CookieBanner";
import ErrorBoundary, { ErrorBoundaryWithReset } from "./components/ErrorBoundary";
import SmoothScroll from "./components/motion/SmoothScroll";
import RevealObserver from "./components/motion/RevealObserver";

// Chaque page est un fichier séparé, téléchargé à la visite.
const ShopIndexPage = lazyPage(() => import("./pages/ShopIndexPage"));
const CategoryPage = lazyPage(() => import("./pages/CategoryPage"));
const ProductPage = lazyPage(() => import("./pages/ProductPage"));
const CartPage = lazyPage(() => import("./pages/CartPage"));
const CheckoutPage = lazyPage(() => import("./pages/CheckoutPage"));
const ConfirmationPage = lazyPage(() => import("./pages/ConfirmationPage"));
const AboutPage = lazyPage(() => import("./pages/AboutPage"));
const ContactPage = lazyPage(() => import("./pages/ContactPage"));
const FaqPage = lazyPage(() => import("./pages/FaqPage"));
const StorePage = lazyPage(() => import("./pages/StorePage"));
const AteliersPage = lazyPage(() => import("./pages/AteliersPage"));
const GuidesIndexPage = lazyPage(() => import("./pages/GuidesPage"), "GuidesIndexPage");
const GuideDetailPage = lazyPage(() => import("./pages/GuidesPage"), "GuideDetailPage");
const LoginPage = lazyPage(() => import("./pages/LoginPage"));
const RegisterPage = lazyPage(() => import("./pages/RegisterPage"));
const AccountPage = lazyPage(() => import("./pages/AccountPage"));
const ForgotPasswordPage = lazyPage(() => import("./pages/PasswordPages"), "ForgotPasswordPage");
const ResetPasswordPage = lazyPage(() => import("./pages/PasswordPages"), "ResetPasswordPage");
const MentionsLegalesPage = lazyPage(() => import("./pages/LegalPages"), "MentionsLegalesPage");
const CgvPage = lazyPage(() => import("./pages/LegalPages"), "CgvPage");
const PrivacyPage = lazyPage(() => import("./pages/LegalPages"), "PrivacyPage");
const DashBoardAdmin = lazyPage(() => import("./pages/DashBoardAdmin"));
const OrderItems = lazyPage(() => import("./pages/OrderItems"));
const NosExperts = lazyPage(() => import("./pages/NosExperts"));
const AdminProductCreate = lazyPage(() => import("./pages/AdminProductCreate"));
const AdminProductEdit = lazyPage(() => import("./pages/AdminProductEdit"));
const AdminWorkshopForm = lazyPage(() => import("./pages/AdminWorkshopForm"));
const NotFoundPage = lazyPage(() => import("./pages/NotFoundPage"));
const NewsletterUnsubscribePage = lazyPage(() => import("./pages/NewsletterUnsubscribePage"));
const QuizPage = lazyPage(() => import("./pages/QuizPage"));
const QuizResultsPage = lazyPage(() => import("./pages/QuizResultsPage"));
const OrderTrackingPage = lazyPage(() => import("./pages/OrderTrackingPage"));
const AdminScannerPage = lazyPage(() => import("./pages/AdminScannerPage"));
const EmailConfirmationPage = lazyPage(() => import("./pages/EmailConfirmationPage"));
const AdminChatPage = lazyPage(() => import("./pages/AdminChatPage"));
const CarteFidelitePage = lazyPage(() => import("./pages/CarteFidelitePage"));
const IntimitePage = lazyPage(() => import("./pages/IntimitePage"));
const SexualitePage = lazyPage(() => import("./pages/SexualitePage"));
const ReturnRequestPage = lazyPage(() => import("./pages/ReturnRequestPage"));
const AdminReturnsPage = lazyPage(() => import("./pages/AdminReturnsPage"));
const AdminCustomerPage = lazyPage(() => import("./pages/AdminCustomerPage"));
const CaissePage = React.lazy(() => import("./pages/CaissePage"));

function ScrollToTop() {
  const { pathname } = useLocation();
  React.useEffect(() => {
    if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true, force: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

function isAdminUser(user) {
  return (
    user?.role === "admin" ||
    user?.is_admin === true ||
    user?.isAdmin === true ||
    user?.profile?.role === "admin" ||
    user?.user_metadata?.role === "admin"
  );
}

function AdminRoute({ children }) {
  const { user, status } = useAuth();

  if (status === "loading") return null;

  if (!user || !isAdminUser(user)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function AppShell() {
  // La caisse s'affiche en plein écran, sans l'habillage du site.
  const { pathname } = useLocation();
  const isPos = pathname === "/caisse" || pathname.startsWith("/caisse/");

  // Précharge les pages d'achat une fois l'affichage terminé.
  React.useEffect(() => {
    if (isPos) return undefined;
    return whenIdle(() => {
      import("./pages/ShopIndexPage").catch(() => {});
      import("./pages/CategoryPage").catch(() => {});
      import("./pages/ProductPage").catch(() => {});
    });
  }, [isPos]);

  return (
    <>
      {!isPos && <SiteLoader />}
      <ScrollToTop />
      {!isPos && <Header />}
      <main>
        <React.Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
        <div className={isPos ? undefined : "baume-page-enter"}>
        <Routes>
          {/* La caisse gère sa propre session (activation par un admin). */}
          <Route
            path="/caisse"
            element={
              <React.Suspense fallback={null}>
                <CaissePage />
              </React.Suspense>
            }
          />
          <Route path="/" element={<HomePage />} />
          <Route
            path="/shop/besoin"
            element={<ShopIndexPage kind="besoin" />}
          />

          <Route
            path="/shop/besoin/intimite"
            element={<IntimitePage />}
          />

          <Route
            path="/shop/besoin/sexualite"
            element={<SexualitePage />}
          />

          <Route
            path="/shop/besoin/:slug"
            element={<CategoryPage kind="besoin" />}
          />
          <Route path="/shop/produit" element={<ShopIndexPage kind="produit" />} />
          <Route path="/shop/produit/:slug" element={<CategoryPage kind="produit" />} />
          <Route path="/produit/:slug" element={<ProductPage />} />
          <Route path="/panier" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/commande/confirmation" element={<ConfirmationPage />} />
          <Route path="/a-propos" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/boutique-geneve" element={<StorePage />} />
          <Route path="/ateliers" element={<AteliersPage />} />
          <Route path="/guides" element={<GuidesIndexPage />} />
          <Route path="/guides/:slug" element={<GuideDetailPage />} />
          <Route path="/connexion" element={<LoginPage />} />
          <Route path="/inscription" element={<RegisterPage />} />
          <Route path="/compte" element={<AccountPage />} />
          <Route path="/mot-de-passe-oublie" element={<ForgotPasswordPage />} />
          <Route path="/reinitialiser-mot-de-passe" element={<ResetPasswordPage />} />
          <Route path="/mentions-legales" element={<MentionsLegalesPage />} />
          <Route path="/cgv" element={<CgvPage />} />
          <Route path="/confidentialite" element={<PrivacyPage />} />
          <Route path="/experts" element={<NosExperts />} />
          <Route path="/admin/ateliers/nouveau" element={<AdminWorkshopForm />} />
          <Route path="/admin/ateliers/:id/modifier" element={<AdminWorkshopForm />} />
          <Route
            path="/admin/produits/nouveau"
            element={
              <AdminRoute>
                <AdminProductCreate />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/produits/:productId/modifier"
            element={
              <AdminRoute>
                <AdminProductEdit />
              </AdminRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <DashBoardAdmin />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/clients/:profileId"
            element={
              <AdminRoute>
                <AdminCustomerPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/orders/:orderId"
            element={
              <AdminRoute>
                <OrderItems />
              </AdminRoute>
            }
          />
          <Route path="/quiz" element={<QuizPage />} />
          <Route path="/quiz/resultats" element={<QuizResultsPage />} />
          <Route path="/commande/suivi/:orderId" element={<OrderTrackingPage />} />
          <Route
            path="/admin/scanner"
            element={
              <AdminRoute>
                <AdminScannerPage />
              </AdminRoute>
            }
          />
          <Route path="/confirmation-email" element={<EmailConfirmationPage />} />
          <Route
            path="/admin/chat"
            element={
              <AdminRoute>
                <React.Suspense fallback={null}>
                  <AdminChatPage />
                </React.Suspense>
              </AdminRoute>
            }
          />
          <Route path="/retour/:orderId" element={<ReturnRequestPage />} />
          <Route
            path="/admin/returns"
            element={
              <AdminRoute>
                <AdminReturnsPage />
              </AdminRoute>
            }
          />
          <Route path="/newsletter/desabonnement" element={<NewsletterUnsubscribePage />} />
          <Route path="/carte" element={<CarteFidelitePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        </div>
        </React.Suspense>
      </main>
      {!isPos && (
        <>
          <Footer />
          <CartDrawer />
          <ChatBubble />
          <CookieBanner />
        </>
      )}
      <Toaster
        position="top-right"
        richColors
        toastOptions={{
          style: {
            background: "#FFFFFF",
            border: "1px solid #E7DDD3",
            color: "#111111",
            fontFamily: "Inter, sans-serif",
          },
        }}
      />
    </>
  );
}

initAnalytics();

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <SmoothScroll />
          <RevealObserver />
          <ErrorBoundaryWithReset>
            <AppShell />
          </ErrorBoundaryWithReset>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
