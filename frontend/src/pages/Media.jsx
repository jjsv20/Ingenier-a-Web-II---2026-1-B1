import { useEffect, useState } from "react";
import "../styles/media.css";

const BASE = import.meta.env.VITE_API_URL;
const API = `${BASE}/media`;
const API_GEN = `${BASE}/genero`;
const API_DIR = `${BASE}/director`;
const API_PROD = `${BASE}/productora`;
const API_TIPO = `${BASE}/tipo`;

const initialForm = {
    serial: "", titulo: "", sipnosis: "", url: "",
    imagen: "", añoEstreno: "", genero: "", director: "",
    productora: "", tipo: ""
};

export default function Media() {
    const [data, setData] = useState([]);
    const [generos, setGeneros] = useState([]);
    const [directores, setDirectores] = useState([]);
    const [productoras, setProductoras] = useState([]);
    const [tipos, setTipos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState(initialForm);
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [editId, setEditId] = useState(null);
    const [search, setSearch] = useState("");
    const [filterTipo, setFilterTipo] = useState("todos");

    const fetchAll = () => {
        setLoading(true);
        Promise.all([
            fetch(API).then(r => r.json()),
            fetch(API_GEN).then(r => r.json()),
            fetch(API_DIR).then(r => r.json()),
            fetch(API_PROD).then(r => r.json()),
            fetch(API_TIPO).then(r => r.json()),
        ])
            .then(([media, gen, dir, prod, tip]) => {
                setData(media);
                setGeneros(gen);
                setDirectores(dir);
                setProductoras(prod);
                setTipos(tip);
            })
            .catch(() => showToast("Error al cargar datos", "error"))
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchAll(); }, []);

    const showToast = (msg, type = "success") => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3500);
    };

    const validate = () => {
        const e = {};
        if (!form.serial.trim()) e.serial = "El serial es obligatorio.";
        if (!form.titulo.trim()) e.titulo = "El título es obligatorio.";
        if (!form.sipnosis.trim()) e.sipnosis = "La sinopsis es obligatoria.";
        if (!form.url.trim()) e.url = "La URL es obligatoria.";
        if (!form.imagen.trim()) e.imagen = "La imagen es obligatoria.";
        if (!form.añoEstreno) e.añoEstreno = "El año de estreno es obligatorio.";
        if (!form.genero) e.genero = "El género es obligatorio.";
        if (!form.director) e.director = "El director es obligatorio.";
        if (!form.productora) e.productora = "La productora es obligatoria.";
        if (!form.tipo) e.tipo = "El tipo es obligatorio.";
        return e;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(f => ({ ...f, [name]: value }));
        setErrors(er => ({ ...er, [name]: undefined }));
    };

    const openCreate = () => {
        setForm(initialForm); setErrors({}); setEditId(null); setModalOpen(true);
    };

    const openEdit = (item) => {
        setForm({
            serial: item.serial,
            titulo: item.titulo,
            sipnosis: item.sipnosis,
            url: item.url,
            imagen: item.imagen,
            añoEstreno: item.añoEstreno,
            genero: item.genero?._id || item.genero,
            director: item.director?._id || item.director,
            productora: item.productora?._id || item.productora,
            tipo: item.tipo?._id || item.tipo,
        });
        setErrors({}); setEditId(item._id); setModalOpen(true);
    };

    const closeModal = () => setModalOpen(false);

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
            fetchAll();
            showToast(editId ? "Película actualizada" : "Película creada correctamente");
        } catch {
            showToast("Error de conexión con el servidor", "error");
        } finally {
            setSaving(false);
        }
    };

    const filtered = data.filter(item => {
        const matchSearch = item.titulo.toLowerCase().includes(search.toLowerCase()) ||
            item.serial.toLowerCase().includes(search.toLowerCase());
        const matchTipo = filterTipo === "todos" ||
            (item.tipo?.nombre || "").toLowerCase() === filterTipo.toLowerCase();
        return matchSearch && matchTipo;
    });

    const peliculas = data.filter(d => (d.tipo?.nombre || "").toLowerCase().includes("pelicul")).length;
    const series = data.filter(d => (d.tipo?.nombre || "").toLowerCase().includes("serie")).length;

    return (
        <div className="page">

            {toast && (
                <div className={`toast toast--${toast.type}`}>
                    <span>{toast.msg}</span>
                    <button className="toast__close" onClick={() => setToast(null)}>
                        <i className="bi bi-x" />
                    </button>
                </div>
            )}

            <div className="page__header">
                <div>
                    <h1 className="page__title">Películas</h1>
                    <p className="page__subtitle">Administración del catálogo multimedia</p>
                </div>
                <button className="btn btn--primary" onClick={openCreate}>
                    <i className="bi bi-plus-lg" />
                    Nueva Película
                </button>
            </div>

            {!loading && (
                <div className="stats-strip">
                    <div className="stat-chip">
                        <div className="stat-chip__value stat-chip__value--blue">{peliculas}</div>
                        <div className="stat-chip__label">Películas</div>
                    </div>
                    <div className="stat-chip">
                        <div className="stat-chip__value">{series}</div>
                        <div className="stat-chip__label">Series</div>
                    </div>
                </div>
            )}

            <div className="controls-bar">
                <div className="search-wrap">
                    <i className="bi bi-search" />
                    <input
                        className="search-input"
                        placeholder="Buscar por título o serial..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>
                <select
                    className="filter-select"
                    value={filterTipo}
                    onChange={e => setFilterTipo(e.target.value)}
                >
                    <option value="todos">Todos los tipos</option>
                    {tipos.map(t => (
                        <option key={t._id} value={t.nombre}>{t.nombre}</option>
                    ))}
                </select>
            </div>

            {loading ? (
                <div className="state-empty">
                    <div className="spinner" />
                    <p>Cargando películas...</p>
                </div>
            ) : filtered.length === 0 ? (
                <div className="state-empty">
                    <i className="bi bi-camera-reels state-empty__icon" />
                    <p>{search ? "Sin resultados." : "No hay películas registradas."}</p>
                </div>
            ) : (
                <>
                    <div className="media-grid">
                        {filtered.map(item => (
                            <div key={item._id} className="media-card">

                                {/* Poster */}
                                {item.imagen ? (
                                    <img
                                        src={item.imagen}
                                        alt={item.titulo}
                                        className="media-card__poster"
                                        onError={e => { e.target.style.display = "none"; }}
                                    />
                                ) : (
                                    <div className="media-card__poster-placeholder">
                                        <i className="bi bi-camera-reels" />
                                        <span>Sin imagen</span>
                                    </div>
                                )}

                                {/* Overlay completo que aparece en hover */}
                                <div className="media-card__overlay">

                                    {/* Badges arriba */}
                                    <div className="media-card__overlay-top">
                                        {item.tipo?.nombre && (
                                            <span className="media-card__type-badge">{item.tipo.nombre}</span>
                                        )}
                                        {item.añoEstreno && (
                                            <span className="media-card__year-badge">{item.añoEstreno}</span>
                                        )}
                                    </div>

                                    {/* Info + acciones abajo */}
                                    <div className="media-card__overlay-bottom">
                                        <p className="media-card__overlay-title">{item.titulo}</p>

                                        {/* Sinopsis recortada */}
                                        {item.sipnosis && (
                                            <p className="media-card__overlay-synopsis">
                                                {item.sipnosis.length > 80
                                                    ? item.sipnosis.slice(0, 80) + "…"
                                                    : item.sipnosis}
                                            </p>
                                        )}

                                        {/* Tags */}
                                        <div className="media-card__overlay-tags">
                                            {item.genero?.nombre && (
                                                <span className="media-card__tag">{item.genero.nombre}</span>
                                            )}
                                            {item.director?.nombre && (
                                                <span className="media-card__tag">
                                                    {item.director.nombre} {item.director.apellido}
                                                </span>
                                            )}
                                        </div>

                                        {/* Acciones */}
                                        <div className="media-card__overlay-actions">
                                            <button
                                                className="media-card__play-btn"
                                                onClick={() => window.open(item.url, "_blank", "noopener,noreferrer")}
                                            >
                                                <i className="bi bi-play-fill" />
                                            </button>
                                            <button className="media-card__edit-btn" onClick={() => openEdit(item)}>
                                                <i className="bi bi-pencil" />
                                            </button>
                                        </div>
                                    </div>

                                </div>

                                {/* Título siempre visible debajo */}
                                <div className="media-card__info">
                                    <p className="media-card__title">{item.titulo}</p>
                                    <p className="media-card__serial">{item.serial}</p>
                                </div>

                            </div>
                        ))}
                    </div>
                </>
            )}

            {modalOpen && (
                <div className="overlay" onClick={closeModal}>
                    <div className="modal" onClick={e => e.stopPropagation()}>

                        <div className="modal__header">
                            <h2 className="modal__title">
                                {editId ? "Editar Película" : "Nueva Película"}
                            </h2>
                            <button className="modal__close" onClick={closeModal}>
                                <i className="bi bi-x-lg" />
                            </button>
                        </div>

                        <div className="modal__body">

                            <div className="field">
                                <label className="field__label">Serial <span className="required">*</span></label>
                                <input type="text" name="serial" value={form.serial} onChange={handleChange}
                                    className={`field__input ${errors.serial ? "field__input--error" : ""}`}
                                    placeholder="Ej. MOV-001" autoComplete="off" />
                                {errors.serial && <p className="field__error">{errors.serial}</p>}
                            </div>

                            <div className="field">
                                <label className="field__label">Año de estreno <span className="required">*</span></label>
                                <input type="number" name="añoEstreno" value={form.añoEstreno} onChange={handleChange}
                                    className={`field__input ${errors.añoEstreno ? "field__input--error" : ""}`}
                                    placeholder="Ej. 2024" min="1900" max="2099" />
                                {errors.añoEstreno && <p className="field__error">{errors.añoEstreno}</p>}
                            </div>

                            <div className="field field--full">
                                <label className="field__label">Título <span className="required">*</span></label>
                                <input type="text" name="titulo" value={form.titulo} onChange={handleChange}
                                    className={`field__input ${errors.titulo ? "field__input--error" : ""}`}
                                    placeholder="Título de la película o serie" autoComplete="off" />
                                {errors.titulo && <p className="field__error">{errors.titulo}</p>}
                            </div>

                            <div className="field field--full">
                                <label className="field__label">Sinopsis <span className="required">*</span></label>
                                <textarea name="sipnosis" value={form.sipnosis} onChange={handleChange} rows={3}
                                    className={`field__input field__textarea ${errors.sipnosis ? "field__input--error" : ""}`}
                                    placeholder="Breve descripción de la trama…" />
                                {errors.sipnosis && <p className="field__error">{errors.sipnosis}</p>}
                            </div>

                            <div className="field field--full">
                                <label className="field__label">URL <span className="required">*</span></label>
                                <input type="text" name="url" value={form.url} onChange={handleChange}
                                    className={`field__input ${errors.url ? "field__input--error" : ""}`}
                                    placeholder="https://..." autoComplete="off" />
                                {errors.url && <p className="field__error">{errors.url}</p>}
                            </div>

                            <div className="field field--full">
                                <label className="field__label">URL de imagen (poster) <span className="required">*</span></label>
                                <input type="text" name="imagen" value={form.imagen} onChange={handleChange}
                                    className={`field__input ${errors.imagen ? "field__input--error" : ""}`}
                                    placeholder="https://imagen.jpg" autoComplete="off" />
                                {errors.imagen && <p className="field__error">{errors.imagen}</p>}
                            </div>

                            <div className="field">
                                <label className="field__label">Género <span className="required">*</span></label>
                                <select name="genero" value={form.genero} onChange={handleChange}
                                    className={`field__input field__select ${errors.genero ? "field__input--error" : ""}`}>
                                    <option value="">Seleccionar…</option>
                                    {generos.map(g => <option key={g._id} value={g._id}>{g.nombre}</option>)}
                                </select>
                                {errors.genero && <p className="field__error">{errors.genero}</p>}
                            </div>

                            <div className="field">
                                <label className="field__label">Tipo <span className="required">*</span></label>
                                <select name="tipo" value={form.tipo} onChange={handleChange}
                                    className={`field__input field__select ${errors.tipo ? "field__input--error" : ""}`}>
                                    <option value="">Seleccionar…</option>
                                    {tipos.map(t => <option key={t._id} value={t._id}>{t.nombre}</option>)}
                                </select>
                                {errors.tipo && <p className="field__error">{errors.tipo}</p>}
                            </div>

                            <div className="field">
                                <label className="field__label">Director <span className="required">*</span></label>
                                <select name="director" value={form.director} onChange={handleChange}
                                    className={`field__input field__select ${errors.director ? "field__input--error" : ""}`}>
                                    <option value="">Seleccionar…</option>
                                    {directores.map(d => (
                                        <option key={d._id} value={d._id}>{d.nombre} {d.apellido}</option>
                                    ))}
                                </select>
                                {errors.director && <p className="field__error">{errors.director}</p>}
                            </div>

                            <div className="field">
                                <label className="field__label">Productora <span className="required">*</span></label>
                                <select name="productora" value={form.productora} onChange={handleChange}
                                    className={`field__input field__select ${errors.productora ? "field__input--error" : ""}`}>
                                    <option value="">Seleccionar…</option>
                                    {productoras.map(p => <option key={p._id} value={p._id}>{p.nombre}</option>)}
                                </select>
                                {errors.productora && <p className="field__error">{errors.productora}</p>}
                            </div>

                        </div>

                        <div className="modal__footer">
                            <button className="btn btn--ghost" onClick={closeModal} disabled={saving}>
                                Cancelar
                            </button>
                            <button className="btn btn--primary" onClick={handleSubmit} disabled={saving}>
                                {saving
                                    ? <><i className="bi bi-arrow-repeat spin-icon" /> Guardando…</>
                                    : editId ? "Actualizar" : "Crear Película"
                                }
                            </button>
                        </div>

                    </div>
                </div>
            )}

        </div>
    );
}