import {
  AcademicSubject,
  ConvertedAssessmentEntry,
  GradeBoundary,
  SemesterRecord,
} from '../types';

/**
 * University-Specific Academic Grading System
 * S: 91–100 (score >= 91 and <= 100)
 * A+: 81–90 (score >= 81 and < 91)
 * A: 71–80 (score >= 71 and < 81)
 * B+: 66–70 (score >= 66 and < 71)
 * B: 61–65 (score >= 61 and < 66)
 * C+: 56–60 (score >= 56 and < 61)
 * C: 50–55 (score >= 50 and < 56)
 * U: Below 50 (score < 50)
 */
export const DEFAULT_GRADE_BOUNDARIES: GradeBoundary[] = [
  { grade: 'S', min: 91, max: 100, gradePoint: 10, description: 'Outstanding (91–100)' },
  { grade: 'A+', min: 81, max: 90, gradePoint: 9, description: 'Excellent (81–90)' },
  { grade: 'A', min: 71, max: 80, gradePoint: 8, description: 'Very Good (71–80)' },
  { grade: 'B+', min: 66, max: 70, gradePoint: 7, description: 'Good (66–70)' },
  { grade: 'B', min: 61, max: 65, gradePoint: 6, description: 'Above Average (61–65)' },
  { grade: 'C+', min: 56, max: 60, gradePoint: 5, description: 'Average (56–60)' },
  { grade: 'C', min: 50, max: 55, gradePoint: 4, description: 'Satisfactory / Pass (50–55)' },
  { grade: 'U', min: 0, max: 49.99, gradePoint: 0, description: 'Fail / Reappearance Required (< 50)' },
];

export function validateGradeBoundaries(boundaries: GradeBoundary[]): { valid: boolean; error?: string } {
  if (!boundaries || boundaries.length === 0) {
    return { valid: false, error: 'At least one grade boundary is required.' };
  }

  const sorted = [...boundaries].sort((a, b) => b.min - a.min);

  if (sorted[0].max < 100 && sorted[0].min < 100) {
    return { valid: false, error: `Top grade (${sorted[0].grade}) must reach 100 marks.` };
  }

  if (sorted[sorted.length - 1].min > 0) {
    return { valid: false, error: `Lowest grade (${sorted[sorted.length - 1].grade}) must start at 0 marks.` };
  }

  for (let i = 0; i < sorted.length - 1; i++) {
    const current = sorted[i];
    const next = sorted[i + 1];

    if (current.min <= next.min) {
      return {
        valid: false,
        error: `Invalid range: ${current.grade} (min ${current.min}) must be higher than ${next.grade} (min ${next.min}).`,
      };
    }
    if (current.min < next.max && Math.abs(current.min - next.max) > 1.05) {
      return {
        valid: false,
        error: `Overlap detected between ${current.grade} (min ${current.min}) and ${next.grade} (max ${next.max}).`,
      };
    }
    if (current.min > next.max + 1.05) {
      return {
        valid: false,
        error: `Gap detected between ${next.grade} (max ${next.max}) and ${current.grade} (min ${current.min}).`,
      };
    }
  }

  return { valid: true };
}

/**
 * Creates default converted assessment entries for a subject.
 * Theory/Elective defaults to 40 total internal marks (40 + 60 scheme).
 * Lab/Project defaults to 100 total internal marks.
 */
export function createDefaultConvertedAssessments(
  type: 'theory' | 'laboratory' | 'project' | 'elective'
): ConvertedAssessmentEntry[] {
  if (type === 'laboratory' || type === 'project') {
    return [
      { id: 'cie1-theory', group: 'cie1', name: 'Lab CIE 1 Converted', obtained: null, max: 20 },
      { id: 'cie1-assign', group: 'cie1', name: 'Record / Assignment 1', obtained: null, max: 5 },
      { id: 'cie2-theory', group: 'cie2', name: 'Lab CIE 2 Converted', obtained: null, max: 20 },
      { id: 'cie2-assign', group: 'cie2', name: 'Record / Assignment 2', obtained: null, max: 5 },
      { id: 'cie3-theory', group: 'cie3', name: 'Model Practical Converted', obtained: null, max: 40 },
      { id: 'cie3-assign', group: 'cie3', name: 'Viva Voce / Assignment 3', obtained: null, max: 10 },
    ];
  }

  // Theory / Elective: 40 marks total internal converted
  return [
    { id: 'cie1-theory', group: 'cie1', name: 'Theory Converted Marks', obtained: null, max: 8 },
    { id: 'cie1-assign', group: 'cie1', name: 'Assignment Converted Marks', obtained: null, max: 4 },
    { id: 'cie2-theory', group: 'cie2', name: 'Theory Converted Marks', obtained: null, max: 8 },
    { id: 'cie2-assign', group: 'cie2', name: 'Assignment Converted Marks', obtained: null, max: 4 },
    { id: 'cie3-theory', group: 'cie3', name: 'Model Exam Converted Marks', obtained: null, max: 12 },
    { id: 'cie3-assign', group: 'cie3', name: 'Assignment Converted Marks', obtained: null, max: 4 },
  ];
}

