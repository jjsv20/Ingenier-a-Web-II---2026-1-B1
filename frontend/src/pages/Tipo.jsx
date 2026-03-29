import { useEffect, useState } from "react";
import "../styles/director.css";

const API = import.meta.env.VITE_API_URL + "/tipo";
const initialForm = { nombre: "", descripcion: "", fechaCreacion: "", fechaActualizacion: "" };

export default function Director() {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState(initialForm);
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [editId, setEditId] = useState(null);
    const [search, setSearch] = useState("");

    /* ── Cargar directores ── */
    const fetchDirectores = () => {
        setLoading(true);
        fetch(API)
            .then((r) => r.json())
            .then(setData)
            .catch(() => showToast("Error al cargar prodcutoras", "error"))
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchDirectores(); }, []);

    /* ── Toast ── */
    const showToast = (msg, type = "success") => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3500);
    };

    /* ── Validación ── */
    const validate = () => {
        const e = {};
        if (!form.nombre.trim()) e.nombre = "El nombre es obligatorio";
        if( !form.descripcion.trim()) e.descripcion = "La descripción es obligatoria";
        return e;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((f) => ({ ...f, [name]: value }));
        setErrors((er) => ({ ...er, [name]: undefined }));
    };

    /* ── Modal ── */
    const openCreate = () => {
        setForm(initialForm);
        setErrors({});
        setEditId(null);
        setModalOpen(true);
    };

    const openEdit = (item) => {
        setForm({ nombre: item.nombre, descripcion: item.descripcion });
        setErrors({});
        setEditId(item._id);
        setModalOpen(true);
    };

    const closeModal = () => setModalOpen(false);

    /* ── Guardar (POST o PUT) ── */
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
            fetchDirectores();
            showToast(editId ? "Tipo actualizado" : "Tipo creado correctamente");
        } catch {
            showToast("Error de conexión con el servidor", "error");
        } finally {
            setSaving(false);
        }
    };

    /* ── Filtro local ── */
    const filtered = data.filter((d) =>
        d.nombre.toLowerCase().includes(search.toLowerCase())
    );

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
                    <h1 className="page__title">Tipos</h1>
                    <p className="page__subtitle">Administración de Tipos cinematográficos</p>
                </div>
                <button className="btn btn--primary" onClick={openCreate}>
                    <i className="bi bi-plus-lg"></i>
                    Nuevo Tipo
                </button>
            </div>

            {/* Card tabla */}
            <div className="card">
                <div className="card__header">
                    <span className="card__title">Todos los tipos</span>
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
                        <p>Cargando tipos...</p>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="state-empty">
                        <i className="bi bi-camera-reels state-empty__icon"></i>
                        <p>{search ? "Sin resultados para esa búsqueda." : "No hay tipos registrados."}</p>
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
                                        <th>Fecha de Cración</th>
                                        <th>Fecha de Actualización</th>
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
                                            <td className="td--muted">
                                                {item.fechaCreacion
                                                    ? new Date(item.fechaCreacion).toLocaleDateString('es-ES', {
                                                        year: 'numeric',
                                                        month: 'long',
                                                        day: 'numeric'
                                                    })
                                                    : 'Fecha no disponible'
                                                }
                                            </td>

                                            <td className="td--muted">
                                                {item.fechaActualizacion
                                                    ? new Date(item.fechaActualizacion).toLocaleDateString('es-ES', {
                                                        year: 'numeric',
                                                        month: 'long',
                                                        day: 'numeric'
                                                    })
                                                    : 'Fecha no disponible'
                                                }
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
                            {filtered.length} de {data.length} tipos
                        </div>
                    </>
                )}
            </div>

            {/* Modal — solo cierra al hacer clic en el fondo oscuro */}
            {modalOpen && (
                <div
                    className="overlay">
                    <div className="modal">

                        <div className="modal__header">
                            <h2 className="modal__title">
                                {editId ? "Editar Tipo" : "Nuevo Tipo"}
                            </h2>
                            <button className="modal__close" onClick={closeModal}>✕</button>
                        </div>

                        <div className="modal__body">

                            {/* Nombre */}
                            <div className="field">
                                <label className="field__label">
                                    Nombre <span className="required">*</span>
                                </label>
                                <select
                                    name="nombre"
                                    value={form.nombre}
                                    onChange={handleChange}
                                    className="field__input field__select"
                                >
                                    <option value="Pelicula">Pelicula</option>
                                    <option value="Serie">Serie</option>
                                </select>
                            </div>

                            {/*Descripsiom */}
                            <div className="field">
                                <label className="field__label">
                                    Descripción <span className="required">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="descripcion"
                                    value={form.descripcion}
                                    onChange={handleChange}
                                    className={`field__input ${errors.descripcion ? "field__input--error" : ""}`}
                                    placeholder="Ej. Producción audiovisual de larga duración..."
                                    autoComplete="off"
                                />
                                {errors.descripcion && <p className="field__error">{errors.descripcion}</p>}
                            </div>
                        </div>

                        <div className="modal__footer">
                            <button className="btn btn--ghost" onClick={closeModal} disabled={saving}>
                                Cancelar
                            </button>
                            <button className="btn btn--primary" onClick={handleSubmit} disabled={saving}>
                                {saving ? "Guardando…" : editId ? "Actualizar" : "Crear Tipo"}
                            </button>
                        </div>

                    </div>
                </div>
            )}

        </div>
    );
}