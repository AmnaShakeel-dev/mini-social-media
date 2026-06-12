const Post = require('../models/Post');

// Sari posts (feed)
const getAllPosts = async (req, res) => {
    try {
        const posts = await Post.find()
            .sort({ createdAt: -1 })
            .populate('author', 'username avatar')
            .limit(20);

        res.json({ success: true, data: posts });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Single post
const getPost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id)
            .populate('author', 'username avatar');

        if (!post) {
            return res.status(404).json({ success: false, message: 'Post not found' });
        }

        res.json({ success: true, data: post });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Post banana
const createPost = async (req, res) => {
    try {
        const { content } = req.body;

        if (!content || content.trim() === '') {
            return res.status(400).json({ success: false, message: 'Content required' });
        }

        const post = await Post.create({
            author: req.user._id,
            content: content.trim(),
            image: req.file ? `/uploads/posts/${req.file.filename}` : null
        });

        const populated = await post.populate('author', 'username avatar');

        res.status(201).json({ success: true, data: populated });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Post edit karna
const updatePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ success: false, message: 'Post not found' });
        }

        // Sirf apni post edit ho
        if (post.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Not allowed' });
        }

        post.content = req.body.content || post.content;
        await post.save();

        res.json({ success: true, data: post });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Post delete karna
const deletePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ success: false, message: 'Post not found' });
        }

        // Sirf apni post delete ho
        if (post.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Not allowed' });
        }

        await post.deleteOne();

        res.json({ success: true, message: 'Post deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Like / Unlike
const likePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ success: false, message: 'Post not found' });
        }

        const alreadyLiked = post.likes.includes(req.user._id);

        if (alreadyLiked) {
            // Unlike
            post.likes = post.likes.filter(
                id => id.toString() !== req.user._id.toString()
            );
            post.likesCount = post.likes.length;
            await post.save();
            return res.json({ success: true, message: 'Unliked', liked: false, likesCount: post.likesCount });
        }

        // Like
        post.likes.push(req.user._id);
        post.likesCount = post.likes.length;
        await post.save();

        res.json({ success: true, message: 'Liked!', liked: true, likesCount: post.likesCount });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { getAllPosts, getPost, createPost, updatePost, deletePost, likePost };