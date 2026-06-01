// ──────────────────────────────────────────
// NAVBAR / PAGE SWITCHING
// ──────────────────────────────────────────
function showPage(targetId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(targetId).classList.add('active');

    document.querySelectorAll('.navbar > div').forEach(t => t.classList.remove('active'));

    const matchedDropdownOption = document.querySelector(`.dropdown [data-target="${targetId}"]`);
    if (matchedDropdownOption) {
        document.getElementById('nav-item').classList.add('active');
    } else {
        const matchedNav = document.querySelector(`.navbar [data-target="${targetId}"]`);
        if (matchedNav) matchedNav.classList.add('active');
    }
}

document.querySelectorAll('.navbar [data-target]').forEach(tab => {
    tab.addEventListener('click', () => showPage(tab.dataset.target));
});
document.querySelectorAll('.dropdown [data-target]').forEach(item => {
    item.addEventListener('click', () => showPage(item.dataset.target));
});


// ──────────────────────────────────────────
// TEACHER POPUP
// ──────────────────────────────────────────
function openPopup() {
    document.getElementById('teacher-name').value = "";
    document.getElementById('teacher-subject').value = "";
    document.getElementById('teacher-batch').value = "";
    document.getElementById('teacher-mail').value = "";
    document.getElementById('teacher-contact').value = "";
    currentRow = null;
    document.getElementById('overlay').classList.add('open');
}

function closePopup() {
    document.getElementById('overlay').classList.remove('open');
    currentRow = null;
}


// ──────────────────────────────────────────
// LOAD TEACHERS FROM DB
// ──────────────────────────────────────────
async function loadTeachers() {
    const res = await fetch('../../PHP/get_teachers.php');
    const teachers = await res.json();
    const tbody = document.getElementById('teacher-info');
    tbody.innerHTML = '';
    teachers.forEach(t => addTeacherRow(t.id, t.name, '', '', t.email, t.phone));
}
loadTeachers();


// ──────────────────────────────────────────
// ADD TEACHER ROW IN TABLE
// ──────────────────────────────────────────
function addTeacherRow(id, name, subject, batch, email, contact) {
    const tbody = document.getElementById('teacher-info');
    const tr = document.createElement('tr');
    tr.dataset.id = id;
    tr.dataset.name = name;
    tr.dataset.email = email;
    tr.dataset.contact = contact;

    tr.innerHTML = `
        <td>${name}</td>
        <td>${subject || '-'}</td>
        <td>${batch || '-'}</td>
        <td><div class="email-cell"><i class="fa-solid fa-envelope"></i><span>${email}</span></div></td>
        <td><div class="phone-cell"><i class="fa-solid fa-phone"></i><span>${contact}</span></div></td>
        <td>
            <button class="edit-btn"><i class="fa-solid fa-pencil"></i></button>
            <button class="del-btn"><i class="fa-solid fa-trash-can"></i></button>
        </td>`;

    tr.querySelector('.edit-btn').addEventListener('click', function () {
        openEdit(name, '', '', email, contact, tr);
    });

    tr.querySelector('.del-btn').addEventListener('click', async function () {
        if (!confirm(`Delete ${name}?`)) return;
        const formData = new FormData();
        formData.append('id', id);
        const res = await fetch('../../PHP/delete_teacher.php', {
            method: 'POST', body: formData
        });
        const data = await res.json();
        if (data.success) {
            tr.remove();
        } else {
            alert(data.error || 'Delete failed');
        }
    });

    tbody.appendChild(tr);
}


// ──────────────────────────────────────────
// ADD / EDIT TEACHER — DB MEIN SAVE
// ──────────────────────────────────────────
let currentRow = null;

