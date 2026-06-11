export interface CourseScheduleItem {
  courseName: string;
  teacher?: string;
  weekday: number;
  startSection: number;
  endSection: number;
  weeks: number[];
  classroom?: string;
  campus?: string;
  rawText?: string;
}
