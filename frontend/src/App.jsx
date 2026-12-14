import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Books from './pages/Books.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Landing from './pages/Landing.jsx';
import Loans from './pages/Loans.jsx';
import Login from './pages/Login.jsx';
import Members from './pages/Members.jsx';
import NotFound from './pages/NotFound.jsx';
import Register from './pages/Register.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />

      <Route element={<Navbar />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/books" element={<Books />} />
        <Route path="/loans" element={<Loans />} />
        <Route path="/members" element={<Members />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
