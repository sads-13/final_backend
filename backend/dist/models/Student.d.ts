import mongoose, { Document } from 'mongoose';
export type StudentCategory = 'Day Scholar' | 'Day Scholar (College Bus)' | 'Hosteller';
export type StudentGender = 'Male' | 'Female';
export interface IStudent extends Document {
    batchNumber: string;
    name: string;
    dob: string;
    gender: StudentGender;
    category: StudentCategory;
    busNumber?: string;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<IStudent, {}, {}, {}, mongoose.Document<unknown, {}, IStudent, {}, {}> & IStudent & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=Student.d.ts.map