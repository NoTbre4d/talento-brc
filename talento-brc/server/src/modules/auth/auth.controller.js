const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../../config/prisma');
const AppError = require('../../utils/AppError');

const tokenForUser = (user) =>
  jwt.sign(
    {
      id: user.id,
      rol: user.rol,
      nombre: user.nombre,
      email: user.email,
    },
    process.env.JWT_SECRET,
    { expiresIn: '1d' },
  );

const authController = {
  register: async (req, res) => {
    const { nombre, email, password, rol = 'worker' } = req.body;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new AppError('El correo ya está registrado', 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        nombre,
        email,
        password: passwordHash,
        rol,
      },
    });

    return res.status(201).json({
      message: 'Usuario registrado correctamente',
      token: tokenForUser(user),
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
      },
    });
  },

  login: async (req, res) => {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new AppError('Credenciales inválidas', 401);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new AppError('Credenciales inválidas', 401);
    }

    return res.json({
      message: 'Inicio de sesión exitoso',
      token: tokenForUser(user),
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
      },
    });
  },
};

module.exports = authController;
