const { Router } = require('express');
const { celebrate, Joi, Segments } = require('celebrate');
const { register, login, refresh } = require('../controllers/authController');
const { apiKey } = require('../middlewares/apiKey');

const router = Router();

router.post(
  '/register',
  apiKey,
  celebrate({
    [Segments.BODY]: Joi.object({
      email: Joi.string().email().required(),
      password: Joi.string().min(8).max(128).required()
    })
  }),
  register
);

router.post(
  '/login',
  apiKey,
  celebrate({
    [Segments.BODY]: Joi.object({
      email: Joi.string().email().required(),
      password: Joi.string().min(8).max(128).required()
    })
  }),
  login
);

router.post(
  '/refresh',
  apiKey,
  celebrate({
    [Segments.BODY]: Joi.object({
      token: Joi.string().required()
    })
  }),
  refresh
);

module.exports = router;
