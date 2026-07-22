const Post = require('../models/Post');
const User = require('../models/User');
const Comment = require('../models/Comment');

exports.getPosts = async (req, res) => {
  try {
    const posts = await Post.find().populate('user', 'name username profileImage').populate({
      path: 'comments',
      populate: { path: 'user', select: 'name username profileImage' }
    }).sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.createPost = async (req, res) => {
  try {
    const { caption } = req.body;
    let imagePath = '';
    if (req.file) {
      imagePath = `/uploads/${req.file.filename}`;
    }
    const post = new Post({ user: req.user._id, caption, image: imagePath });
    await post.save();
    await User.findByIdAndUpdate(req.user._id, { $push: { posts: post._id } });
    const populatedPost = await Post.findById(post._id).populate('user', 'name username profileImage');
    res.status(201).json(populatedPost);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (post.user.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Not authorized' });
    post.caption = req.body.caption || post.caption;
    await post.save();
    res.json(post);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (post.user.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Not authorized' });
    await Comment.deleteMany({ post: post._id });
    await Post.findByIdAndDelete(req.params.id);
    await User.findByIdAndUpdate(req.user._id, { $pull: { posts: req.params.id } });
    res.json({ message: 'Post deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (post.likes.includes(req.user._id)) {
      post.likes = post.likes.filter((id) => id.toString() !== req.user._id.toString());
    } else {
      post.likes.push(req.user._id);
    }
    await post.save();
    res.json(post);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
