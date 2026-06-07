const emailService = require('../../services/emailService');

const createTicket = async (req, res, next) => {
  try {
    const { subject, description } = req.body;
    
    await emailService.sendSupportEmail(req.user, subject, description);

    res.status(200).json({ success: true, message: 'Issue reported successfully. Our support team will contact you soon.' });
  } catch (error) {
    console.error('Error sending support email:', error);
    res.status(500).json({ success: false, message: 'Failed to send support email.' });
  }
};

const listTickets = async (req, res, next) => {
    res.status(501).json({ success: false, message: 'Not implemented' });
};

const updateTicketStatus = async (req, res, next) => {
    res.status(501).json({ success: false, message: 'Not implemented' });
};

module.exports = { createTicket, listTickets, updateTicketStatus };
