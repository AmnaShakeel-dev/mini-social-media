const express = require('express');
const router = express.Router();
const {
    getAllPosts, getPost,
    createPost, updatePost,
    deletePost, likePost
} = require('../controllers/postController');
const { protect } = require('../middleware/auth');
const upload = require('../utils/multerConfig');

router.get('/', protect, getAllPosts);
router.get('/:id', protect, getPost);
router.post('/', protect, upload.single('image'), createPost);
router.put('/:id', protect, updatePost);
router.delete('/:id', protect, deletePost);
router.post('/:id/like', protect, likePost);

module.exports = router;