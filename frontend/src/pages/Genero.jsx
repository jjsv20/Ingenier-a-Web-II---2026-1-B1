import { useEffect, useState } from "react";
import "../styles/genero.css";
import { FilmIcon } from "lucide-react";

const API = import.meta.env.VITE_API_URL + "/genero";
const initialForm = { nombre: "", descripcion: "", estado: "Activo" };

export default function Genero() {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState(initialForm);
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [editId, setEditId] = useState(null);
    const [search, setSearch] = useState("");

    /* ── Cargar ── */
    const fetchGeneros = () => {
        setLoading(true);
        fetch(API)
            .then((r) => r.json())
            .then(setData)
            .catch(() => showToast("Error al cargar géneros", "error"))
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchGeneros(); }, []);

    /* ── Toast ── */
    const showToast = (msg, type = "success") => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3500);
    };

    /* ── Validación ── */
    const validate = () => {
        const e = {};
        if (!form.nombre.trim()) e.nombre = "El nombre es obligatorio.";
        if (!form.descripcion.trim()) e.descripcion = "La descripción es obligatoria.";
        return e;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((f) => ({ ...f, [name]: value }));
        setErrors((er) => ({ ...er, [name]: undefined }));
    };

    /* ── Modal ── */
    const openCreate = () => {
        setForm(initialForm); setErrors({}); setEditId(null); setModalOpen(true);
    };
    const openEdit = (item) => {
        setForm({ nombre: item.nombre, descripcion: item.descripcion, estado: item.estado });
        setErrors({}); setEditId(item._id); setModalOpen(true);
    };
    const closeModal = () => setModalOpen(false);

    /* ── Guardar ── */
    const handleSubmit = async () => {
        const e = validate();
        if (Object.keys(e).length) { setErrors(e); return; }
        setSaving(true);
        try {
            const url = editId ? `${API}/${editId}` : API;
            const method = editId ? "PUT" : "POST";
            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });
            if (!res.ok) {
                const body = await res.json();
                if (body.errors) {
                    const srv = {};
                    body.errors.forEach(({ param, msg }) => { srv[param] = msg; });
                    setErrors(srv);
                } else {
                    showToast(body.message || "Error al guardar", "error");
                }
                return;
            }
            closeModal();
            fetchGeneros();
            showToast(editId ? "Género actualizado" : "Género creado correctamente");
        } catch {
            showToast("Error de conexión con el servidor", "error");
        } finally {
            setSaving(false);
        }
    };

    /* ── Filtro local ── */
    const filtered = data.filter(
        (g) =>
            g.nombre.toLowerCase().includes(search.toLowerCase()) ||
            g.descripcion.toLowerCase().includes(search.toLowerCase())
    );

    const activos = data.filter((g) => g.estado === "Activo").length;
    const inactivos = data.length - activos;

    /* ── Render ── */
    return (
        <div className="page">

            {/* Toast */}
            {toast && (
                <div className={`toast toast--${toast.type}`}>
                    <span>{toast.msg}</span>
                    <button className="toast__close" onClick={() => setToast(null)}>✕</button>
                </div>
            )}

            {/* Header */}
            <div className="page__header">
                <div>
                    <h1 className="page__title">Géneros</h1>
                    <p className="page__subtitle">Administración de géneros cinematográficos</p>
                </div>
                <button className="btn btn--primary" onClick={openCreate}>
                    <i className="bi bi-plus-lg"></i>
                    Nuevo Género
                </button>
            </div>

            {/* Stats */}
            {!loading && (
                <div className="stats-strip">
                    <div className="stat-chip">
                        <div className="stat-chip__value">{data.length}</div>
                        <div className="stat-chip__label">Total géneros</div>
                    </div>
                    <div className="stat-chip">
                        <div className="stat-chip__value stat-chip__value--blue">{activos}</div>
                        <div className="stat-chip__label">Activos</div>
                    </div>
                    <div className="stat-chip">
                        <div className="stat-chip__value">{inactivos}</div>
                        <div className="stat-chip__label">Inactivos</div>
                    </div>
                </div>
            )}

            {/* Card tabla */}
            <div className="card">
                <div className="card__header">
                    <span className="card__title">Todos los géneros</span>
                    <div className="search-wrap">
                        <i className="bi bi-search"></i>
                        <input
                            className="search-input"
                            placeholder="Buscar..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="state-empty">
                        <div className="spinner" />
                        <p>Cargando géneros…</p>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="state-empty">
                        <FilmIcon />
                        <p>{search ? "Sin resultados para esa búsqueda." : "No hay géneros registrados."}</p>
                    </div>
                ) : (
                    <>
                        <div className="table-wrapper">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th className="th--center">#</th>
                                        <th>Nombre</th>
                                        <th>Descripción</th>
                                        <th>Estado</th>
                                        <th className="th--center">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map((item, i) => (
                                        <tr key={item._id}>
                                            <td className="td--center">
                                                <span className="row-num">{i + 1}</span>
                                            </td>
                                            <td className="td--bold">{item.nombre}</td>
                                            <td className="td--muted">{item.descripcion}</td>
                                            <td>
                                                <span className={`badge ${item.estado === "Activo" ? "badge--active" : "badge--inactive"}`}>
                                                    {item.estado}
                                                </span>
                                            </td>
                                            <td className="td--center">
                                                <button
                                                    className="btn btn--icon"
                                                    title="Editar"
                                                    onClick={() => openEdit(item)}
                                                >
                                                    <i className="bi bi-pencil"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="card__footer">
                            {filtered.length} de {data.length} género{data.length !== 1 ? "s" : ""}
                        </div>
                    </>
                )}
            </div>

            {/* Modal */}
            {modalOpen && (
                <div className="overlay">
                    <div className="modal" onClick={(e) => e.stopPropagation()}>

                        <div className="modal__header">
                            <h2 className="modal__title">{editId ? "Editar Género" : "Nuevo Género"}</h2>
                            <button className="modal__close" onClick={closeModal}>
                                <i className="bi bi-x-lg"></i>
                            </button>
                        </div>

                        <div className="modal__body">
                            <div className="field">
                                <label className="field__label">
                                    Nombre <span className="required">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="nombre"
                                    value={form.nombre}
                                    onChange={handleChange}
                                    className={`field__input ${errors.nombre ? "field__input--error" : ""}`}
                                    placeholder="Ej. Ciencia Ficción"
                                    autoComplete="off"
                                />
                                {errors.nombre && <p className="field__error">{errors.nombre}</p>}
                            </div>

                            <div className="field">
                                <label className="field__label">
                                    Descripción <span className="required">*</span>
                                </label>
                                <textarea
                                    name="descripcion"
                                    value={form.descripcion}
                                    onChange={handleChange}
                                    rows={3}
                                    className={`field__input field__textarea ${errors.descripcion ? "field__input--error" : ""}`}
                                    placeholder="Breve descripción del género…"
                                />
                                {errors.descripcion && <p className="field__error">{errors.descripcion}</p>}
                            </div>

                            <div className="field">
                                <label className="field__label">Estado</label>
                                <select
                                    name="estado"
                                    value={form.estado}
                                    onChange={handleChange}
                                    className="field__input field__select"
                                >
                                    <option value="Activo">Activo</option>
                                    <option value="Inactivo">Inactivo</option>
                                </select>
                            </div>
                        </div>

                        <div className="modal__footer">
                            <button className="btn btn--ghost" onClick={closeModal} disabled={saving}>
                                Cancelar
                            </button>
                            <button className="btn btn--primary" onClick={handleSubmit} disabled={saving}>
                                {saving ? "Guardando…" : editId ? "Actualizar" : "Crear Género"}
                            </button>
                        </div>

                    </div>
                </div>
            )}

        </div>
    );
}