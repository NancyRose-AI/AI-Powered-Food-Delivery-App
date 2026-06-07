const bcrypt = require('bcrypt');

const saltRounds = 12;

const hashPassword = async (password) => bcrypt.hash(password, saltRounds);
const comparePassword = async (password, hash) => bcrypt.compare(password, hash);

module.exports = { hashPassword, comparePassword };
