import mongoose, { Document, Schema } from 'mongoose';

export interface IAnnouncement extends Document {
  title: string;
  content: string;
  priority: 'low' | 'medium' | 'high';
  targetAudience: ('all' | 'hostellers' | 'bus_students' | 'day_scholars')[];
  isActive: boolean;
  imageUrl?: string;
  link?: string;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AnnouncementSchema = new Schema<IAnnouncement>(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'low' },
    targetAudience: {
      type: [String],
      enum: ['all', 'hostellers', 'bus_students', 'day_scholars'],
      default: ['all'],
    },
    isActive: { type: Boolean, default: true },
    imageUrl: { type: String, trim: true },
    link: { type: String, trim: true },
    expiresAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model<IAnnouncement>('Announcement', AnnouncementSchema);
