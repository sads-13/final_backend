import mongoose from 'mongoose';
import * as fs from 'fs';
import * as path from 'path';
import dotenv from 'dotenv';
import Student from '../models/Student';
import { parseStudentExcel } from './excelParser';

// Load env vars
dotenv.config();

const EXCEL_PATH = `C:\\Users\\sadha\\OneDrive\\Pictures\\Desktop\\daa base for web\\saranathan_student_details.xlsx`;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sara_freshers';

async function seed() {
  try {
    console.log(`🔌 Connecting to MongoDB: ${MONGODB_URI}`);
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    if (!fs.existsSync(EXCEL_PATH)) {
      console.error(`❌ Excel file not found at path: ${EXCEL_PATH}`);
      process.exit(1);
    }

    console.log(`📂 Reading Excel file: ${EXCEL_PATH}`);
    const fileBuffer = fs.readFileSync(EXCEL_PATH);
    
    console.log('⚙️ Parsing Excel data...');
    const students = parseStudentExcel(fileBuffer);
    console.log(`✅ Parsed ${students.length} students from sheet.`);

    if (students.length === 0) {
      console.error('❌ No student records parsed. Aborting.');
      process.exit(1);
    }

    console.log('🗑️ Clearing existing student records...');
    await Student.deleteMany({});
    console.log('🗑️ Deleted old records.');

    console.log('🚀 Seeding students into database...');
    let successCount = 0;
    for (const student of students) {
      try {
        await Student.create({
          batchNumber: student.batchNumber,
          name: student.name,
          dob: student.dob,
          gender: student.gender || 'Male',
          category: student.category || 'Day Scholar',
          busNumber: student.busNumber || ''
        });
        successCount++;
      } catch (err) {
        console.error(`❌ Failed to insert student ${student.batchNumber}:`, err);
      }
    }

    console.log(`🎉 Seeding complete! Successfully seeded ${successCount}/${students.length} students.`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed with error:', error);
    process.exit(1);
  }
}

seed();
