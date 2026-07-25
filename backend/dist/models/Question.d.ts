import mongoose, { Document } from 'mongoose';
export interface IQuestion extends Document {
    content: string;
    category: 'academic' | 'exam' | 'programming' | 'labs' | 'procedures' | 'other';
    status: 'pending' | 'answered' | 'rejected';
    answer?: string;
    answeredBy?: string;
    answeredAt?: Date;
    isBlocked: boolean;
    blockReason?: string;
    authorBatchNumber?: string;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<IQuestion, {}, {}, {}, mongoose.Document<unknown, {}, IQuestion, {}, {}> & IQuestion & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=Question.d.ts.map