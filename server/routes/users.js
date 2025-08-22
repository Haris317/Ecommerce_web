const express = require('express');
const {
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  updateProfile,
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.route('/profile').put(protect, updateProfile);

router.use(protect);
router.use(authorize('admin'));

router.route('/').get(getUsers);

router.route('/:id').get(getUser).put(updateUser).delete(deleteUser);

module.exports = router;
