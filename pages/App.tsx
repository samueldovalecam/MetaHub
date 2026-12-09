import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CookieBanner } from './components/CookieBanner';
import { useAuth } from './context/AuthContext';
import { Dashboard } from './Dashboard';
import { Login } from './components/Login';
import { LandingPage } from './components/LandingPage';
import { ResetPassword } from './components/ResetPassword';
import { LegalPage } from './components/LegalPage';
import { AuthConfirm } from './components/AuthConfirm';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    const { session, loading } = useAuth();

    if (loading) return <div className="flex h-screen items-center justify-center bg-[#f8fafc]">Carregando...</div>;

    if (!session) {
        return <Navigate to="/login" replace />;
    }

    return <>{children}</>;
};

const LoginWrapper = ({ initialMode = 'login' }: { initialMode?: 'login' | 'register' }) => {
    const { session, loading } = useAuth();

    if (loading) return <div className="flex h-screen items-center justify-center bg-[#f8fafc]">Carregando...</div>;

    if (session) {
        return <Navigate to="/app" replace />;
    }

    return <Login initialMode={initialMode} />;
};

const App = () => {
    return (
        <BrowserRouter>
            <CookieBanner />
            <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginWrapper />} />
                {/* Página de destino dos anúncios: abre direto no formulário de cadastro */}
                <Route path="/cadastro" element={<LoginWrapper initialMode="register" />} />
                <Route path="/redefinir-senha" element={<ResetPassword />} />
                {/* Links dos e-mails de confirmação e recuperação de senha */}
                <Route path="/auth/confirm" element={<AuthConfirm />} />
                <Route path="/termos" element={<LegalPage doc="termos" />} />
                <Route path="/privacidade" element={<LegalPage doc="privacidade" />} />
                <Route
                    path="/app"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />
                {/* Redirect legacy or unknown routes */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
};

export default App;
