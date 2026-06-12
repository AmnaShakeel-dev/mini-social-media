const Comment = require('../models/Comment');
const Post = require('../models/Post');

// Post ke sare comments
const getComments = async (req, res) => {
    try {
        const comments = await Comment.find({ post: req.params.postId })
            .sort({ createdAt: -1 })
            .populate('author', 'username avatar');

        res.json({ success: true, data: comments });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Comment banana
const createComment = async (req, res) => {
    try {
        const { content } = req.body;

        if (!content || content.trim() === '') {
            return res.status(400).json({ success: false, message: 'Comment required' });
        }

        const post = await Post.findById(req.params.postId);
        if (!post) {
            return res.status(404).json({ success: false, message: 'Post not found' });
        }

        const comment = await Comment.create({
            post: req.params.postId,
            author: req.user._id,
            content: content.trim()
        });

        // Post ka comment count update karo
        post.commentsCount += 1;
        await post.save();

        const populated = await comment.populate('author', 'username avatar');

        res.status(201).json({ success: true, data: populated });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Comment edit karna
const updateComment = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);

        if (!comment) {
            return res.status(404).json({ success: false, message: 'Comment not found' });
        }

        // Sirf apna comment edit ho
        if (comment.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Not allowed' });
        }

        comment.content = req.body.content || comment.content;
        await comment.save();

        res.json({ success: true, data: comment });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Comment delete karna
const deleteComment = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);

        if (!comment) {
            return res.status(404).json({ success: false, message: 'Comment not found' });
        }

        // Sirf apna comment delete ho
        if (comment.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Not allowed' });
        }

        // Post ka comment count kam karo
        await Post.findByIdAndUpdate(comment.post, {
            $inc: { commentsCount: -1 }
        });

        await comment.deleteOne();

        res.json({ success: true, message: 'Comment deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { getComments, createComment, updateComment, deleteComment };