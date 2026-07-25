"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const fs = __importStar(require("fs"));
const dotenv_1 = __importDefault(require("dotenv"));
const Student_1 = __importDefault(require("../models/Student"));
const excelParser_1 = require("./excelParser");
// Load env vars
dotenv_1.default.config();
const EXCEL_PATH = `C:\\Users\\sadha\\OneDrive\\Pictures\\Desktop\\daa base for web\\saranathan_student_details.xlsx`;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sara_freshers';
async function seed() {
    try {
        console.log(`🔌 Connecting to MongoDB: ${MONGODB_URI}`);
        await mongoose_1.default.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB');
        if (!fs.existsSync(EXCEL_PATH)) {
            console.error(`❌ Excel file not found at path: ${EXCEL_PATH}`);
            process.exit(1);
        }
        console.log(`📂 Reading Excel file: ${EXCEL_PATH}`);
        const fileBuffer = fs.readFileSync(EXCEL_PATH);
        console.log('⚙️ Parsing Excel data...');
        const students = (0, excelParser_1.parseStudentExcel)(fileBuffer);
        console.log(`✅ Parsed ${students.length} students from sheet.`);
        if (students.length === 0) {
            console.error('❌ No student records parsed. Aborting.');
            process.exit(1);
        }
        console.log('🗑️ Clearing existing student records...');
        await Student_1.default.deleteMany({});
        console.log('🗑️ Deleted old records.');
        console.log('🚀 Seeding students into database...');
        let successCount = 0;
        for (const student of students) {
            try {
                await Student_1.default.create({
                    batchNumber: student.batchNumber,
                    name: student.name,
                    dob: student.dob,
                    gender: student.gender || 'Male',
                    category: student.category || 'Day Scholar',
                    busNumber: student.busNumber || ''
                });
                successCount++;
            }
            catch (err) {
                console.error(`❌ Failed to insert student ${student.batchNumber}:`, err);
            }
        }
        console.log(`🎉 Seeding complete! Successfully seeded ${successCount}/${students.length} students.`);
        process.exit(0);
    }
    catch (error) {
        console.error('❌ Seeding failed with error:', error);
        process.exit(1);
    }
}
seed();
//# sourceMappingURL=seedExcel.js.map