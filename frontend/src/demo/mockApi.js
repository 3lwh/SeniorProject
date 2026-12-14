// In-browser mock of the Flask API, used when REACT_APP_DEMO=true (e.g. the GitHub Pages demo).
// It mirrors the real endpoints and response shapes so every page runs unchanged,
// including the automatic-registration rule implemented in sp_ProcessAutomaticRegistrations.
import { courses as seedCourses } from './courses';

const DEMO_USERS = {
    S100001: { password: 'demo123', user: { bannerId: 'S100001', firstName: 'Noura', lastName: 'Al-Qahtani', email: 'noura.q@demo.pmu.edu.sa', role: 'student' } },
    A100001: { password: 'admin123', user: { bannerId: 'A100001', firstName: 'Registrar', lastName: 'Office', email: 'registrar@demo.pmu.edu.sa', role: 'admin' } },
};

const day = 24 * 60 * 60 * 1000;
const iso = (d) => d.toISOString().slice(0, 10);
const stamp = (d) => d.toISOString().slice(0, 19).replace('T', ' ');
const now = () => new Date();

// --- mutable in-memory state -------------------------------------------------
let nextCourseId = 100;
const courses = seedCourses.map((c) => ({
    ...c,
    // smaller capacity on one course so the waitlist logic is visible in the demo
    Capacity: c.CourseCode === 'SOEN3511' ? 5 : c.Capacity,
}));

const fictional = [
    ['S100001', 'Noura', 'Al-Qahtani', 'Fall 2022'],
    ['S100002', 'Faisal', 'Al-Dossary', 'Fall 2022'],
    ['S100003', 'Reem', 'Al-Harbi', 'Fall 2022'],
    ['S100004', 'Omar', 'Al-Shehri', 'Fall 2022'],
    ['S100005', 'Lama', 'Al-Ghamdi', 'Fall 2022'],
    ['S100006', 'Yousef', 'Al-Mutairi', 'Fall 2022'],
    ['S100007', 'Hessa', 'Al-Otaibi', 'Fall 2022'],
    ['S100008', 'Khalid', 'Al-Zahrani', 'Spring 2023'],
    ['S100009', 'Dana', 'Al-Saud', 'Spring 2023'],
    ['S100010', 'Turki', 'Al-Anazi', 'Spring 2023'],
    ['S100011', 'Maha', 'Al-Shammari', 'Spring 2024'],
    ['S100012', 'Saad', 'Al-Qurashi', 'Spring 2024'],
];
let students = fictional.map(([studentId, firstName, lastName, semester], i) => ({
    studentId,
    firstName,
    lastName,
    email: `${firstName.toLowerCase()}.${lastName.toLowerCase().replace('al-', '')}@demo.pmu.edu.sa`,
    phoneNumber: `+966 5${(50000000 + i * 1234567).toString().slice(0, 8)}`,
    department: 'Software Engineering',
    major: 'Software Engineering',
    enrollmentDate: iso(new Date(now().getTime() - (400 + i * 15) * day)),
    status: i === 11 ? 'Inactive' : 'Active',
    semester,
}));

let registrations = []; // { studentId, courseId, status, registeredAt, droptill }

const courseById = (id) => courses.find((c) => c.CourseID === Number(id));
const studentById = (id) => students.find((s) => s.studentId === String(id));

const register = (studentId, courseId, when = now()) => {
    const course = courseById(courseId);
    const confirmed = registrations.filter((r) => r.courseId === courseId && r.status === 'Confirmed').length;
    registrations.push({
        studentId,
        courseId,
        status: confirmed < course.Capacity ? 'Confirmed' : 'Waitlisted',
        registeredAt: stamp(when),
        droptill: iso(new Date(when.getTime() + 14 * day)),
    });
};