export interface InternalMarksSummary {
  cie1Total: number;
  cie1Max: number;
  cie2Total: number;
  cie2Max: number;
  cie3Total: number;
  cie3Max: number;
  assignmentTotal: number;
  otherTotal: number;
  internalTotal: number;
  configuredMax: number;
  hasAllRequiredEntered: boolean;
  hasAnyEntered: boolean;
  validationErrors: string[];
}

/**
 * Directly sums converted marks entered by the student.
 * Does NOT perform raw-mark conversion or apply automatic weights.
 */
export function calculateConvertedInternalMarks(
  entries: ConvertedAssessmentEntry[],
  internalMaxMarks: number = 40
): InternalMarksSummary {
  let cie1Total = 0;
  let cie1Max = 0;
  let cie2Total = 0;
  let cie2Max = 0;
  let cie3Total = 0;
  let cie3Max = 0;
  let assignmentTotal = 0;
  let otherTotal = 0;
  let internalTotal = 0;
  let configuredMax = 0;

  let hasAllRequiredEntered = entries.length > 0;
  let hasAnyEntered = false;
  const validationErrors: string[] = [];

  for (const entry of entries) {
    const maxVal = Math.max(0, entry.max || 0);
    configuredMax += maxVal;

    if (entry.obtained === null || entry.obtained === undefined || Number.isNaN(entry.obtained)) {
      hasAllRequiredEntered = false;
      continue;
    }

    hasAnyEntered = true;
    const val = entry.obtained;

    if (val < 0) {
      validationErrors.push(`${entry.name} cannot be negative.`);
    } else if (val > maxVal) {
      validationErrors.push(`${entry.name} (${val}) exceeds max (${maxVal}).`);
    }

    internalTotal += val;

    if (entry.group === 'cie1') {
      cie1Total += val;
      cie1Max += maxVal;
    } else if (entry.group === 'cie2') {
      cie2Total += val;
      cie2Max += maxVal;
    } else if (entry.group === 'cie3') {
      cie3Total += val;
      cie3Max += maxVal;
    } else {
      otherTotal += val;
    }

    if (entry.name.toLowerCase().includes('assignment') || entry.name.toLowerCase().includes('record') || entry.name.toLowerCase().includes('viva')) {
      assignmentTotal += val;
    }
  }

  return {
    cie1Total: Number(cie1Total.toFixed(2)),
    cie1Max: Number(cie1Max.toFixed(2)),
    cie2Total: Number(cie2Total.toFixed(2)),
    cie2Max: Number(cie2Max.toFixed(2)),
    cie3Total: Number(cie3Total.toFixed(2)),
    cie3Max: Number(cie3Max.toFixed(2)),
    assignmentTotal: Number(assignmentTotal.toFixed(2)),
    otherTotal: Number(otherTotal.toFixed(2)),
    internalTotal: Number(internalTotal.toFixed(2)),
    configuredMax: Number((configuredMax || internalMaxMarks).toFixed(2)),
    hasAllRequiredEntered,
    hasAnyEntered,
    validationErrors,
  };
}

/**
 * Resolves letter grade and grade point from numerical marks out of 100
 * Uses exact non-overlapping intervals:
 * S: 91 to 100
 * A+: 81 to below 91
 * A: 71 to below 81
 * B+: 66 to below 71
 * B: 61 to below 66
 * C+: 56 to below 61
 * C: 50 to below 56
 * U: below 50
 */
