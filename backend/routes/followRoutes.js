const express = require('express');
const followController = require('../controllers/followController');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/:id', auth, followController.followUser);
router.post('/unfollow/:id', auth, followController.unfollowUser);

module.exports = router;
