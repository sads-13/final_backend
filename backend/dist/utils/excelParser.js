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
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseStudentExcel = parseStudentExcel;
exports.parseBusExcel = parseBusExcel;
const XLSX = __importStar(require("xlsx"));
// Strip all non-alphanumeric, lowercase — for flexible header matching
function normalizeKey(key) {
    return String(key).toLowerCase().replace(/[^a-z0-9]/g, '');
}
// Convert Excel serial date number to DD/MM/YYYY string
function excelDateToString(value) {
    if (!value)
        return '';
    // Already a string like "15/08/2005" or "2005-08-15"
    if (typeof value === 'string') {
        const trimmed = value.trim();
        // Already formatted
        if (/\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4}/.test(trimmed))
            return trimmed;
        if (/\d{4}[\/\-\.]\d{1,2}[\/\-\.]\d{1,2}/.test(trimmed))
            return trimmed;
        return trimmed;
    }
    // Excel stores dates as serial numbers (days since 1900-01-01)
    if (typeof value === 'number') {
        const date = XLSX.SSF.parse_date_code(value);
        if (date) {
            const dd = String(date.d).padStart(2, '0');
            const mm = String(date.m).padStart(2, '0');
            const yyyy = String(date.y);
            return `${dd}/${mm}/${yyyy}`;
        }
    }
    return String(value).trim();
}
// Build a normalized key→value map from a row
function buildNormalizedRow(row) {
    const result = {};
    for (const key of Object.keys(row)) {
        result[normalizeKey(key)] = row[key];
    }
    return result;
}
// Find a value in normalized row by trying multiple aliases
function findValue(normalizedRow, aliases) {
    for (const alias of aliases) {
        const val = normalizedRow[alias];
        if (val !== undefined && val !== null && val !== '') {
            return String(val).trim();
        }
    }
    return '';
}
function parseStudentExcel(buffer) {
    const workbook = XLSX.read(buffer, { type: 'buffer', cellDates: false, raw: false });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    // Read raw with cell values preserved
    const rows = XLSX.utils.sheet_to_json(sheet, {
        defval: '',
        raw: true, // Keep raw values so we can handle date serials
    });
    // Also read formatted version for strings
    const rowsFormatted = XLSX.utils.sheet_to_json(sheet, {
        defval: '',
        raw: false,
    });
    console.log(`📋 Excel: Found ${rows.length} rows. Headers: ${Object.keys(rows[0] || {}).join(', ')}`);
    const results = [];
    for (let i = 0; i < rows.length; i++) {
        const rawRow = buildNormalizedRow(rows[i]);
        const fmtRow = buildNormalizedRow(rowsFormatted[i] || rows[i]);
        const batchNumber = findValue(rawRow, [
            'batchnumber', 'batch', 'batchno', 'rollno', 'roll', 'regno', 'registrationnumber',
            'rollnumber', 'admissionnumber', 'admno', 'id', 'studentid',
        ]).toUpperCase();
        const name = findValue(rawRow, [
            'name', 'studentname', 'fullname', 'sname', 'studname',
        ]);
        // DOB: try raw (may be serial) and formatted
        const rawDob = rawRow['dob'] ?? rawRow['dateofbirth'] ?? rawRow['birthdate'] ??
            rawRow['date'] ?? '';
        const fmtDob = findValue(fmtRow, ['dob', 'dateofbirth', 'birthdate', 'date']);
        const dob = excelDateToString(rawDob) || fmtDob;
        const gender = findValue(rawRow, ['gender', 'sex', 'gen']).trim() || 'Male';
        // Category — map Quota / Boarding Point / Hostel to our categories
        const quotaRaw = findValue(rawRow, [
            'category', 'studentcategory', 'type', 'studenttype', 'admcategory',
            'quota', 'admquota',
        ]).trim();
        const boardingRaw = findValue(rawRow, [
            'boardingpointhostel', 'boardingpoint', 'hostel', 'boarding', 'busorhostel',
        ]).trim();
        // Determine category from quota + boarding fields
        let category = 'Day Scholar';
        if (/hostel/i.test(boardingRaw) || /hostel/i.test(quotaRaw)) {
            category = 'Hosteller';
        }
        else if (boardingRaw && boardingRaw.toLowerCase() !== 'hostel') {
            // Has a boarding point = bus student
            category = 'Day Scholar (College Bus)';
        }
        else if (/bus/i.test(quotaRaw) || /transport/i.test(quotaRaw)) {
            category = 'Day Scholar (College Bus)';
        }
        // Bus number from boarding point or bus number columns
        const busNumber = (!['', 'hostel'].includes(boardingRaw.toLowerCase())
            ? boardingRaw
            : findValue(rawRow, ['busnumber', 'bus', 'busno', 'route', 'routeno'])).trim();
        if (!batchNumber || !name) {
            console.log(`⚠️ Row ${i + 2} skipped: missing batchNumber or name`);
            continue;
        }
        results.push({ batchNumber, name, dob, gender, category, busNumber });
    }
    console.log(`✅ Parsed ${results.length} valid students`);
    return results;
}
function parseBusExcel(buffer) {
    const workbook = XLSX.read(buffer, { type: 'buffer', raw: false });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
    console.log(`🚌 Bus Excel: Found ${rows.length} rows`);
    return rows
        .map((row) => {
        const norm = buildNormalizedRow(row);
        return {
            batchNumber: findValue(norm, ['batchnumber', 'batch', 'batchno', 'rollno', 'roll', 'id']).toUpperCase().trim(),
            busNumber: findValue(norm, ['busnumber', 'bus', 'busno', 'route', 'routeno']).trim(),
        };
    })
        .filter((b) => b.batchNumber && b.busNumber);
}
//# sourceMappingURL=excelParser.js.map