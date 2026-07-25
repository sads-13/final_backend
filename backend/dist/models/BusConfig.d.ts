import mongoose, { Document } from 'mongoose';
export interface IBusConfig extends Document {
    notificationTime: string;
    notificationMessage: string;
    updatedAt: Date;
}
declare const _default: mongoose.Model<IBusConfig, {}, {}, {}, mongoose.Document<unknown, {}, IBusConfig, {}, {}> & IBusConfig & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=BusConfig.d.ts.map