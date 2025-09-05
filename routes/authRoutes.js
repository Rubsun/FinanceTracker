const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getMe,
  registerSchema,
  loginSchema,
} = require('../controllers/authController');
const authenticate = require('../middleware/auth');
const validate = require('../middleware/validator');

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.get('/me', authenticate, getMe);

module.exports = router;

