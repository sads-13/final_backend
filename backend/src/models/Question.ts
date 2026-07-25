import mongoose, { Document, Schema } from 'mongoose';

export interface IQuestion extends Document {
  content: string;
  category: 'academic' | 'exam' | 'programming' | 'labs' | 'procedures' | 'other';
  status: 'pending' | 'answered' | 'rejected';
  answer?: string;
  answeredBy?: string; // 'faculty' | 'senior' | 'admin'
  answeredAt?: Date;
  isBlocked: boolean;
  blockReason?: string;
  authorBatchNumber?: string;
  createdAt: Date;
  updatedAt: Date;
}

const QuestionSchema = new Schema<IQuestion>(
  {
    content: { type: String, required: true, maxlength: 1000 },
    category: {
      type: String,
      enum: ['academic', 'exam', 'programming', 'labs', 'procedures', 'other'],
      default: 'other',
    },
    status: { type: String, enum: ['pending', 'answered', 'rejected'], default: 'pending' },
    answer: { type: String, default: '' },
    answeredBy: { type: String, default: '' },
    answeredAt: { type: Date },
    isBlocked: { type: Boolean, default: false },
    blockReason: { type: String, default: '' },
    authorBatchNumber: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model<IQuestion>('Question', QuestionSchema);
