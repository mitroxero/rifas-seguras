import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "@/components/Layout";
import HomePage from "@/pages/HomePage";
import RafflePage from "@/pages/RafflePage";
import NumberSelectorPage from "@/pages/NumberSelectorPage";
import CheckoutPage from "@/pages/CheckoutPage";
import ConfirmationPage from "@/pages/ConfirmationPage";
import VerifierPage from "@/pages/VerifierPage";
import WinnersPage from "@/pages/WinnersPage";
import HowToPage from "@/pages/HowToPage";
import FAQPage from "@/pages/FAQPage";
import TermsPage from "@/pages/TermsPage";
import AdminLogin from "@/pages/admin/AdminLogin";
import AdminLayout from "@/pages/admin/AdminLayout";
import Dashboard from "@/pages/admin/Dashboard";
import RafflesAdmin from "@/pages/admin/RafflesAdmin";
import OrdersAdmin from "@/pages/admin/OrdersAdmin";
import ParticipantsAdmin from "@/pages/admin/ParticipantsAdmin";
import WinnersAdmin from "@/pages/admin/WinnersAdmin";
import ReportsAdmin from "@/pages/admin/ReportsAdmin";

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          {/* Public */}
          <Route path="/" element={<HomePage />} />
          <Route path="/sorteo/:slug" element={<RafflePage />} />
          <Route path="/sorteo/:slug/boletos" element={<NumberSelectorPage />} />
          <Route path="/checkout/datos" element={<CheckoutPage />} />
          <Route path="/pago/exitoso" element={<ConfirmationPage />} />
          <Route path="/verificar" element={<VerifierPage />} />
          <Route path="/ganadores" element={<WinnersPage />} />
          <Route path="/como-participar" element={<HowToPage />} />
          <Route path="/preguntas-frecuentes" element={<FAQPage />} />
          <Route path="/terminos" element={<TermsPage />} />

          {/* Admin */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="sorteos" element={<RafflesAdmin />} />
            <Route path="ordenes" element={<OrdersAdmin />} />
            <Route path="participantes" element={<ParticipantsAdmin />} />
            <Route path="ganadores" element={<WinnersAdmin />} />
            <Route path="reportes" element={<ReportsAdmin />} />
          </Route>
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
