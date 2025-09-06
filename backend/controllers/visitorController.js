const pool = require('../db');

// Get all visitors
const getAllVisitors = async (req, res) => {
    try {
        const [rows] = await pool.execute('CALL sp_get_all_visitors()');
        res.json({ visitors: rows[0] });
    } catch (error) {
        console.error('Error fetching visitors:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Create new visitor entry
const createVisitor = async (req, res) => {
    try {
        const { mobile, name, fromLocation, officerToMeet, purpose, visitorCount } = req.body;
        if (!mobile || !name || !fromLocation || !officerToMeet || !purpose) {
            return res.status(400).json({ message: 'All fields are required.' });
        }
        const inTime = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
        const date = new Date().toISOString().split('T')[0];
        const createdAt = new Date();
        const addedBy = req.user?.username || 'unknown';
        const [rows] = await pool.execute(
            'CALL sp_add_visitor(?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [mobile, name, fromLocation, officerToMeet, purpose, parseInt(visitorCount) || 1, inTime, date, createdAt, addedBy]
        );
        res.status(201).json({ message: 'Visitor entry created successfully', visitor: rows[0][0] });
    } catch (error) {
        console.error('Error creating visitor:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get visitor by ID
const getVisitorById = async (req, res) => {
    try {
        const visitorId = parseInt(req.params.id);
        const [rows] = await pool.execute('CALL sp_get_visitor_by_id(?)', [visitorId]);
        const visitor = rows[0][0];
        if (!visitor) {
            return res.status(404).json({ message: 'Visitor not found' });
        }
        res.json({ visitor });
    } catch (error) {
        console.error('Error fetching visitor:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Update visitor (logout)
const logoutVisitor = async (req, res) => {
    try {
        const visitorId = parseInt(req.params.id);
        // Get visitor to check existence and outTime
        const [rows] = await pool.execute('CALL sp_get_visitor_by_id(?)', [visitorId]);
        const visitor = rows[0][0];
        if (!visitor) {
            return res.status(404).json({ message: 'Visitor not found' });
        }
        if (visitor.outTime) {
            return res.status(400).json({ message: 'Visitor already logged out' });
        }
        const outTime = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
        const loggedOutBy = req.user?.username || 'unknown';
        const [updatedRows] = await pool.execute('CALL sp_logout_visitor(?, ?, ?)', [visitorId, outTime, loggedOutBy]);
        res.json({ message: 'Visitor logged out successfully', visitor: updatedRows[0][0] });
    } catch (error) {
        console.error('Error logging out visitor:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Delete visitor (admin only)
const deleteVisitor = async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied. Admin only.' });
        }
        const visitorId = parseInt(req.params.id);
        // Get visitor to check existence
        const [rows] = await pool.execute('CALL sp_get_visitor_by_id(?)', [visitorId]);
        const visitor = rows[0][0];
        if (!visitor) {
            return res.status(404).json({ message: 'Visitor not found' });
        }
        await pool.execute('CALL sp_delete_visitor(?)', [visitorId]);
        res.json({ message: 'Visitor deleted successfully', visitor });
    } catch (error) {
        console.error('Error deleting visitor:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    getAllVisitors,
    createVisitor,
    getVisitorById,
    logoutVisitor,
    deleteVisitor
}; 