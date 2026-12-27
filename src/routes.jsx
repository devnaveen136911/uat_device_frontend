import { Navigate, Route, Routes } from 'react-router-dom';
import Splash from './flows/system/Splash.jsx';
import Login from './flows/system/Login.jsx';
import ComingSoon from './flows/system/ComingSoon.jsx';
import Home from './flows/workspace/Home.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Flow 0: Phase 1 */}
      <Route path="/" element={<Splash />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="/forgot-password"
        element={<ComingSoon title="Reset password" phase="Phase 2" showBottomNav={false} backTo="/login" />}
      />

      {/* Flow 1 & 2: Retailer onboarding (Phase 2) */}
      <Route
        path="/register/*"
        element={
          <ComingSoon
            title="Shop registration"
            phase="Phase 2"
            description="GST and No-GST retailer onboarding with OTP, KYC, bank penny-drop, shop photos and e-Sign arrives in Phase 2."
            showBottomNav={false}
            backTo="/login"
          />
        }
      />

      {/* Flow 3: Workspace */}
      <Route path="/home" element={<Home />} />
      <Route path="/files" element={<ComingSoon title="Customer files" phase="Phase 3" />} />
      <Route path="/files/:fileNo" element={<ComingSoon title="File details" phase="Phase 3" backTo="/files" />} />
      <Route path="/products" element={<ComingSoon title="Products" phase="Phase 3" />} />
      <Route path="/products/:id" element={<ComingSoon title="Product details" phase="Phase 3" backTo="/products" />} />
      <Route path="/notifications" element={<ComingSoon title="Notifications" phase="Phase 3" />} />
      <Route path="/menu" element={<ComingSoon title="Menu" phase="Phase 3" />} />
      <Route path="/videos" element={<ComingSoon title="Video guides" phase="Phase 3" />} />
      <Route path="/support" element={<ComingSoon title="Support tickets" phase="Phase 3" />} />
      <Route path="/support/new" element={<ComingSoon title="Raise ticket" phase="Phase 3" />} />
      <Route path="/support/:id" element={<ComingSoon title="Ticket detail" phase="Phase 3" backTo="/support" />} />

      {/* Flow 4: Customer loan 15 steps (Phases 4-5) */}
      <Route
        path="/loan/*"
        element={
          <ComingSoon
            title="New Customer Finance"
            phase="Phase 4–5"
            description="The 15-step customer loan flow (KYC, credit gauge, scheme, IMEI, e-Sign, mandate, lock, TVR & payout) arrives in Phases 4–5."
          />
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