export function getGradeForMarks(
  marks: number,
  boundaries?: GradeBoundary[]
): {
  grade: string;
  gradePoint: number;
  isFail: boolean;
} {
  const safeMarks = Math.max(0, Math.min(marks, 100));
  const bList = boundaries && boundaries.length > 0 ? boundaries : DEFAULT_GRADE_BOUNDARIES;
  const sorted = [...bList].sort((a, b) => b.min - a.min);

  for (let i = 0; i < sorted.length; i++) {
    const cur = sorted[i];
    const prevHigher = i > 0 ? sorted[i - 1] : null;

    if (i === 0) {
      if (safeMarks >= cur.min) {
        return {
          grade: cur.grade,
          gradePoint: cur.gradePoint,
          isFail: cur.grade === 'U' || cur.gradePoint === 0,
        };
      }
    } else {
      const upperBound = prevHigher ? prevHigher.min : cur.max;
      if (safeMarks >= cur.min && safeMarks < upperBound) {
        return {
          grade: cur.grade,
          gradePoint: cur.gradePoint,
          isFail: cur.grade === 'U' || cur.gradePoint === 0,
        };
      }
    }
  }

  const last = sorted[sorted.length - 1];
  return {
    grade: last ? last.grade : 'U',
    gradePoint: last ? last.gradePoint : 0,
    isFail: true,
  };
}

/**
 * Theory Subject 40 + 60 Scheme:
 * Internal Total is out of 40.
 * SEE Converted Contribution = (SEE Raw Marks / 100) × 60
 * Final Score = Internal Total + SEE Converted Contribution
 */
export function calculateTheoryFinalScore(
  internalTotalOutOf40: number,
  seeRawMarks: number
): {
  internalContribution: number;
  seeContribution: number;
  finalScore: number;
} {
  const safeInternal = Math.max(0, Math.min(internalTotalOutOf40, 40));
  const safeSee = Math.max(0, Math.min(seeRawMarks, 100));

  const seeContribution = Number(((safeSee / 100) * 60).toFixed(2));
  const finalScore = Number((safeInternal + seeContribution).toFixed(2));

  return {
    internalContribution: Number(safeInternal.toFixed(2)),
    seeContribution,
    finalScore,
  };
}

export interface GradeTargetRow {
  grade: string;
  minFinalScore: number;
  requiredSeeMarks: number | null; // null if impossible (> 100) -> rendered BLANK
  status: 'Achievable' | 'Already secured' | 'Blank';
  isHighestAchievable: boolean;
}

export interface SemesterExamTargetResult {
  internalTotal: number;
  maxPossibleFinalScore: number;
  highestAchievableGrade: string;
  targetRows: GradeTargetRow[];
  simulation: {
    expectedSeeMarks: number;
    seeContribution: number;
    predictedFinalScore: number;
    predictedGrade: string;
    predictedGradePoint: number;
  };
  motivationalMessage: string;
}

/**
 * SEE Grade Target Calculator
 * Required SEE = ((Target Final Score - Internal Marks) / 60) × 100
 * Rounded UP to the next whole number.
 * If impossible even with 100/100 in SEE, requiredSeeMarks is null (BLANK).
 */
