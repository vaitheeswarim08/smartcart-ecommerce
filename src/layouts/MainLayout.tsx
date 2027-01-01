import { Outlet } from 'react-router-dom';
import { CompareBar } from '../components/CompareBar';
import { DemoNotice } from '../components/FeedbackStates';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';

export function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f6f6f4] text-[#111317]">
      <Navbar />
      <DemoNotice />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CompareBar />
    </div>
  );
}
