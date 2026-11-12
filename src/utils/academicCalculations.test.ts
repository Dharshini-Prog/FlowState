import {
  calculateConvertedInternalMarks,
  calculateEightSemesterCGPA,
  calculateSemesterExamTargets,
  calculateTheoryFinalScore,
  getGradeForMarks,
} from './academicCalculations';
import { ConvertedAssessmentEntry, SemesterRecord } from '../types';

function assert(condition: boolean, testName: string, details: string) {
  if (!condition) {
    console.error(`❌ FAIL: ${testName} -> ${details}`);
    process.exitCode = 1;
  } else {
    console.log(`✅ PASS: ${testName}`);
  }
}

// 1. Direct Converted Internal Marks Entry
const entries: ConvertedAssessmentEntry[] = [
  { id: '1', group: 'cie1', name: 'Theory Converted', obtained: 7.5, max: 8 },
  { id: '2', group: 'cie1', name: 'Assignment Converted', obtained: 3.5, max: 4 },
  { id: '3', group: 'cie2', name: 'Theory Converted', obtained: 7.0, max: 8 },
  { id: '4', group: 'cie2', name: 'Assignment Converted', obtained: 4.0, max: 4 },
  { id: '5', group: 'cie3', name: 'Model Exam Converted', obtained: 10.0, max: 12 },
  { id: '6', group: 'cie3', name: 'Assignment Converted', obtained: 4.0, max: 4 },
];
const internalSummary = calculateConvertedInternalMarks(entries, 40);
assert(internalSummary.internalTotal === 36, 'Internal Total = 36/40', `Got ${internalSummary.internalTotal}`);
assert(internalSummary.cie1Total === 11, 'CIE 1 Total = 11', `Got ${internalSummary.cie1Total}`);
assert(internalSummary.hasAllRequiredEntered === true, 'All required entries entered', '');

// 2. SEE Conversion & Final Score
const seeCalc = calculateTheoryFinalScore(36, 92);
assert(seeCalc.seeContribution === 55.2, 'SEE Contribution = 55.2/60', `Got ${seeCalc.seeContribution}`);
assert(seeCalc.finalScore === 91.2, 'Final Score = 91.2/100', `Got ${seeCalc.finalScore}`);

// 3. Exact Grade Boundaries
assert(getGradeForMarks(91.2).grade === 'S', '91.2 -> S', '');
assert(getGradeForMarks(90.9).grade === 'A+', '90.9 -> A+', '');
assert(getGradeForMarks(81).grade === 'A+', '81 -> A+', '');
assert(getGradeForMarks(80.9).grade === 'A', '80.9 -> A', '');
assert(getGradeForMarks(71).grade === 'A', '71 -> A', '');
assert(getGradeForMarks(66).grade === 'B+', '66 -> B+', '');
assert(getGradeForMarks(61).grade === 'B', '61 -> B', '');
assert(getGradeForMarks(56).grade === 'C+', '56 -> C+', '');
assert(getGradeForMarks(50).grade === 'C', '50 -> C', '');
assert(getGradeForMarks(49.9).grade === 'U', '49.9 -> U', '');

// 4. SEE Grade Target Calculator (with 28/40 internal, max is 88 -> S is impossible/Blank)
const targetRes = calculateSemesterExamTargets(28, 85);
const sRow = targetRes.targetRows.find((r) => r.grade === 'S');
const aPlusRow = targetRes.targetRows.find((r) => r.grade === 'A+');
assert(sRow?.status === 'Blank' && sRow.requiredSeeMarks === null, 'S grade is Blank when impossible', '');
assert(aPlusRow?.status === 'Achievable' && aPlusRow.requiredSeeMarks === 89, 'A+ requires 89/100 in SEE', `Got ${aPlusRow?.requiredSeeMarks}`);
assert(targetRes.highestAchievableGrade === 'A+', 'Highest achievable grade is A+', `Got ${targetRes.highestAchievableGrade}`);

// 5. Eight-Semester CGPA (only completed semesters included)
const records: SemesterRecord[] = [
  { semesterNumber: 1, isCompleted: true, officialGpa: 8.5, credits: 20 },
  { semesterNumber: 2, isCompleted: true, officialGpa: 9.0, credits: 20 },
  { semesterNumber: 3, isCompleted: false, officialGpa: 7.0, credits: 20 }, // incomplete, must be ignored
];
const cgpaRes = calculateEightSemesterCGPA(records, []);
assert(cgpaRes.completedCount === 2, 'Completed count = 2', `Got ${cgpaRes.completedCount}`);
assert(cgpaRes.remainingCount === 6, 'Remaining count = 6', `Got ${cgpaRes.remainingCount}`);
assert(cgpaRes.cgpa === 8.75, 'CGPA = 8.75', `Got ${cgpaRes.cgpa}`);
