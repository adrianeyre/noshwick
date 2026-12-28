import { expect, test } from 'vitest';
import { courseAddress, readCourse } from '../src/screens/address.ts';

test('a Course has an address of its own, and nothing else is read as one', () => {
  for (const course of [1, 12, 100]) expect(readCourse(courseAddress(course))).toBe(course);
  for (const address of ['', 'courses', 'course', 'course/', 'course/0', 'course/x', 'course/1/2', 'city/1']) expect(readCourse(address)).toBeNull();
});
