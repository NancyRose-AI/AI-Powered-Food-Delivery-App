const express = require('express');
const router = express.Router();
const { getTrendingNearYou } = require('../../services/user/trendingService');
const authMiddleware = require('../../middleware/auth');

router.get('/', authMiddleware, async (req, res) => {
    try {
        const trending = await getTrendingNearYou(req.user.id);
        
        // Handle specific business logic messages
        if (trending.message) {
            return res.json({ success: true, data: { restaurants: [], foods: [], message: trending.message } });
        }
        
        res.json({ success: true, data: trending });
    } catch (error) {
        console.error(`[Trending] API Error for User ${req.user.id}:`, error);
        
        if (error.message === 'Please set your location first.') {
            return res.status(400).json({ success: false, message: error.message });
        }
        
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

module.exports = router;
