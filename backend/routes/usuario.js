const { Router } = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

const router = Router();

//Registro 
router.post('/registro', async (req, res) => {
    try {
        const { nombre, email, password, rol } = req.body;

        // Validar si el correo ya existe
        const existeEmail = await Usuario.findOne({ email });
        if (existeEmail) {
            return res.status(400).json({ msg: 'El correo ya está registrado' });
        }

        const usuario = new Usuario({ nombre, email, password, rol });

        // Encriptar contraseña
        const salt = bcrypt.genSaltSync(10);
        usuario.password = bcrypt.hashSync(password, salt);

        await usuario.save();
        res.status(201).json({ msg: 'Usuario creado con éxito', usuario });

    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: 'Error en el servidor al crear usuario' });
    }
});

//Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Verificar si el usuario existe
        const usuario = await Usuario.findOne({ email });
        if (!usuario || !usuario.estado) {
            return res.status(400).json({ msg: 'Correo o contraseña no son correctos - email' });
        }

        // Verificar la contraseña
        const validPassword = bcrypt.compareSync(password, usuario.password);
        if (!validPassword) {
            return res.status(400).json({ msg: 'Correo o contraseña no son correctos - password' });
        }

        // Generar el JWT
        const payload = { id: usuario._id, rol: usuario.rol };
        const token = jwt.sign(payload, process.env.JWT_SECRET, {
            expiresIn: '4h' // El token expira en 4 horas
        });

        res.json({
            usuario: {
                nombre: usuario.nombre,
                email: usuario.email,
                rol: usuario.rol
            },
            token
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: 'Error en el servidor al autenticar' });
    }
});

module.exports = router;