export function calculateSemesterExamTargets(
  internalTotalOutOf40: number,
  expectedSeeMarksInput: number = 85,
  boundaries?: GradeBoundary[]
): SemesterExamTargetResult {
  const bList = boundaries && boundaries.length > 0 ? boundaries : DEFAULT_GRADE_BOUNDARIES;
  const safeInternal = Math.max(0, Math.min(internalTotalOutOf40, 40));
  const expectedSeeMarks = Math.max(0, Math.min(100, expectedSeeMarksInput));

  const maxPossibleFinalScore = Number((safeInternal + 60).toFixed(2));
  const highestAchievableGrade = getGradeForMarks(maxPossibleFinalScore, bList).grade;

  const simCalc = calculateTheoryFinalScore(safeInternal, expectedSeeMarks);
  const simGradeObj = getGradeForMarks(simCalc.finalScore, bList);

  const targetGrades = bList
    .filter((b) => b.grade !== 'U' && b.gradePoint > 0)
    .sort((a, b) => b.min - a.min);

  const targetRows: GradeTargetRow[] = targetGrades.map((tg) => {
    const targetScore = tg.min;

    if (safeInternal >= targetScore) {
      return {
        grade: tg.grade,
        minFinalScore: targetScore,
        requiredSeeMarks: 0,
        status: 'Already secured',
        isHighestAchievable: false,
      };
    }

    const rawRequired = ((targetScore - safeInternal) / 60) * 100;
    const required = Math.ceil(rawRequired);

    if (required > 100) {
      return {
        grade: tg.grade,
        minFinalScore: targetScore,
        requiredSeeMarks: null,
        status: 'Blank',
        isHighestAchievable: false,
      };
    }

    return {
      grade: tg.grade,
      minFinalScore: targetScore,
      requiredSeeMarks: Math.max(0, required),
      status: 'Achievable',
      isHighestAchievable: false,
    };
  });

  const highestRow = targetRows.find((r) => r.status !== 'Blank');
  if (highestRow) {
    highestRow.isHighestAchievable = true;
  }

  let motivationalMessage = '';
  if (highestRow) {
    if (highestRow.grade === 'S') {
      motivationalMessage = `Great position! With ${safeInternal.toFixed(1)}/40 internal marks, you can achieve the top S grade by scoring at least ${highestRow.requiredSeeMarks}/100 in the Semester End Exam.`;
    } else {
      motivationalMessage = `With ${safeInternal.toFixed(1)}/40 internal marks, your highest achievable grade is ${highestRow.grade} (max ${maxPossibleFinalScore.toFixed(1)}/100). Score ${highestRow.requiredSeeMarks}/100 in SEE to lock in ${highestRow.grade}!`;
    }
  } else {
    motivationalMessage = `Focus on scoring as high as possible in the Semester End Exam to maximize your final score.`;
  }

  return {
    internalTotal: safeInternal,
    maxPossibleFinalScore,
    highestAchievableGrade,
    targetRows,
    simulation: {
      expectedSeeMarks,
      seeContribution: simCalc.seeContribution,
      predictedFinalScore: simCalc.finalScore,
      predictedGrade: simGradeObj.grade,
      predictedGradePoint: simGradeObj.gradePoint,
    },
    motivationalMessage,
  };
}

export type SemesterStatus = 'Not Started' | 'In Progress' | 'Completed';

export interface EightSemesterSummary {
  cgpa: number;
  completedCount: number;
  remainingCount: number;
  totalCompletedCredits: number;
  isApproximation: boolean;
  allEightCompleted: boolean;
  semesters: Array<{
    semesterNumber: number;
    status: SemesterStatus;
    isCompleted: boolean;
    officialGpa?: number;
    credits: number;
    subjectCount: number;
  }>;
}

/**
 * Calculates cumulative CGPA across all 8 semesters using only completed semesters.
 * CGPA = Sum of (Semester GPA × Semester Credits) / Sum of Semester Credits
 */
export function calculateEightSemesterCGPA(
  semesterRecords: SemesterRecord[],
  subjects: AcademicSubject[]
): EightSemesterSummary {
  let weightedPointsSum = 0;
  let totalCompletedCredits = 0;
  let simpleGpaSum = 0;
  let completedCount = 0;

  const semesters = Array.from({ length: 8 }, (_, idx) => {
    const semNum = idx + 1;
    const record = semesterRecords.find((r) => r.semesterNumber === semNum);
    const semSubjects = subjects.filter((s) => s.semesterNumber === semNum);
    const subjectCredits = semSubjects.reduce((sum, s) => sum + (s.credits || 0), 0);
    const credits = record?.credits !== undefined ? record.credits : subjectCredits;

    const isCompleted = Boolean(record?.isCompleted && record?.officialGpa !== undefined);
    let status: SemesterStatus = 'Not Started';
    if (isCompleted) {
      status = 'Completed';
    } else if (semSubjects.length > 0) {
      status = 'In Progress';
    }

    if (isCompleted && record?.officialGpa !== undefined) {
      completedCount++;
      simpleGpaSum += record.officialGpa;
      if (credits > 0) {
        weightedPointsSum += record.officialGpa * credits;
        totalCompletedCredits += credits;
      }
    }

    return {
      semesterNumber: semNum,
      status,
      isCompleted,
      officialGpa: record?.officialGpa,
      credits,
      subjectCount: semSubjects.length,
    };
  });

  const isApproximation = completedCount > 0 && totalCompletedCredits === 0;
  const cgpa =
    completedCount === 0
      ? 0
      : totalCompletedCredits > 0
      ? Number((weightedPointsSum / totalCompletedCredits).toFixed(2))
      : Number((simpleGpaSum / completedCount).toFixed(2));

  return {
    cgpa,
    completedCount,
    remainingCount: 8 - completedCount,
    totalCompletedCredits,
    isApproximation,
    allEightCompleted: completedCount === 8,
    semesters,
  };
}
