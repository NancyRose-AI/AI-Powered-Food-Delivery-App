import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { AnimatePresence } from 'framer-motion';
import { store } from './store/store';
import AppRoutes from './routes/AppRoutes';
import { useTheme } from './hooks/useTheme';
import useAppInitializer from './hooks/useAppInitializer';
import { NotificationProvider } from './context/NotificationContext';

function AppShell() {
  useTheme();
  useAppInitializer();

  return (
    <NotificationProvider>
        <div className="min-h-screen bg-surface text-foreground transition-colors duration-300">
          <BrowserRouter>
            <AnimatePresence mode="wait">
              <AppRoutes />
            </AnimatePresence>
          </BrowserRouter>
        </div>
    </NotificationProvider>
  );
}

function App() {
  return (
    <Provider store={store}>
      <AppShell />
    </Provider>
  );
}

export default App;
