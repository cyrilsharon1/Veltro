import { Schema, model } from 'mongoose';

const schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: String,
  message: String,
  read: { type: Boolean, default: false },
}, { timestamps: true });

export const Notification = model('Notification', schema);
