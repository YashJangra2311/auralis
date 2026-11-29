const r = require('express').Router(), c = require('../controllers/auth'), { protect } = require('../middleware/auth');
r.post('/register', c.register); r.post('/login', c.login); r.post('/refresh', c.refresh);
r.patch('/me', protect, c.updateMe); r.post('/password', protect, c.changePassword); r.get('/stats', protect, c.stats);
r.post('/logout', protect, c.logout); r.get('/me', protect, c.me);
module.exports = r;
