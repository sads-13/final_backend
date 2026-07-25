import mongoose, { Document, Schema } from 'mongoose';

export interface IRoom extends Document {
  roomNumber: string;
  block: string;
  isAvailable: boolean;
  purpose?: string;
  createdAt: Date;
  updatedAt: Date;
}

const RoomSchema = new Schema<IRoom>(
  {
    roomNumber: { type: String, required: true, trim: true },
    block: { type: String, required: true, trim: true },
    isAvailable: { type: Boolean, default: true },
    purpose: { type: String, trim: true },
  },
  { timestamps: true }
);

export default mongoose.model<IRoom>('Room', RoomSchema);
