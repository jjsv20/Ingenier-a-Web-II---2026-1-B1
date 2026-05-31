const jwt = require('jsonwebtoken');

//validar token válido
const validarJWT = (req, res, next) => {
    const token = req.header('Authorization'); 
    if (!token) {
        return res.status(401).json({ msg: 'Acceso denegado' });
    }

    try {
        // Si usas el formato "Bearer TOKEN", limpiamos el String:
        const tokenLimpio = token.startsWith('Bearer ') ? token.split(' ')[1] : token;
        
        const payload = jwt.verify(tokenLimpio, process.env.JWT_SECRET);
        req.usuarioLogueado = payload;

        next();
    } catch (error) {
        return res.status(401).json({ msg: 'Token no válido' });
    }
};

//restringir solo a administradores
const esAdmin = (req, res, next) => {
    if (!req.usuarioLogueado) {
        return res.status(500).json({ msg: 'Se quiere verificar el rol sin validar el token primero' });
    }

    const { rol } = req.usuarioLogueado;
    if (rol !== 'administrador') {
        return res.status(403).json({ msg: 'Acceso denegado: Se requieren permisos de administrador' });
    }

    next();
};

//Docentes solo ven (GET)
const esAdminODocenteVisualizador = (req, res, next) => {
    if (!req.usuarioLogueado) {
        return res.status(500).json({ msg: 'Se quiere verificar el rol sin validar el token primero' });
    }

    const { rol } = req.usuarioLogueado;
    const { method } = req;

    if (rol === 'docente' && method !== 'GET') {
        return res.status(403).json({ msg: 'Acceso denegado: El rol docente solo puede visualizar datos' });
    }

    next();
};

module.exports = {
    validarJWT,
    esAdmin,
    esAdminODocenteVisualizador
};