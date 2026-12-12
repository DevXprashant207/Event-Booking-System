/** Shared page shell (navbar/footer) with a route outlet and scroll-to-top on navigation. */
import { Outlet } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { AuthProvider } from '@/hooks/useAuthProvider';

export function RootLayout() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-[#070b14] text-[#f5f7fb]">
        <Navbar />
        <main>
          <Outlet />
        </main>
        <Footer />
      </div>
    </AuthProvider>
  );
}
