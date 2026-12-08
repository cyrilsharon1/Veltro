import { Schema, model } from 'mongoose';
const schema = new Schema({
  actor: { type: Schema.Types.ObjectId, ref: 'User' },
  action: { type: String, required: true, index: true },
  entityType: { type: String, required: true },
  entityId: String,
  ip: String,
  metadata: Schema.Types.Mixed,
}, { timestamps: true });
export const AuditLog = model('AuditLog', schema);