import { createHash } from 'node:crypto';

export function hashStudentId(studentId: string): string {
  return createHash('sha256').update(studentId).digest('hex');
}
