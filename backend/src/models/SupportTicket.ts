import { Schema, model } from 'mongoose';
const schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  subject: { type: String, required: true },
  message: { type: String, required: true },
  category: { type: String, enum: ['account','transaction','loan','card','general'], default: 'general' },
  status: { type: String, enum: ['open','pending','resolved','closed'], default: 'open' },
  assignedTo: { type: Schema.Types.ObjectId, ref: 'User' },
  response: String,
}, { timestamps: true });
export const SupportTicket = model('SupportTicket', schema);