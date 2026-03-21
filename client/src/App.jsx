import { Route, Routes } from "react-router-dom";
import ClientLayout from "./layouts/ClientLayout";
import AuthPage from "./pages/AuthPage";
import GoogleAuthCallbackPage from "./pages/GoogleAuthCallbackPage";
import HomePage from "./pages/HomePage";
import ProductDetailsPage from "./pages/ProductDetailsPage";

function App() {
  return (
    <Routes>
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/auth/google/callback" element={<GoogleAuthCallbackPage />} />
      <Route element={<ClientLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/products/:filename" element={<ProductDetailsPage />} />
      </Route>
    </Routes>
  );
}

export default App;
