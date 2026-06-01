
// ── Day accordion ──
function toggleDay(header) {
    const body = header.nextElementSibling;
    const icon = header.querySelector('.day-toggle');
    const isOpen = !body.classList.contains('collapsed');
    body.classList.toggle('collapsed', isOpen);
    icon.classList.toggle('open', !isOpen);
}

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const PHP_BASE = '../../PHP/';

async function populateCourseDropdown() {
    const courseSelect = document.getElementById('req-course');
    if (!courseSelect) return;
    courseSelect.innerHTML = '<option value="">Loading...</option>';

    try {
        const res = await fetch(PHP_BASE + 'get_teacher_courses.php', {
            credentials: 'include'
        });
        const courses = await res.json();

        courseSelect.innerHTML = '<option value="" disabled selected hidden>Select your class</option>';

        if (!Array.isArray(courses) || courses.length === 0) {
            courseSelect.innerHTML = '<option value="">No courses found</option>';
            return;
        }

        courses.forEach(s => {
            const opt = document.createElement('option');
            opt.value = s.course;
            opt.textContent = `${s.course} (${s.batch} ${s.section})`;
            opt.dataset.scheduleId = s.id;
            courseSelect.appendChild(opt);
        });
    } catch (err) {
        console.error('Courses load error:', err);
        courseSelect.innerHTML = '<option value="">Error loading courses</option>';
    }
}

async function loadAllTeacherNotifications() {
    const res = await fetch(PHP_BASE + 'get_requests.php', { credentials: 'include' });
    const all = await res.json();
    if (!Array.isArray(all)) return;

    const teacherId = sessionStorage.getItem('teacher_id');
    if (!teacherId) return;

    const typeLabels = {
        cancel: 'Class Cancellation',
        cancel_class: 'Class Cancellation',
        leave: 'Leave Request',
        makeup: 'Makeup Class'
    };
    const iconMap = {
        cancel: 'fa-circle-xmark',
        cancel_class: 'fa-circle-xmark',
        leave: 'fa-calendar-minus',
        makeup: 'fa-rotate-right'
    };

    const mine = all
        .filter(r => String(r.teacher_id) === String(teacherId))
        .sort((a, b) => new Date(b.submitted_at || 0) - new Date(a.submitted_at || 0));

    notifications.length = 0;
    notifCount = 0;
    const badge = document.getElementById('notif-badge');
    if (badge) {
        badge.textContent = '0';
        badge.classList.remove('show');
    }

    mine.forEach(r => {
        notifications.push({
            type: typeLabels[r.type] || r.type,
            icon: iconMap[r.type] || 'fa-bell',
            course: r.course,
            date: r.date,
            status: r.status
        });
    });

    notifCount = mine.filter(r => r.status === 'pending').length;
    if (notifCount > 0 && badge) {
        badge.textContent = notifCount;
        badge.classList.add('show');
    }
    renderNotifications();
}

function loadSchedule() {
    const schedules = JSON.parse(localStorage.getItem('ibit-schedules')) || [];

    days.forEach(day => {
        const tbody = document.getElementById(`tbody-${day}`);
        if (!tbody) return;

        tbody.innerHTML = '';

        const dayRows = schedules
            .filter(s => s.day === day)
            .sort((a, b) => a.start.localeCompare(b.start));

        if (dayRows.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align:center;
                        color:var(--muted); padding:20px; font-style:italic;">
                        No classes scheduled
                    </td>
                </tr>`;
            return;
        }
        const grouped = {};
        dayRows.forEach(s => {
            if (!grouped[s.teacher]) {
                grouped[s.teacher] = {
                    teacher: s.teacher,
                    course: s.course,
                    email: s.email || `${s.teacher.split(' ').pop().toLowerCase()}@ibit.edu.pk`,
                    lectures: []
                };
            }
            grouped[s.teacher].lectures.push({
                time: s.time,
                aud: s.aud,
                batch: s.batch,
                section: s.section
            });
        });

        Object.values(grouped).forEach(t => {
            const initials = t.teacher.trim().split(' ')
                .filter(Boolean).slice(0, 2)
                .map(w => w[0].toUpperCase()).join('');

            const batchBadges = t.lectures.map(l =>
                `<span class="lbatch">${l.batch} ${l.section}</span>`
            ).join('');

            const lectureItems = t.lectures.map(l =>
                `<div class="lecture-item">
                    <span class="ltime">${l.time}</span> — ${l.aud}
                </div>`
            ).join('');

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>
                    <div class="teacher-cell">
                        <div class="t-avatar">${initials}</div>
                        <span class="t-name">${t.teacher}</span>
                    </div>
                </td>
                <td>${t.course}</td>
                <td>
                    <div class="email-cell">
                        <i class="fa-solid fa-envelope"></i> ${t.email}
                    </div>
                </td>
                <td>${batchBadges}</td>
                <td>${lectureItems}</td>
            `;
            tbody.appendChild(tr);
        });
    });
}

loadSchedule();
populateCourseDropdown();

let currentType = 'cancel';

function closeRequest() {
    const el = document.getElementById('request-overlay');
    if (el) el.classList.remove('open');
}

const typeMap = { cancel: 'cancel_class', leave: 'leave', makeup: 'makeup' };

function openRequest(type) {
    setType(typeMap[type] || type);
    const el = document.getElementById('request-overlay');
    if (el) el.classList.add('open');
}

