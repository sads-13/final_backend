import mongoose, { Document, Schema } from 'mongoose';

export type StudentCategory = 'Day Scholar' | 'Day Scholar (College Bus)' | 'Hosteller';
export type StudentGender = 'Male' | 'Female';

export interface IStudent extends Document {
  batchNumber: string;
  name: string;
  dob: string; // stored as DD/MM/YYYY or YYYY-MM-DD
  gender: StudentGender;
  category: StudentCategory;
  busNumber?: string;
  createdAt: Date;
  updatedAt: Date;
}

const StudentSchema = new Schema<IStudent>(
  {
    batchNumber: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    dob: { type: String, required: true, trim: true },
    gender: { type: String, required: true, enum: ['Male', 'Female'] },
    category: {
      type: String,
      required: true,
      enum: ['Day Scholar', 'Day Scholar (College Bus)', 'Hosteller'],
    },
    busNumber: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

StudentSchema.index({ batchNumber: 1 });

export default mongoose.model<IStudent>('Student', StudentSchema);
