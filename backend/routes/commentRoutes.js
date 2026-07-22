const express = require('express');
const commentController = require('../controllers/commentController');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/', auth, commentController.createComment);
router.delete('/:id', auth, commentController.deleteComment);

module.exports = router;
