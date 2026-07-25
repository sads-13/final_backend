import mongoose, { Document, Schema } from 'mongoose';

export interface IBusConfig extends Document {
  notificationTime: string; // "HH:MM" 24-hour format, e.g. "16:40"
  notificationMessage: string;
  updatedAt: Date;
}

const BusConfigSchema = new Schema<IBusConfig>(
  {
    notificationTime: { type: String, default: '16:40' },
    notificationMessage: {
      type: String,
      default: 'Your bus is ready. Please proceed to the Theme Park Parking Zone. Boarding begins in 5 minutes.',
    },
  },
  { timestamps: true }
);

export default mongoose.model<IBusConfig>('BusConfig', BusConfigSchema);
