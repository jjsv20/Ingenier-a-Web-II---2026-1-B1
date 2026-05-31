const {Schema, model} = require('mongoose');

const usuarioSchema = new Schema({
    nombre: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    rol: {
        type: String,
        required: true,
        enum: ['administrador', 'docente']
    },
    estado: {
        type: Boolean,
        default: true
    }
}, { timestamps: true });

module.exports = model('Usuario', usuarioSchema);