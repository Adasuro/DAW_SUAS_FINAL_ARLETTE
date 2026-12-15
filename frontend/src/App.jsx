import { useCallback, useState } from 'react';
import AuthView from './components/AuthView';
import StudentsDashboard from './components/StudentsDashboard';
import Toast from './components/Toast';
import { AuthProvider, useAuth } from './context/AuthContext';

function AppContent() {
  const { isAuthenticated } = useAuth();
  const [toast, setToast] = useState(null);

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  return (
    <>
      {isAuthenticated ? (
        <StudentsDashboard onNotify={notify} />
      ) : (
        <AuthView onNotify={notify} />
      )}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