async function addTeacher() {
    const name    = document.getElementById('teacher-name').value.trim();
    const subject = document.getElementById('teacher-subject').value.trim();
    const batch   = document.getElementById('teacher-batch').value.trim();
    const email   = document.getElementById('teacher-mail').value.trim();
    const contact = document.getElementById('teacher-contact').value.trim();

    if (!name || !email || !contact) {
        alert('Please fill in Name, Email and Contact.');
        return;
    }

    if (currentRow) {
        // EDIT MODE
        const id = currentRow.dataset.id;
        const formData = new FormData();
        formData.append('id', id);
        formData.append('name', name);
        formData.append('email', email);
        formData.append('phone', contact);

        const res = await fetch('../../PHP/edit_teacher.php', {
            method: 'POST', body: formData
        });
        const data = await res.json();

        if (data.success) {
            currentRow.cells[0].textContent = name;
            currentRow.cells[1].textContent = subject || '-';
            currentRow.cells[2].textContent = batch || '-';
            currentRow.cells[3].querySelector('span').textContent = email;
            currentRow.cells[4].querySelector('span').textContent = contact;
            currentRow.dataset.name    = name;
            currentRow.dataset.email   = email;
            currentRow.dataset.contact = contact;
            currentRow = null;
            closePopup();
        } else {
            alert(data.error || 'Update failed!');
        }
        return;
    }

    // NEW TEACHER
    const formData = new FormData();
    formData.append('name', name);
    formData.append('email', email);
    formData.append('phone', contact);

    const res = await fetch('../../PHP/add_teacher.php', {
        method: 'POST', body: formData
    });
    const data = await res.json();

    if (data.success) {
        addTeacherRow(data.id, name, subject, batch, email, contact);
        closePopup();
    } else {
        alert(data.error || 'Something went wrong!');
    }
}

function openEdit(name, subject, batch, email, contact, row) {
    document.getElementById('teacher-name').value    = name;
    document.getElementById('teacher-subject').value = subject;
    document.getElementById('teacher-batch').value   = batch;
    document.getElementById('teacher-mail').value    = email;
    document.getElementById('teacher-contact').value = contact;
    currentRow = row;
    document.getElementById('overlay').classList.add('open');
}


// ──────────────────────────────────────────
// SCHEDULE POPUP
// ──────────────────────────────────────────
let currentScheduleRow = null;

async function openSchedulePopup() {
    clearScheduleForm();
    currentScheduleRow = null;

    // DB se teachers fetch karke dropdown fill karo
    const res = await fetch('../../PHP/get_teachers.php');
    const teachers = await res.json();

    const select = document.getElementById('course-teacher');
    select.innerHTML = `<option value="" disabled selected hidden>Select Teacher</option>`;
    teachers.forEach(t => {
        const opt = document.createElement('option');
        opt.value = t.id;         // teacher ka DB id value mein
        opt.textContent = t.name; // naam dikhao
        select.appendChild(opt);
    });

    document.getElementById('schedule-overlay').classList.add('open');
}

function closeSchedulePopup() {
    document.getElementById('schedule-overlay').classList.remove('open');
    currentScheduleRow = null;
}

function clearScheduleForm() {
    document.getElementById('batch-select').value   = '';
    document.getElementById('section-select').value = '';
    document.getElementById('day-select').value     = '';
    document.getElementById('inp-start').value      = '';
    document.getElementById('inp-end').value        = '';
    document.getElementById('course-name').value    = '';
    document.getElementById('course-teacher').value = '';
    document.getElementById('aud').value            = '';
}