// Same matching rule as sp_ProcessAutomaticRegistrations:
// active students x courses in the same semester and department, confirmed until capacity, then waitlisted.
const processAutomatic = (onlyStudents) => {
    let processed = 0;
    for (const s of students) {
        if (s.status !== 'Active') continue;
        if (onlyStudents && !onlyStudents.includes(s.studentId)) continue;
        for (const c of courses) {
            if (c.Semester !== s.semester || c.Department !== s.department) continue;
            if (registrations.some((r) => r.studentId === s.studentId && r.courseId === c.CourseID)) continue;
            register(s.studentId, c.CourseID);
            processed += 1;
        }
    }
    return processed;
};

// Pre-populate a realistic state: most Fall 2022 students already registered last week.
processAutomatic(['S100001', 'S100002', 'S100003', 'S100004', 'S100005', 'S100006']);
registrations.forEach((r, i) => {
    const when = new Date(now().getTime() - (6 * day) + i * 60 * 1000);
    r.registeredAt = stamp(when);
    r.droptill = iso(new Date(when.getTime() + 14 * day));
});

// --- helpers ------------------------------------------------------------------
const json = (body, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const parseSchedule = (schedule) => {
    const m = /^(\S+)\s+(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})$/.exec((schedule || '').trim());
    return m ? { days: m[1], start: m[2], end: m[3] } : { days: 'TBA', start: '08:00', end: '09:00' };
};

const registrationRow = (r) => {
    const c = courseById(r.courseId);
    const s = studentById(r.studentId);
    const confirmed = registrations.filter((x) => x.courseId === r.courseId && x.status === 'Confirmed').length;
    return {
        studentId: r.studentId,
        studentname: s ? `${s.firstName} ${s.lastName}` : r.studentId,
        courseId: c.CourseID,
        courseCode: c.CourseCode,
        courseName: c.CourseName,
        department: c.Department,
        semester: c.Semester,
        credits: c.Credits,
        instructor: c.Instructor,
        schedule: c.Schedule,
        room: c.Room,
        registrationStatus: r.status,
        registeredAt: r.registeredAt,
        droptill: r.droptill,
        capacity: c.Capacity,
        currentRegistrations: confirmed,
        availableSeats: Math.max(c.Capacity - confirmed, 0),
    };
};

const courseFromBody = (b, id) => ({
    CourseID: id,
    CourseCode: b.courseCode,
    CourseName: b.courseName,
    Department: b.department,
    Semester: b.semester,
    Credits: b.credits,
    Capacity: Number(b.capacity) || 30,
    Description: b.description || '',
    Prerequisites: b.prerequisites || '',
    Instructor: b.instructor,
    Schedule: b.schedule,
    Room: b.room,
});

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

