import { useAuth } from "@/hooks/useAuth";
import StudentDashboard from "@/components/dashboard/StudentDashboard";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { useLocation } from "wouter";

export default function Home() {
  const { user, isLoading } = useAuth();
  const [location, navigate] = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    navigate("/");
    return null;
  }

  // Check if user is admin
  const isAdmin = (user as any)?.role === 'admin' || (user as any)?.role === 'super_admin';

  if (isAdmin) {
    return <AdminLayout />;
  }

  return <StudentDashboard />;
}