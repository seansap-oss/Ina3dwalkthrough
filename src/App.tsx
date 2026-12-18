import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { WalkthroughPage } from './pages/WalkthroughPage';
import { BookPage } from './pages/BookPage';
import { HologramPage } from './pages/HologramPage';
import { KioskPage } from './pages/KioskPage';
import { AdminPage } from './pages/AdminPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/walkthrough" element={<WalkthroughPage />} />
        <Route path="/book" element={<BookPage />} />
        <Route path="/hologram" element={<HologramPage />} />
        <Route path="/kiosk" element={<KioskPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