// ──────────────────────────────────────────
// ADD COURSE — DB MEIN SAVE + TABLE UPDATE
// ──────────────────────────────────────────
async function addCourse() {
    const batch      = document.getElementById('batch-select').value;
    const section    = document.getElementById('section-select').value;
    const day        = document.getElementById('day-select').value;
    const start      = document.getElementById('inp-start').value;
    const end        = document.getElementById('inp-end').value;
    const course     = document.getElementById('course-name').value.trim();
    const teacherSel = document.getElementById('course-teacher');
    const teacher_id = teacherSel.value;
    const teacher    = teacherSel.options[teacherSel.selectedIndex].text;
    const aud        = document.getElementById('aud').value.trim();

    if (!batch || !section || !day || !start || !end || !course || !teacher_id || !aud) {
        alert('Please fill in all fields.');
        return;
    }

    const time = `${start} - ${end}`;

    // Batch name map — value "Batch-F22" → "F22"
    const batchMap = {
        'Batch-F22': 'F22', 'Batch-F23': 'F23',
        'Batch-F24': 'F24', 'Batch-F25': 'F25',
        'Batch-BSBA25': 'BSBA-25'
    };
    const batch_name = batchMap[batch] || batch;

    if (currentScheduleRow) {
        // EDIT MODE — sirf table update karo (DB update baad mein add kar sakte hain)
        currentScheduleRow.cells[0].textContent = day;
        currentScheduleRow.cells[1].textContent = time;
        currentScheduleRow.cells[2].textContent = course;
        currentScheduleRow.cells[3].textContent = teacher;
        currentScheduleRow.cells[4].textContent = aud;

        currentScheduleRow.dataset.batch    = batch;
        currentScheduleRow.dataset.section  = section;
        currentScheduleRow.dataset.day      = day;
        currentScheduleRow.dataset.start    = start;
        currentScheduleRow.dataset.end      = end;
        currentScheduleRow.dataset.course   = course;
        currentScheduleRow.dataset.teacher  = teacher;
        currentScheduleRow.dataset.aud      = aud;

        closeSchedulePopup();
        return;
    }

    // NEW SCHEDULE — DB mein save karo
    const formData = new FormData();
    formData.append('teacher_id', teacher_id);
    formData.append('course',     course);
    formData.append('day',        day);
    formData.append('start_time', start);
    formData.append('end_time',   end);
    formData.append('auditorium', aud);
    formData.append('batch_name', batch_name);
    formData.append('section',    section);

    const res  = await fetch('../../PHP/add_schedule.php', {
        method: 'POST', body: formData
    });
    const data = await res.json();

    if (!data.success) {
        alert(data.error || 'Could not save schedule!');
        return;
    }

    // Specific batch/section tbody mein row add karo
    const tbodyId = `Batch-${batch_name.replace('-','')}-${section}`;
    const specificTbody = document.getElementById(tbodyId);

    const tr = document.createElement('tr');
    tr.innerHTML = `
        <td>${day}</td>
        <td>${time}</td>
        <td>${course}</td>
        <td>${teacher}</td>
        <td>${aud}</td>
        <td>
            <button class="schd-edit-btn"><i class="fa-solid fa-pencil"></i></button>
            <button class="del-btn"><i class="fa-solid fa-trash-can"></i></button>
        </td>`;

    tr.dataset.id      = data.id;
    tr.dataset.batch   = batch;
    tr.dataset.section = section;
    tr.dataset.day     = day;
    tr.dataset.start   = start;
    tr.dataset.end     = end;
    tr.dataset.course  = course;
    tr.dataset.teacher = teacher;
    tr.dataset.aud     = aud;

    tr.querySelector('.schd-edit-btn').addEventListener('click', () => openScheduleEdit(tr));
    tr.querySelector('.del-btn').addEventListener('click', async () => {
        if (!confirm('Delete this schedule?')) return;
        // DB se delete — (delete_schedule.php baad mein bana sakte hain)
        tr.remove();
        // All-schedules se bhi hata do
        if (tr.linkedClone) tr.linkedClone.remove();
    });

    if (specificTbody) {
        specificTbody.appendChild(tr);
        sortTbody(specificTbody);
    }

    // All-schedules tbody mein bhi clone add karo
    const trClone = document.createElement('tr');
    trClone.innerHTML = `
        <td>${batch_name}</td>
        <td>${section}</td>
        <td>${day}</td>
        <td>${time}</td>
        <td>${course}</td>
        <td>${teacher}</td>
        <td>${aud}</td>
        <td>
            <button class="schd-edit-btn"><i class="fa-solid fa-pencil"></i></button>
            <button class="del-btn"><i class="fa-solid fa-trash-can"></i></button>
        </td>`;

    trClone.dataset.id      = data.id;
    trClone.dataset.batch   = batch;
    trClone.dataset.section = section;
    trClone.dataset.day     = day;
    trClone.dataset.start   = start;
    trClone.dataset.end     = end;
    trClone.dataset.course  = course;
    trClone.dataset.teacher = teacher;
    trClone.dataset.aud     = aud;

    tr.linkedClone = trClone;

    trClone.querySelector('.schd-edit-btn').addEventListener('click', () => openScheduleEdit(tr));
    trClone.querySelector('.del-btn').addEventListener('click', () => {
        trClone.remove();
        tr.remove();
    });

    const allTbody = document.getElementById('all-schedules');
    if (allTbody) {
        allTbody.appendChild(trClone);
        sortTbody(allTbody);
    }

    closeSchedulePopup();
}


