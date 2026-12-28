import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import AppShell from './components/AppShell.jsx';
import InstallGate from './flows/system/InstallGate.jsx';
import AppRoutes from './routes.jsx';

export default function App() {
  return (
    <InstallGate>
      <BrowserRouter>
        <AuthProvider>
          <AppShell>
            <AppRoutes />
          </AppShell>
        </AuthProvider>
      </BrowserRouter>
    </InstallGate>
  );
}
