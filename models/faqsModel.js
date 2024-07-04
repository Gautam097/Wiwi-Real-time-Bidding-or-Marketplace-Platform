const mongoose = require('mongoose');

const faqSchema = mongoose.Schema({
  question:             { type: String, default: '' },
  answer:               { type: String, default: '' },
  status:               { type: String, enum: ['active', 'deleted'], default: 'active' }
},
{ 
  versionKey: false,
  timestamps : true 
}
);

module.exports = mongoose.model('faq', faqSchema);