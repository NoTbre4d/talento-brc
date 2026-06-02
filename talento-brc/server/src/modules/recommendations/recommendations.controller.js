const { recommendForUser } = require('./recommendations.service');

const recommendationsController = {
  getByUserId: async (req, res) => {
    const userId = Number(req.params.userId);

    if (Number.isNaN(userId)) {
      return res.status(400).json({ message: 'userId inválido' });
    }

    if (req.user.id !== userId && req.user.rol !== 'admin') {
      return res.status(403).json({ message: 'No puedes ver las recomendaciones de otro usuario' });
    }

    const data = await recommendForUser(userId);

    return res.json(data);
  },
};

module.exports = recommendationsController;
