import mongoose, { Document, Schema } from 'mongoose';

export interface ITeacher extends Document {
  name: string;
  department: string;
  designation: string;
  contactEmail?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TeacherSchema = new Schema<ITeacher>(
  {
    name: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    designation: { type: String, required: true, trim: true },
    contactEmail: { type: String, trim: true },
  },
  { timestamps: true }
);

export default mongoose.model<ITeacher>('Teacher', TeacherSchema);
