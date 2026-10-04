import { Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Home from './pages/public/Home';
import Placeholder from './pages/public/Placeholder';

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/events" element={<Placeholder title="Events" />} />
          <Route path="/about" element={<Placeholder title="About" />} />
          <Route path="*" element={<Placeholder title="Coming soon" />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}