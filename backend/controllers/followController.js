const User = require('../models/User');
const Follow = require('../models/Follow');

exports.followUser = async (req, res) => {
  try {
    if (req.user._id.toString() === req.params.id) return res.status(400).json({ message: 'You cannot follow yourself' });

    const targetUser = await User.findById(req.params.id);
    if (!targetUser) return res.status(404).json({ message: 'User not found' });

    const existingFollow = await Follow.findOne({ follower: req.user._id, following: req.params.id });
    if (existingFollow) return res.status(400).json({ message: 'Already following' });

    await Follow.create({ follower: req.user._id, following: req.params.id });
    await User.findByIdAndUpdate(req.user._id, { $addToSet: { following: req.params.id } });
    await User.findByIdAndUpdate(req.params.id, { $addToSet: { followers: req.user._id } });

    res.json({ message: 'Followed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.unfollowUser = async (req, res) => {
  try {
    await Follow.deleteOne({ follower: req.user._id, following: req.params.id });
    await User.findByIdAndUpdate(req.user._id, { $pull: { following: req.params.id } });
    await User.findByIdAndUpdate(req.params.id, { $pull: { followers: req.user._id } });
    res.json({ message: 'Unfollowed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
