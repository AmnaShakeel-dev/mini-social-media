const express = require('express');
const router = express.Router();
const {
    getProfile, updateProfile,
    followUser, searchUsers
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.get('/search', protect, searchUsers);
router.get('/:id', protect, getProfile);
router.put('/:id', protect, updateProfile);
router.post('/:id/follow', protect, followUser);

module.exports = router;