// ──────────────────────────────────────────
// LOAD SCHEDULES FROM DB ON PAGE LOAD
// ──────────────────────────────────────────
async function loadSchedules() {
    const res = await fetch('../../PHP/get_schedule.php');
    const schedules = await res.json();

    const batchNameMap = {
        'F22': 'Batch-F22', 'F23': 'Batch-F23',
        'F24': 'Batch-F24', 'F25': 'Batch-F25',
        'BSBA-25': 'Batch-BSBA25'
    };

    schedules.forEach(s => {
        const time     = `${s.start_time} - ${s.end_time}`;
        const batchKey = batchNameMap[s.batch_name] || s.batch_name;
        const tbodyId  = `Batch-${s.batch_name.replace('-','')}-${s.section}`;
        const specificTbody = document.getElementById(tbodyId);

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${s.day}</td>
            <td>${time}</td>
            <td>${s.course}</td>
            <td>${s.teacher}</td>
            <td>${s.auditorium}</td>
            <td>
                <button class="schd-edit-btn"><i class="fa-solid fa-pencil"></i></button>
                <button class="del-btn"><i class="fa-solid fa-trash-can"></i></button>
            </td>`;

        tr.dataset.id      = s.id;
        tr.dataset.batch   = batchKey;
        tr.dataset.section = s.section;
        tr.dataset.day     = s.day;
        tr.dataset.start   = s.start_time;
        tr.dataset.end     = s.end_time;
        tr.dataset.course  = s.course;
        tr.dataset.teacher = s.teacher;
        tr.dataset.aud     = s.auditorium;

        tr.querySelector('.schd-edit-btn').addEventListener('click', () => openScheduleEdit(tr));
        tr.querySelector('.del-btn').addEventListener('click', () => {
            tr.remove();
            if (tr.linkedClone) tr.linkedClone.remove();
        });

        if (specificTbody) {
            specificTbody.appendChild(tr);
            sortTbody(specificTbody);
        }

        // All-schedules mein bhi
        const trClone = document.createElement('tr');
        trClone.innerHTML = `
            <td>${s.batch_name}</td>
            <td>${s.section}</td>
            <td>${s.day}</td>
            <td>${time}</td>
            <td>${s.course}</td>
            <td>${s.teacher}</td>
            <td>${s.auditorium}</td>
            <td>
                <button class="schd-edit-btn"><i class="fa-solid fa-pencil"></i></button>
                <button class="del-btn"><i class="fa-solid fa-trash-can"></i></button>
            </td>`;

        tr.linkedClone = trClone;
        trClone.querySelector('.schd-edit-btn').addEventListener('click', () => openScheduleEdit(tr));
        trClone.querySelector('.del-btn').addEventListener('click', () => {
            trClone.remove();
            tr.remove();
        });

        const allTbody = document.getElementById('all-schedules');
        if (allTbody) {
            allTbody.appendChild(trClone);
            sortTbody(allTbody);
        }
    });

    // Auditorium status bhi update karo
    renderRooms(audList, 'aud-grid', schedules);
    renderRooms(labList,  'lab-grid',  schedules);
}
loadSchedules();


// ──────────────────────────────────────────
// SORT TBODY BY TIME
// ──────────────────────────────────────────
const dayOrder = ['Monday','Tuesday','Wednesday','Thursday','Friday'];

function sortTbody(tbody) {
    const rows = Array.from(tbody.querySelectorAll('tr'));
    rows.sort((a, b) => {
        const di = dayOrder.indexOf(a.dataset.day) - dayOrder.indexOf(b.dataset.day);
        if (di !== 0) return di;
        return (a.dataset.start || '').localeCompare(b.dataset.start || '');
    });
    rows.forEach(r => tbody.appendChild(r));
}


// ──────────────────────────────────────────
// EDIT SCHEDULE
// ──────────────────────────────────────────
function openScheduleEdit(row) {
    document.getElementById('batch-select').value   = row.dataset.batch;
    document.getElementById('section-select').value = row.dataset.section;
    document.getElementById('day-select').value     = row.dataset.day;
    document.getElementById('inp-start').value      = row.dataset.start;
    document.getElementById('inp-end').value        = row.dataset.end;
    document.getElementById('course-name').value    = row.dataset.course;
    document.getElementById('course-teacher').value = row.dataset.teacher;
    document.getElementById('aud').value            = row.dataset.aud;
    currentScheduleRow = row;
    document.getElementById('schedule-overlay').classList.add('open');
}


async function loadRequests() {
    const container = document.querySelector('.request-block');
    container.querySelectorAll('.request').forEach(r => r.remove());

    const res = await fetch('../../PHP/get_requests.php', {
        credentials: 'include'
    });
    const requests = await res.json();

    const pending = requests.filter(r => r.status === 'pending');

    if (pending.length === 0) {
        container.insertAdjacentHTML('beforeend',
            '<p style="color:#aaa; font-style:italic; padding:12px 0;">No pending requests.</p>'
        );
        return;
    }

    const typeLabels = {
        cancel: '✖ Cancelled',
        cancel_class: '✖ Cancelled',
        leave: '🏖 Leave',
        makeup: '🔄 Makeup'
    };
    const typeColors = {
        cancel: '#c0392b',
        cancel_class: '#c0392b',
        leave: '#b37700',
        makeup: '#0f7b72'
    };

    pending.forEach(req => {
        container.insertAdjacentHTML('beforeend', `
            <div class="request" data-id="${req.id}">
                <h4>${req.course}</h4>
                <h6>${req.teacher_name}</h6>
                <p>📧 ${req.teacher_email}</p>
                <p>📅 Date: ${req.date}</p>
                <p style="color:${typeColors[req.type]}">${typeLabels[req.type] || req.type}</p>
                <p>📝 ${req.reason}</p>
                <p style="font-size:12px; color:#888;">Submitted: ${req.submitted_at}</p>
                <div style="display:flex; gap:8px; margin-top:10px;">
                    <button class="app-req-btn" onclick="respondRequest(${req.id}, 'approved')">✔ Approve</button>
                    <button class="rej-req-btn" onclick="respondRequest(${req.id}, 'rejected')">✘ Reject</button>
                </div>
            </div>`);
    });
}
loadRequests();

async function respondRequest(id, status) {
    const formData = new FormData();
    formData.append('id', id);
    formData.append('status', status);

    const res = await fetch('../../PHP/respond_request.php', {
        method: 'POST',
        credentials: 'include',
        body: formData
    });
    const data = await res.json();

    if (data.success) {
        document.querySelector(`.request[data-id="${id}"]`).remove();
        alert(`Request ${status} successfully.`);
    } else {
        alert('Error: ' + (data.error || 'Something went wrong'));
    }
}