"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const COLLEGE_KEYWORDS = new Map([
    ['timetable', 'timetable'], ['schedule', 'timetable'], ['class time', 'timetable'], ['when is class', 'timetable'],
    ['faculty', 'faculty'], ['teacher', 'faculty'], ['professor', 'faculty'], ['staff', 'faculty'], ['hod', 'faculty'],
    ['direction', 'directions'], ['where is', 'directions'], ['location', 'directions'], ['how to reach', 'directions'],
    ['exam', 'exam'], ['test', 'exam'], ['assessment', 'exam'], ['marks', 'exam'], ['result', 'exam'], ['grade', 'exam'],
    ['hostel', 'hostel'], ['room', 'hostel'], ['mess', 'hostel'], ['warden', 'hostel'],
    ['bus', 'bus'], ['route', 'bus'], ['transport', 'bus'], ['parking', 'bus'],
    ['canteen', 'canteen'], ['food', 'canteen'], ['lunch', 'canteen'], ['cafeteria', 'canteen'], ['mess', 'canteen'],
    ['syllabus', 'academic'], ['subject', 'academic'], ['course', 'academic'], ['semester', 'academic'],
    ['attendance', 'academic'], ['assignment', 'academic'], ['lab', 'academic'], ['project', 'academic'],
    ['placement', 'academic'], ['internship', 'academic'], ['library', 'academic'], ['fee', 'academic'],
]);
const BLOCKED_PATTERNS = [
    /\b(instagram|snapchat|facebook|tiktok|twitter|whatsapp)\b/i,
    /\b(phone|mobile|number|contact)\b/i,
    /\b(sex|porn|nude|abuse|fuck|shit)\b/i,
    /\b(who do you love|date me|girlfriend|boyfriend)\b/i,
];
const SARS_RESPONSES = {
    timetable: [
        '📅 Your timetable is available in the student portal under Academic Records. Classes typically run from 8:30 AM to 4:30 PM. Please check with your class representative for the latest schedule updates.',
        '⏰ Timetables are posted on the notice board near your department block. For the digital version, check your department\'s shared drive or ask your faculty coordinator.',
    ],
    faculty: [
        '👨‍🏫 Faculty information is available at the department office. You can also find faculty contact details on the college website under Academics → Faculty Directory. Office hours are typically 8:30 AM - 9:30 AM and 4:00 PM - 5:00 PM.',
        '📋 Each department has a dedicated faculty list. Visit the HOD\'s office in your block for detailed faculty assignments and consultation hours.',
    ],
    directions: [
        '🗺️ I can guide you! The campus has several key locations:\n• BD Block (Academics) — North wing, near the entrance\n• RV Block (Labs) — East wing\n• Mechanical Block — West wing\n• Canteen — Center-south area\n• Hostel — South campus\n• Library — Main building, Ground floor\nWalk towards any glowing attraction and press INTERACT to explore!',
        '🧭 Use the campus map on your student ID card. Key landmarks: The glowing Crystal Portal (Roundana) is at the campus center. All blocks radiate from there.',
    ],
    exam: [
        '📝 Exam schedules are announced by the Controller of Examinations 3 weeks before exam dates. Check the college notice board and your department\'s announcement board. Hall tickets are issued 1 week prior.',
        '✏️ Internal assessment exams (CIA) are conducted within departments. External/university exams follow Anna University schedules. Stay updated via your class coordinator.',
    ],
    hostel: [
        '🏨 Hostel information:\n• Check-in time: 6:00 AM\n• Check-out for campus: 7:30 AM\n• Mess timings: Breakfast 7-8 AM, Lunch 12-1 PM, Dinner 7-8 PM\n• Study hours: 9 PM - 11 PM\n• Warden contact: Available at hostel reception',
        '🛏️ Hostel facilities include 24/7 security, Wi-Fi, laundry, medical care, and a study lounge. Contact the hostel warden for room-related queries.',
    ],
    bus: [
        '🚌 Bus information: Your assigned bus number is shown in your profile. Bus timings are 4:40 PM for departure. You\'ll receive a SARS notification 5 minutes before boarding. Head to the Theme Park Parking Zone for your bus.',
        '🅿️ College buses depart at 4:40 PM daily. Your bus number is linked to your Batch Number. Check the SARS notification or your student profile for your specific bus assignment.',
    ],
    canteen: [
        '🍕 The Campus Food Court is open:\n• Breakfast: 8:00 AM - 9:30 AM\n• Lunch: 12:00 PM - 2:00 PM\n• Snacks: 3:30 PM - 5:00 PM\nMenu includes South Indian meals, pizza, burgers, beverages, and more!',
        '☕ The canteen offers a variety of food options. Popular items: Meals (₹40), Pizza (₹80), Coffee (₹20), Fresh Juice (₹30). Walk to the Food Court attraction and INTERACT to see today\'s menu!',
    ],
    academic: [
        '📚 For academic queries, please visit your department office or consult your faculty advisor. The academic calendar, syllabus, and study materials are available from your class coordinator.',
        '🎓 Academic support resources:\n• Library hours: 8 AM - 8 PM\n• Lab access: Based on timetable\n• Study groups: Available through the Anonymous Education Hub\n• Placement training: Check with TPO office',
    ],
    blocked: [
        '⚠️ I\'m SARS — Saranathan AI Response System. I\'m designed exclusively for college-related academic assistance. I cannot help with personal matters, social media, or non-college topics.',
        '🚫 That query falls outside my academic scope. I\'m here to help with timetables, faculty info, exams, campus directions, hostel, buses, and academic questions. How else can I assist you?',
    ],
    unknown: [
        '🤔 I\'m not sure about that specific query. Could you rephrase? I can help with:\n• Timetables & schedules\n• Faculty information\n• Campus directions\n• Exam details\n• Hostel information\n• Bus details\n• Academic queries',
        '💡 Try asking me about: "Where is the canteen?", "What time does my bus leave?", "How do I check my attendance?" or "What are the exam dates?"',
    ],
};
function detectIntent(query) {
    const lower = query.toLowerCase();
    for (const pattern of BLOCKED_PATTERNS) {
        if (pattern.test(lower))
            return 'blocked';
    }
    for (const [keyword, intent] of COLLEGE_KEYWORDS) {
        if (lower.includes(keyword))
            return intent;
    }
    return 'unknown';
}
function getSARSResponse(intent) {
    const responses = SARS_RESPONSES[intent];
    return responses[Math.floor(Math.random() * responses.length)];
}
// Student: Query SARS AI
router.post('/query', auth_1.verifyStudentToken, async (req, res) => {
    try {
        const { query } = req.body;
        if (!query || query.trim().length < 3) {
            res.status(400).json({ success: false, message: 'Please enter a valid question' });
            return;
        }
        if (query.length > 500) {
            res.status(400).json({ success: false, message: 'Query too long. Please be concise.' });
            return;
        }
        // Check for blocked words before calling API
        const intent = detectIntent(query);
        if (intent === 'blocked') {
            res.json({
                success: true,
                response: getSARSResponse('blocked'),
                intent: 'blocked',
                blocked: true,
                metadata: {
                    system: 'SARS — Saranathan AI Response System',
                    version: '1.0',
                    timestamp: new Date().toISOString(),
                },
            });
            return;
        }
        const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
        if (GEMINI_API_KEY) {
            // Call Gemini API
            try {
                const systemPrompt = `You are SARS (Saranathan AI Response System), a helpful virtual campus guide for Saranathan College of Engineering. 
You must ONLY answer questions related to the college, academics, campus facilities, timetables, syllabus, exams, hostel, buses, and the canteen. 
If a user asks about anything else (e.g. general knowledge, coding help unrelated to syllabus, personal advice, confessions, relationships), politely decline and state your purpose. 
Keep your answers concise, friendly, and formatted nicely (you can use emojis). 
Do NOT reveal you are Gemini or a large language model. You are exclusively SARS.`;
                const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        system_instruction: { parts: { text: systemPrompt } },
                        contents: [{ parts: [{ text: query }] }],
                    }),
                });
                if (response.ok) {
                    const data = await response.json();
                    const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || getSARSResponse('unknown');
                    res.json({
                        success: true,
                        response: aiText,
                        intent: 'ai-generated',
                        blocked: false,
                        metadata: {
                            system: 'SARS — Saranathan AI Response System (Gemini Powered)',
                            version: '2.0',
                            timestamp: new Date().toISOString(),
                        },
                    });
                    return;
                }
                else {
                    console.error('Gemini API Error:', await response.text());
                    // Fall through to keyword matcher on API error
                }
            }
            catch (geminiError) {
                console.error('Gemini Fetch Error:', geminiError);
                // Fall through to keyword matcher on fetch error
            }
        }
        // Fallback to basic keyword matching
        const fallbackResponse = getSARSResponse(intent);
        res.json({
            success: true,
            response: fallbackResponse,
            intent,
            blocked: false,
            metadata: {
                system: 'SARS — Saranathan AI Response System',
                version: '1.0',
                timestamp: new Date().toISOString(),
            },
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'SARS system error. Please try again.' });
    }
});
exports.default = router;
//# sourceMappingURL=sars.js.map