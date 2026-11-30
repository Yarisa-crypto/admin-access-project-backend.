// Crea los roles y el primer administrador (datos tomados del .env).
// Uso: npm run seed
const dotenv = require('dotenv');
dotenv.config();

const bcrypt = require('bcryptjs');
const sequelize = require('../config/db');
const { prepararBaseDeDatos } = require('../config/initDb');
const User = require('../models/user.model');
const ROLES = require('../utils/constants');

const main = async () => {
    const { ADMIN_NOMBRE, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
        throw new Error('Faltan ADMIN_EMAIL y ADMIN_PASSWORD en el .env');
    }

    await prepararBaseDeDatos();

    const existe = await User.findOne({ where: { email: ADMIN_EMAIL } });
    if (existe) {
        console.log(`El administrador ${ADMIN_EMAIL} ya existe`);
        return;
    }

    await User.create({
        nombre: ADMIN_NOMBRE || 'Administrador',
        email: ADMIN_EMAIL,
        password: await bcrypt.hash(ADMIN_PASSWORD, 10),
        rol_id: ROLES.ADMIN,
        administrador_id: null
    });
    console.log(`Administrador ${ADMIN_EMAIL} creado`);
};

main()
    .catch(err => {
        console.error('Error en el seed:', err.message);
        process.exitCode = 1;
    })
    .finally(() => sequelize.close());
