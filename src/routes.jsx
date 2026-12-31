import { Navigate, Route, Routes } from 'react-router-dom';
import Splash from './flows/system/Splash.jsx';
import Login from './flows/system/Login.jsx';
import Home from './flows/workspace/Home.jsx';
import FilesList from './flows/workspace/FilesList.jsx';
import FileDetail from './flows/workspace/FileDetail.jsx';
import Products from './flows/workspace/Products.jsx';
import ProductDetail from './flows/workspace/ProductDetail.jsx';
import Notifications from './flows/workspace/Notifications.jsx';
import Menu from './flows/workspace/Menu.jsx';
import ShopProfile from './flows/workspace/ShopProfile.jsx';
import Videos from './flows/workspace/Videos.jsx';
import SupportList from './flows/workspace/SupportList.jsx';
import SupportNew from './flows/workspace/SupportNew.jsx';
import SupportDone from './flows/workspace/SupportDone.jsx';
import TicketDetail from './flows/workspace/TicketDetail.jsx';
import RegisterFlow from './flows/onboarding/RegisterFlow.jsx';
import ForgotPassword from './flows/system/ForgotPassword.jsx';
import SystemState from './flows/system/SystemState.jsx';
import DemoScreens from './flows/system/DemoScreens.jsx';
import LoanFlow from './flows/loan/LoanFlow.jsx';
import RequireAuth from './context/RequireAuth.jsx';
import { isMockMode } from './config/env.js';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Flow 0: Phase 1 */}
      <Route path="/" element={<Splash />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/maintenance" element={<SystemState kind="maintenance" />} />
      <Route path="/update" element={<SystemState kind="update" />} />
      <Route path="/busy" element={<SystemState kind="busy" />} />
      <Route path="/offline" element={<SystemState kind="offline" />} />
      {isMockMode && <Route path="/demo/system" element={<DemoScreens />} />}

      {/* Flow 1 & 2: Retailer onboarding, with GST and without GST (Phase 2) */}
      <Route path="/register/*" element={<RegisterFlow />} />

      {/* Flow 3 & 4 need a logged-in retailer */}
      <Route element={<RequireAuth />}>
        {/* Flow 3: Workspace (Phase 3) */}
        <Route path="/home" element={<Home />} />
        <Route path="/files" element={<FilesList />} />
        <Route path="/files/:fileNo" element={<FileDetail />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/menu/profile" element={<ShopProfile />} />
        <Route path="/videos" element={<Videos />} />
        <Route path="/support" element={<SupportList />} />
        <Route path="/support/new" element={<SupportNew />} />
        <Route path="/support/new/done" element={<SupportDone />} />
        <Route path="/support/:id" element={<TicketDetail />} />

        {/* Flow 4: Customer loan steps 1-5 (Phase 4) + tracker for 6-15 (Phase 5) */}
        <Route path="/loan/*" element={<LoanFlow />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