// --- router -------------------------------------------------------------------
async function handle(method, path, query, body) {
    if (method === 'POST' && path === '/login') {
        const account = DEMO_USERS[(body.bannerId || '').trim().toUpperCase()];
        if (!account || account.password !== body.password) return json({ error: 'Invalid credentials' }, 401);
        return json({ token: `demo-token-${account.user.role}`, user: account.user });
    }

    if (path === '/courses' && method === 'GET') return json({ status: 'success', data: courses });
    if (path === '/add-course' && method === 'POST') {
        const course = courseFromBody(body, nextCourseId++);
        courses.push(course);
        return json({ status: 'success', message: 'Course added successfully', courseId: course.CourseID }, 201);
    }
    let m = /^\/courses\/(\d+)$/.exec(path);
    if (m) {
        const id = Number(m[1]);
        const course = courseById(id);
        if (!course) return json({ status: 'error', error: 'Course not found' }, 404);
        if (method === 'GET') {
            const { days, start, end } = parseSchedule(course.Schedule);
            const enrolled = registrations.filter((r) => r.courseId === id && r.status === 'Confirmed').length;
            const sections = [
                { SectionID: id * 10 + 1, SectionNumber: '01', Professor: course.Instructor, RoomNumber: course.Room, Capacity: course.Capacity, EnrolledCount: enrolled, DaysOfWeek: days, StartTime: `${start}:00`, EndTime: `${end}:00` },
                { SectionID: id * 10 + 2, SectionNumber: '02', Professor: course.Instructor, RoomNumber: course.Room, Capacity: 25, EnrolledCount: (id * 7) % 26, DaysOfWeek: days === 'MW' ? 'TTh' : 'MW', StartTime: '13:00:00', EndTime: '14:15:00' },
            ];
            const prerequisites = (course.Prerequisites || '')
                .split(',')
                .map((p) => p.trim())
                .filter(Boolean)
                .map((code, i) => ({ CourseID: 1000 + id * 10 + i, CourseCode: code }));
            return json({ status: 'success', data: { course, sections, prerequisites } });
        }
        if (method === 'PUT') {
            Object.assign(course, courseFromBody(body, id));
            return json({ status: 'success', message: 'Course updated successfully' });
        }
        if (method === 'DELETE') {
            courses.splice(courses.indexOf(course), 1);
            registrations = registrations.filter((r) => r.courseId !== id);
            return json({ status: 'success', message: 'Course deleted successfully' });
        }
    }

    if (path === '/students' && method === 'GET') return json({ status: 'success', data: students });
    if (path === '/students' && method === 'POST') {
        const studentId = `S${100001 + students.length + Math.floor(Math.random() * 1000)}`;
        students.push({ ...body, studentId });
        return json({ status: 'success', message: 'Student added successfully', studentId }, 201);
    }
    m = /^\/students\/([^/]+)$/.exec(path);
    if (m) {
        const s = studentById(m[1]);
        if (!s) return json({ status: 'error', error: 'Student not found' }, 404);
        if (method === 'GET') return json({ status: 'success', data: s });
        if (method === 'PUT') {
            Object.assign(s, body, { studentId: s.studentId });
            return json({ status: 'success', message: 'Student updated successfully' });
        }
        if (method === 'DELETE') {
            students = students.filter((x) => x !== s);
            registrations = registrations.filter((r) => r.studentId !== s.studentId);
            return json({ status: 'success', message: 'Student deleted successfully' });
        }
    }

    if (path === '/registrations' && method === 'GET') {
        // include courses with no registrations, like the stored procedure's LEFT JOIN
        const rows = registrations.map(registrationRow);
        for (const c of courses) {
            if (!registrations.some((r) => r.courseId === c.CourseID)) {
                rows.push({ ...registrationRow({ studentId: null, courseId: c.CourseID, status: null, registeredAt: null, droptill: null }), studentId: null, studentname: null });
            }
        }
        return json({ status: 'success', data: rows });
    }
    if (path === '/registrations/process-automatic' && method === 'POST') {
        const processedCount = processAutomatic();
        return json({ status: 'success', message: `Processed ${processedCount} automatic registrations`, processedCount });
    }

    if (path === '/student-registrations' && method === 'GET') {
        const id = query.get('studentId');
        if (!id) return json({ status: 'error', error: 'Student ID is required' }, 400);
        const rows = registrations.filter((r) => r.studentId === id && r.status !== 'Dropped').map(registrationRow);
        return json({ status: 'success', data: rows });
    }
    if (path === '/student-registrations/drop' && method === 'POST') {
        const reg = registrations.find((r) => r.studentId === body.studentId && r.courseId === Number(body.courseId) && r.status !== 'Dropped');
        if (!reg) return json({ status: 'error', error: 'Registration not found' }, 404);
        reg.status = 'Dropped';
        return json({ status: 'success', message: `Dropped ${body.courseCode}` });
    }

    return json({ error: 'Not found' }, 404);
}

export function installMockApi() {
    const realFetch = window.fetch.bind(window);
    window.fetch = async (input, init = {}) => {
        const url = new URL(typeof input === 'string' ? input : input.url, window.location.href);
        const apiIndex = url.pathname.indexOf('/api/');
        if (apiIndex === -1) return realFetch(input, init);
        const path = url.pathname.slice(apiIndex + 4);
        const method = (init.method || 'GET').toUpperCase();
        let body = {};
        try {
            body = init.body ? JSON.parse(init.body) : {};
        } catch (e) {
            body = {};
        }
        await delay(150);
        return handle(method, path, url.searchParams, body);
    };
}

export const demoAccounts = Object.values(DEMO_USERS).map(({ password, user }) => ({ ...user, password }));
