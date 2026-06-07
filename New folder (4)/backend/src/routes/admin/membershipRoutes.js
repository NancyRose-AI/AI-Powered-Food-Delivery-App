const express = require('express');
const membershipController = require('../../controllers/admin/membershipController');
const auth = require('../../middleware/auth');
const permit = require('../../middleware/roles');

const router = express.Router();

router.use(auth);
router.use(permit('admin'));

router.get('/users', membershipController.getSubscribedUsers);
router.get('/revenue', membershipController.getRevenueSummary);

module.exports = router;
