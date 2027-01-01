import {courses} from './curricula.mjs';

// Keep the exercise and the baseline observation tied to their course.
export const labs=Object.fromEntries(courses.map(c=>[c.id,c.units.map(u=>[u.exercise,u.comparison])]));
