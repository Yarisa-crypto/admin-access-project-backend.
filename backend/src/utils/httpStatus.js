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
