// Elige el código HTTP según el mensaje de error que lanzan los servicios,
// para no responder 500 cuando el problema es de la petición.
const statusDeError = (error) => {
    const mensaje = (error.message || '').toLowerCase();

    if (mensaje.includes('no encontrado')) return 404;
    if (mensaje.includes('acceso denegado') || mensaje.includes('solo el administrador')) return 403;
    if (
        mensaje.includes('obligatori') ||
        mensaje.includes('ya existe') ||
        mensaje.includes('ya esta en uso') ||
        mensaje.includes('no existe') ||
        mensaje.includes('no participa')
    ) return 400;

    return 500;
};

module.exports = { statusDeError };
