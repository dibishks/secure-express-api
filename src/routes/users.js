const { Router } = require('express');
const { auth, requireRole } = require('../middlewares/auth');
const { apiKey } = require('../middlewares/apiKey');
const { me } = require('../controllers/userController');

const router = Router();

router.get('/me', apiKey, auth, me);

router.get('/admin-only', apiKey, auth, requireRole('admin'), (req, res) => {
  res.json({ secret: 'This is admin only content.' });
});

module.exports = router;
