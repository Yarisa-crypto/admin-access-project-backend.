const sequelize = require('./db');
require('../models/associations');

const prepararBaseDeDatos = async () => {
    await sequelize.authenticate();

    const [[{ existe }]] = await sequelize.query(
        "SELECT to_regclass('public.roles') IS NOT NULL AS existe;"
    );

    if (!existe) {
        await sequelize.query(`
            CREATE TABLE roles (
                id INTEGER PRIMARY KEY,
                nombre VARCHAR(50) NOT NULL UNIQUE
            );
        `);
        await sequelize.query(`
            INSERT INTO roles (id, nombre) VALUES (1, 'Administrador'), (2, 'Usuario');
        `);
        console.log('Tabla roles creada (1 = Administrador, 2 = Usuario)');
    }

    await sequelize.sync({ force: false });
};

module.exports = { prepararBaseDeDatos };
