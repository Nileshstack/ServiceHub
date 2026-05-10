import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function MainLayout() {
  return (
    <div className="min-h-svh pt-32 pb-14 flex flex-col">
      <Navbar />
      <main className="flex-1 px-4 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-6xl w-full">
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  );
}
