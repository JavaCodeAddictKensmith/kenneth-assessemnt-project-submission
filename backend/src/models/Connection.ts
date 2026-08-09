import mongoose, { Schema } from 'mongoose';
import { IConnection } from '../types';

const connectionSchema = new Schema<IConnection>({
  requester: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  recipient: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: false,
  versionKey: false
});

connectionSchema.index({ requester: 1, recipient: 1 }, { unique: true });

connectionSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  next();
});

const Connection = mongoose.model<IConnection>('Connection', connectionSchema);
export default Connection;