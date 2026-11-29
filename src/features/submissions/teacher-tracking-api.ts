import { requestClassData } from '../classes/class-api';

export interface ClassRosterStudent {
  id: string;
  name: string;
  active: boolean;
  submitted: number;
}

export interface ClassRoster {
  assignmentCount: number;
  activeCount: number;
  rowCount: number;
  hasNext: boolean;
  students: ClassRosterStudent[];
}

export interface AssignmentRosterStudent {
  id: string;
  name: string;
  active: boolean;
  submission_id: string | null;
  fileId: string | null;
  fileName: string | null;
  submittedAt: string | null;
  late: boolean | null;
}

export interface AssignmentRoster {
  activeCount: number;
  submittedCount: number;
  rowCount: number;
  hasNext: boolean;
  students: AssignmentRosterStudent[];
}

export function readClassRoster(classId: string, page: number, signal: AbortSignal) {
  const path = `/teacher/classes/${encodeURIComponent(classId)}/students?page=${page}`;
  return requestClassData<ClassRoster>(path, { signal });
}

export function readAssignmentRoster(classId: string, assignmentId: string, page: number, signal: AbortSignal) {
  const path = `/teacher/classes/${encodeURIComponent(classId)}/assignments/${encodeURIComponent(assignmentId)}/submissions?page=${page}`;
  return requestClassData<AssignmentRoster>(path, { signal });
}
