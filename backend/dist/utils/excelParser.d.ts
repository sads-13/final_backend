export interface StudentRow {
    batchNumber: string;
    name: string;
    dob: string;
    gender: string;
    category: string;
    busNumber: string;
}
export interface BusRow {
    batchNumber: string;
    busNumber: string;
}
export declare function parseStudentExcel(buffer: Buffer): StudentRow[];
export declare function parseBusExcel(buffer: Buffer): BusRow[];
//# sourceMappingURL=excelParser.d.ts.map