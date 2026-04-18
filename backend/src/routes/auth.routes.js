const router = require('express').Router();
const { register, login, refreshToken, logout, googleCallback } = require('../controllers/auth.controller');
const passport = require('passport');

router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refreshToken);
router.post('/logout', logout);

// Google OAuth
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
router.get('/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: `${process.env.FRONTEND_URL}/login?error=oauth` }),
  googleCallback
);

module.exports = router;
