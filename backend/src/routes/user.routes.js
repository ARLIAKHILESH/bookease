// routes/user.routes.js
const router = require('express').Router();
const { authenticate } = require('../middleware/auth.middleware');
const { getMe, updateMe, changePassword, uploadAvatar } = require('../controllers/user.controller');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

router.use(authenticate);
router.get('/me', getMe);
router.put('/me', updateMe);
router.put('/me/password', changePassword);
router.post('/me/avatar', upload.single('avatar'), uploadAvatar);

module.exports = router;
