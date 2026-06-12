const User = require('../models/User');
const Follow = require('../models/Follow');
const Post = require('../models/Post');

// Profile dekhna
const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .select('-password');

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const posts = await Post.find({ author: user._id })
            .sort({ createdAt: -1 })
            .populate('author', 'username avatar');

        // Kya main is user ko follow karta hoon?
        let isFollowing = false;
        if (req.user) {
            const follow = await Follow.findOne({
                follower: req.user._id,
                following: user._id
            });
            isFollowing = !!follow;
        }

        res.json({
            success: true,
            data: { user, posts, isFollowing }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Profile update karna
const updateProfile = async (req, res) => {
    try {
        const { bio, username } = req.body;

        // Sirf apna profile update ho
        if (req.params.id !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Not allowed' });
        }

        const updated = await User.findByIdAndUpdate(
            req.user._id,
            { bio, username },
            { new: true, runValidators: true }
        ).select('-password');

        res.json({ success: true, data: updated });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Follow karna
const followUser = async (req, res) => {
    try {
        const targetId = req.params.id;

        if (targetId === req.user._id.toString()) {
            return res.status(400).json({ success: false, message: 'Cannot follow yourself' });
        }

        const alreadyFollowing = await Follow.findOne({
            follower: req.user._id,
            following: targetId
        });

        if (alreadyFollowing) {
            // Unfollow
            await Follow.deleteOne({ follower: req.user._id, following: targetId });
            await User.findByIdAndUpdate(targetId, { $inc: { followersCount: -1 } });
            await User.findByIdAndUpdate(req.user._id, { $inc: { followingCount: -1 } });
            return res.json({ success: true, message: 'Unfollowed', isFollowing: false });
        }

        // Follow
        await Follow.create({ follower: req.user._id, following: targetId });
        await User.findByIdAndUpdate(targetId, { $inc: { followersCount: 1 } });
        await User.findByIdAndUpdate(req.user._id, { $inc: { followingCount: 1 } });

        res.json({ success: true, message: 'Followed!', isFollowing: true });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Users search karna
const searchUsers = async (req, res) => {
    try {
        const keyword = req.query.q;
        if (!keyword) {
            return res.status(400).json({ success: false, message: 'Search query required' });
        }

        const users = await User.find({
            username: { $regex: keyword, $options: 'i' }
        }).select('username avatar bio followersCount').limit(10);

        res.json({ success: true, data: users });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { getProfile, updateProfile, followUser, searchUsers };