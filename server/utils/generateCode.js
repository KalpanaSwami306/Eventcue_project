const shortid = require('shortid');

function generateCode() {
  return shortid.generate().slice(0, 6).toUpperCase();
}

module.exports = { generateCode };