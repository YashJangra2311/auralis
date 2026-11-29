const r = require('express').Router(), c = require('../controllers/discover'), { protect } = require('../middleware/auth');
r.get('/', protect, c.search);
module.exports = r;
