import { lazy, Suspense } from "react";
import { HashRouter, Routes, Route, useLocation } from "react-router-dom";
const Index = lazy(() => import("./pages/Index"));
const Login = lazy(() => import("./pages/Login"));
const Cadastro = lazy(() => import("./pages/Cadastro"));
const EsqueciSenha = lazy(() => import("./pages/EsqueciSenha"));
const Welcome = lazy(() => import("./pages/Welcome"));
const LoginEntregador = lazy(() => import("./pages/LoginEntregador"));
const TelaEntregas = lazy(() => import("./pages/TelaEntregas"));
const TelaAdmin = lazy(() => import("./pages/TelaAdmin"));
const ResetSenha = lazy(() => import("./pages/ResetSenha"));
const NotFound = lazy(() => import("./pages/NotFound"));

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <div className="animate-page">
      <Suspense fallback={<div>Carregando...</div>}>
        <Routes location={location}>
          <Route path="/" element={<Welcome />} />
          <Route path="/login" element={<Login />} />
          <Route path="/login-entregador" element={<LoginEntregador />} />
          <Route path="/tela-entregas" element={<TelaEntregas />} />
          <Route path="/cadastro" element={<Cadastro />} />
          <Route path="/esqueci-senha" element={<EsqueciSenha />} />
          <Route path="/reset-senha" element={<ResetSenha />} />
          <Route path="/tela-inicial" element={<Index />} />
          <Route path="/tela-admin" element={<TelaAdmin />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </div>
  );
};

const App = () => {
  return (
    <HashRouter>
      <AnimatedRoutes />
    </HashRouter>
  );
};

export default App;
