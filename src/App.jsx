import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Dashboard, Auth } from "@/layouts";
import { useAuth } from "@/context/auth";

function ProtectedDashboard() {
  const { token, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-blue-gray-600">
        Memeriksa sesi...
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/auth/sign-in" replace state={{ from: location }} />;
  }

  return <Dashboard />;
}

function App() {
  return (
    <Routes>
      <Route path="/dashboard/*" element={<ProtectedDashboard />} />
      <Route path="/auth/*" element={<Auth />} />
      <Route path="*" element={<Navigate to="/dashboard/home" replace />} />
    </Routes>
  );
}

export default App;