function setType(type) {
    currentType = type;

    const pillKey = type === 'cancel_class' ? 'cancel' : type;

    ['cancel', 'leave', 'makeup'].forEach(t => {
        const pill = document.getElementById(`pill-${t}`);
        if (pill) pill.className = 'type-pill';
    });
    const activePill = document.getElementById(`pill-${pillKey}`);
    if (activePill) activePill.classList.add(`active-${pillKey}`);

    const isMakeup = type === 'makeup';
    const mt = document.getElementById('makeup-time-group');
    const mv = document.getElementById('makeup-venue-group');
    if (mt) mt.style.display = isMakeup ? 'block' : 'none';
    if (mv) mv.style.display = isMakeup ? 'block' : 'none';

    const titles = {
        cancel_class: 'Cancel a Class',
        leave: 'Apply for Leave',
        makeup: 'Schedule Makeup Class'
    };
    const subs = {
        cancel_class: 'Request to cancel an upcoming class',
        leave: 'Submit a leave application to admin',
        makeup: 'Propose a makeup session for a missed class'
    };
    const titleEl = document.getElementById('modal-title');
    const subEl = document.getElementById('modal-subtitle');
    if (titleEl) titleEl.textContent = titles[type] || '';
    if (subEl) subEl.textContent = subs[type] || '';
}

async function submitRequest() {
    const courseSelect = document.getElementById('req-course');
    const course = courseSelect ? courseSelect.value : '';
    const date = document.getElementById('req-date') ? document.getElementById('req-date').value : '';
    const reasonEl = document.getElementById('req-reason');
    const reason = reasonEl ? reasonEl.value.trim() : '';
    const selectedOption = courseSelect ? courseSelect.options[courseSelect.selectedIndex] : null;
    const selectedScheduleId = selectedOption && selectedOption.dataset ? selectedOption.dataset.scheduleId || '' : '';

    if (!course || !date || !reason) {
        alert('Please fill in all required fields.');
        return;
    }

    const formData = new FormData();
    const typeForDb = currentType === 'cancel_class' ? 'cancel' : currentType;
    formData.append('type', typeForDb);
    formData.append('course', course);
    formData.append('date', date);
    formData.append('reason', reason);
    if (selectedScheduleId) formData.append('schedule_id', selectedScheduleId);

    try {
        const res = await fetch(PHP_BASE + 'submitrequest.php', {
            method: 'POST',
            credentials: 'include',
            body: formData
        });
        const raw = await res.text();
        let data;
        try {
            data = JSON.parse(raw);
        } catch (e) {
            console.error('Non-JSON response:', raw);
            alert('Server error — check PHP logs or database connection.');
            return;
        }

        if (data.success) {
            closeRequest();
            clearForm();
            const rd = document.getElementById('req-date');
            if (rd) rd.valueAsDate = new Date();
            await loadAllTeacherNotifications();
            showToast('Request submitted! Awaiting admin review.');
        } else {
            alert(data.error || 'Request submit failed');
        }
    } catch (err) {
        console.error(err);
        alert('Network/server error while submitting request');
    }
}

function clearForm() {
    const course = document.getElementById('req-course');
    if (course) course.selectedIndex = 0;
    const rd = document.getElementById('req-date');
    if (rd) rd.value = '';
    const rs = document.getElementById('req-start');
    if (rs) rs.value = '';
    const re = document.getElementById('req-end');
    if (re) re.value = '';
    const rv = document.getElementById('req-venue');
    if (rv) rv.value = '';
    const rr = document.getElementById('req-reason');
    if (rr) rr.value = '';
}

let notifCount = 0;
const notifications = [];

function addNotification(type, icon, course, date, status) {
    notifications.unshift({ type, icon, course, date, status });
    if (status === 'pending') {
        notifCount++;
        const badge = document.getElementById('notif-badge');
        if (badge) {
            badge.textContent = notifCount;
            badge.classList.add('show');
        }
    }
    renderNotifications();
}

function renderNotifications() {
    const list = document.getElementById('notif-list');
    if (!list) return;
    if (notifications.length === 0) {
        list.innerHTML = '<div class="notif-empty">No notifications yet</div>';
        return;
    }
    list.innerHTML = notifications.map(n => `
      <div class="notif-item">
        <div class="notif-icon ${n.status}">
          <i class="fa-solid ${n.icon}"></i>
        </div>
        <div class="notif-text">
          <strong>${n.type}</strong>
          ${n.course} &nbsp;·&nbsp; ${n.date}
          <div class="notif-time">${n.status === 'pending'
            ? '⏳ Awaiting admin review'
            : n.status === 'approved'
                ? '✅ Approved'
                : '❌ Rejected'}</div>
        </div>
      </div>
    `).join('');
}

function toggleNotifPanel() {
    const panel = document.getElementById('notif-panel');
    if (!panel) return;
    panel.classList.toggle('open');
    if (panel.classList.contains('open')) {
        notifCount = 0;
        const badge = document.getElementById('notif-badge');
        if (badge) badge.classList.remove('show');
    }
}

document.addEventListener('click', function (e) {
    const panel = document.getElementById('notif-panel');
    const btn = document.querySelector('.notif-btn');
    if (panel && btn && !panel.contains(e.target) && !btn.contains(e.target)) {
        panel.classList.remove('open');
    }
});

const ro = document.getElementById('request-overlay');
if (ro) {
    ro.addEventListener('click', function (e) {
        if (e.target === this) closeRequest();
    });
}

function showToast(msg) {
    const toast = document.getElementById('toast');
    const tm = document.getElementById('toast-msg');
    if (tm) tm.textContent = msg;
    if (toast) {
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3500);
    }
}

const reqDate = document.getElementById('req-date');
if (reqDate) reqDate.valueAsDate = new Date();

if (typeof window !== 'undefined') {
    window.addEventListener('DOMContentLoaded', () => {
        loadAllTeacherNotifications().catch(err => console.error(err));
    });
}
