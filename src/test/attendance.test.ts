import { describe, it, expect } from 'vitest';
import { attendancePercentage, matchDescriptor, localDate, csvCell } from '@/lib/attendance';
describe('Attendance rules',()=>{
 it('reports zero when no students or sessions exist',()=>expect(attendancePercentage(0,0)).toBe(0));
 it('calculates attendance from present students',()=>expect(attendancePercentage(3,4)).toBe(75));
 it('matches an actually registered descriptor',()=>expect(matchDescriptor(new Array(128).fill(0.02),[{id:'student',face_descriptor:new Array(128).fill(0)}])?.id).toBe('student'));
 it('rejects unregistered faces above the matching threshold',()=>expect(matchDescriptor(new Array(128).fill(0.2),[{id:'student',face_descriptor:new Array(128).fill(0)}])).toBeNull());
 it('does not identify students without registered face data',()=>expect(matchDescriptor(new Array(128).fill(0),[{id:'student',face_descriptor:null}])).toBeNull());
 it('uses campus timezone for day boundaries',()=>expect(localDate('Asia/Kolkata',new Date('2026-12-11T20:00:00Z'))).toBe('2026-12-12'));
 it('escapes CSV formulas to prevent spreadsheet execution',()=>expect(csvCell('=SUM(A1)')).toBe('"\'=SUM(A1)"'));
});
