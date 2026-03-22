import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import Navbar from "./components/Navbar";
import Genero from "./pages/Genero";
import Director from "./pages/Director"
import Productora from "./pages/Productora";
import Tipo from "./pages/Tipo"
import Media from "./pages/Media"

function Layout() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/peliculas" element={<Media />} />
          <Route path="/genero" element={<Genero />} />
          <Route path="/director" element={<Director />} />
          <Route path="/productora" element={<Productora />} />
          <Route path="/tipo" element={<Tipo />} />

        </Route>
      </Routes>
    </BrowserRouter>
  );
}