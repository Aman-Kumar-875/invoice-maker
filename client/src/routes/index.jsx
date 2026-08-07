import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { LoginPage } from '../features/auth/pages/LoginPage';
import { DashboardPage } from '../features/dashboard/pages/DashboardPage';
import { ProductsPage } from '../features/products/pages/ProductsPage';
import { SettingsPage } from '../features/settings/pages/SettingsPage';
import { AiExtractPage } from '../modules/ai/AiExtractPage';
import { InvoiceListPage } from '../modules/invoice/InvoiceListPage';
import { CreateInvoicePage } from '../modules/invoice/CreateInvoicePage';
import { EditInvoicePage } from '../modules/invoice/EditInvoicePage';
import { APP_ROUTES } from '../constants/routes';
import { ProtectedRoute } from './ProtectedRoute';
import { PublicRoute } from './PublicRoute';

export const AppRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path={APP_ROUTES.public.login}
          element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          }
        />

        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path={APP_ROUTES.private.dashboard} element={<DashboardPage />} />
          <Route path="/ai-extract" element={<AiExtractPage />} />
          <Route path={APP_ROUTES.private.invoices} element={<InvoiceListPage />} />
          <Route path={APP_ROUTES.private.newInvoice} element={<CreateInvoicePage />} />
          <Route path={APP_ROUTES.private.editInvoice(':id')} element={<EditInvoicePage />} />
          <Route path={APP_ROUTES.private.products} element={<ProductsPage />} />
          <Route path={APP_ROUTES.private.settings} element={<SettingsPage />} />
        </Route>

        <Route path="/" element={<Navigate to={APP_ROUTES.private.dashboard} replace />} />
        <Route path="*" element={<Navigate to={APP_ROUTES.private.dashboard} replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;
