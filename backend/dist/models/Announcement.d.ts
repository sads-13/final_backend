import mongoose, { Document } from 'mongoose';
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
declare const _default: mongoose.Model<IAnnouncement, {}, {}, {}, mongoose.Document<unknown, {}, IAnnouncement, {}, {}> & IAnnouncement & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=Announcement.d.ts.map