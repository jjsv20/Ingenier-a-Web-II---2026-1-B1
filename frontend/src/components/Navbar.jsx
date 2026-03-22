import { NavLink } from "react-router-dom";
import "../styles/navbar.css";

const links = [
    { to: "/peliculas", label: "Películas", icon: "bi-camera-video" },
    { to: "/genero", label: "Géneros", icon: "bi-film" },
    { to: "/director", label: "Directores", icon: "bi-person-video3" },
    { to: "/productora", label: "Productoras", icon: "bi-building" },
    { to: "/tipo", label: "Tipos", icon: "bi-tag" }
];

export default function Navbar() {
    return (
        <aside className="sidebar">

            {/* Brand */}
            <div className="sidebar__brand">
                <div className="sidebar__brand-icon">
                    <i className="bi bi-film" style={{ fontSize: "20px", color: "white" }}></i>
                </div>
                <div>
                    <div className="sidebar__brand-name">Cine IUDigital</div>
                    <div className="sidebar__brand-tagline">Panel de Administrador</div>
                </div>
            </div>

            {/* Nav links */}
            <nav className="sidebar__nav">
                <ul>
                    {links.map(({ to, label, icon }) => (
                        <li key={to}>
                            <NavLink
                                to={to}
                                className={({ isActive }) =>
                                    "sidebar__link" + (isActive ? " sidebar__link--active" : "")
                                }
                            >
                                <i className={`bi ${icon} sidebar__link-icon`}></i>
                                <span>{label}</span>
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>
        </aside>
    );
}