// سیستم حضور و غیاب
class AttendanceSystem {
constructor() {
this.students = [];
this.attendanceRecords = [];
this.currentStudentId = null;
this.init();
}
init() {
this.loadData();
this.setupEventListeners();
this.setupDate();
}
loadData() {
// بارگذاری شاگردان
const savedStudents = localStorage.getItem('burger_lisesi_students');
if (savedStudents) {
this.students = JSON.parse(savedStudents);
}
// بارگذاری سوابق حضور
const savedAttendance = localStorage.getItem('burger_lisesi_attendance');
if (savedAttendance) {
this.attendanceRecords = JSON.parse(savedAttendance);
}
}
setupEventListeners() {
// بازگشت به صفحه اصلی
document.getElementById('back-to-main').addEventListener('click', () => {
window.location.href = 'index.html';
});
// بارگذاری شاگردان
document.getElementById('load-students').addEventListener('click', () => {
this.loadClassStudents();
});
// ذخیره حضور
document.getElementById('save-attendance').addEventListener('click', () => {
this.saveAllAttendance();
});
// دکمه‌های گروهی
document.getElementById('mark-all-present').addEventListener('click', () => {
this.markAll('present');
});
document.getElementById('mark-all-absent').addEventListener('click', () => {
this.markAll('absent');
});
document.getElementById('mark-all-late').addEventListener('click', () => {
this.markAll('late');
});
document.getElementById('clear-all').addEventListener('click', () => {
this.clearAll();
});
// تغییر صنف
document.getElementById('attendance-class').addEventListener('change', () => {
this.loadClassStudents();
});
// بستن مودال
document.querySelector('.close-btn').addEventListener('click', () => {
this.closeDetailModal();
});
document.getElementById('cancel-detail').addEventListener('click', () => {
this.closeDetailModal();
});
// ذخیره جزئیات
document.getElementById('save-detail').addEventListener('click', () => {
this.saveStudentAttendance();
});
}
setupDate() {
const today = new Date();
const dateInput = document.getElementById('attendance-date');
dateInput.value = today.toISOString().split('T')[0];
dateInput.min = '2024-01-01';
dateInput.max = '2024-12-31';
}
loadClassStudents() {
const selectedClass = document.getElementById('attendance-class').value;
const date = document.getElementById('attendance-date').value;
const period = document.getElementById('attendance-period').value;
let filteredStudents = this.students;
if (selectedClass) {
filteredStudents = filteredStudents.filter(student => student.class === selectedClass);
}
this.renderAttendanceList(filteredStudents, date, period);
this.updateStats();
}
renderAttendanceList(students, date, period) {
const tbody = document.getElementById('attendance-list');
if (students.length === 0) {
tbody.innerHTML = `
<tr>
<td colspan="8" class="text-center">
<i class="fas fa-user-slash"></i>
هیچ شاگردی یافت نشد
</td>
</tr>
`;
return;
}
tbody.innerHTML = students.map((student, index) => {
// پیدا کردن سابقه حضور برای این تاریخ
const existingRecord = this.attendanceRecords.find(record =>
record.studentId === student.id &&
record.date === date &&
record.period === period
);
const status = existingRecord?.status || 'present';
const time = existingRecord?.time || '08:00';
const lateMinutes = existingRecord?.lateMinutes || 0;
const notes = existingRecord?.notes || '';
return `
<tr data-student-id="${student.id}">
<td>${index + 1}</td>
<td>
<strong>${student.firstName} ${student.lastName}</strong><br>
<small>${student.fatherName}</small>
</td>
<td>
<span class="badge badge-info">صنف ${student.class}</span>
</td>
<td>
<select class="attendance-status" data-student-id="${student.id}">
<option value="present" ${status === 'present' ? 'selected' : ''}>حاضر</option>
<option value="absent" ${status === 'absent' ? 'selected' : ''}>غایب</option>
<option value="late" ${status === 'late' ? 'selected' : ''}>تأخیر</option>
<option value="excused" ${status === 'excused' ? 'selected' : ''}>معذور</option>
</select>
</td>
<td>
<input type="time" class="attendance-time" value="${time}"
data-student-id="${student.id}" ${status === 'absent' ? 'disabled' : ''}>
</td>
<td>
<input type="number" class="late-minutes" value="${lateMinutes}"
data-student-id="${student.id}" min="0" ${status === 'absent' ? 'disabled' : ''}>
</td>
<td>
<input type="text" class="attendance-notes" value="${notes}"
data-student-id="${student.id}" placeholder="یادداشت...">
</td>
<td>
<button class="btn-icon detail-btn" data-student-id="${student.id}"
title="جزئیات">
<i class="fas fa-edit"></i>
</button>
</td>
</tr>
`;
}).join('');
// اضافه کردن event listeners جدید
this.setupRowEventListeners();
}
setupRowEventListeners() {
// تغییر وضعیت
document.querySelectorAll('.attendance-status').forEach(select => {
select.addEventListener('change', (e) => {
const studentId = e.target.dataset.studentId;
const status = e.target.value;
const row = e.target.closest('tr');
// فعال/غیرفعال کردن فیلدها بر اساس وضعیت
const timeInput = row.querySelector('.attendance-time');
const lateInput = row.querySelector('.late-minutes');
if (status === 'absent') {
timeInput.disabled = true;
lateInput.disabled = true;
} else {
timeInput.disabled = false;
lateInput.disabled = false;
}
this.updateStats();
});
});
// دکمه جزئیات
document.querySelectorAll('.detail-btn').forEach(btn => {
btn.addEventListener('click', (e) => {
const studentId = e.target.closest('.detail-btn').dataset.studentId;
this.openDetailModal(studentId);
});
});
}
updateStats() {
const rows = document.querySelectorAll('#attendance-list tr');
let present = 0, absent = 0, late = 0, excused = 0;
rows.forEach(row => {
const statusSelect = row.querySelector('.attendance-status');
if (statusSelect) {
const status = statusSelect.value;
if (status === 'present') present++;
else if (status === 'absent') absent++;
else if (status === 'late') late++;
else if (status === 'excused') excused++;
}
});
const total = rows.length;
const percentage = total > 0 ? Math.round((present / total) * 100) : 0;
document.getElementById('total-present').textContent = present;
document.getElementById('total-absent').textContent = absent;
document.getElementById('total-late').textContent = late;
document.getElementById('attendance-percentage').textContent = `${percentage}%`;
}
markAll(status) {
document.querySelectorAll('.attendance-status').forEach(select => {
select.value = status;
// فعال/غیرفعال کردن فیلدها
const row = select.closest('tr');
const timeInput = row.querySelector('.attendance-time');
const lateInput = row.querySelector('.late-minutes');
if (status === 'absent') {
timeInput.disabled = true;
lateInput.disabled = true;
} else {
timeInput.disabled = false;
lateInput.disabled = false;
}
});
this.updateStats();
}
clearAll() {
document.querySelectorAll('.attendance-status').forEach(select => {
select.value = 'present';
});
document.querySelectorAll('.attendance-time').forEach(input => {
input.value = '08:00';
input.disabled = false;
});
document.querySelectorAll('.late-minutes').forEach(input => {
input.value = '0';
input.disabled = false;
});
document.querySelectorAll('.attendance-notes').forEach(input => {
input.value = '';
});
this.updateStats();
}
openDetailModal(studentId) {
this.currentStudentId = studentId;
// پیدا کردن دانش‌آموز
const student = this.students.find(s => s.id === studentId);
if (!student) return;
// پر کردن اطلاعات
document.getElementById('detail-student-name').textContent =
`${student.firstName} ${student.lastName}`;
document.getElementById('detail-student-class').textContent =
`صنف ${student.class}`;
// پیدا کردن سابقه
const date = document.getElementById('attendance-date').value;
const period = document.getElementById('attendance-period').value;
const existingRecord = this.attendanceRecords.find(record =>
record.studentId === studentId &&
record.date === date &&
record.period === period
);
if (existingRecord) {
document.getElementById('detail-status').value = existingRecord.status;
document.getElementById('detail-time').value = existingRecord.time;
document.getElementById('detail-late-minutes').value = existingRecord.lateMinutes;
document.getElementById('detail-notes').value = existingRecord.notes || '';
} else {
document.getElementById('detail-status').value = 'present';
document.getElementById('detail-time').value = '08:00';
document.getElementById('detail-late-minutes').value = '0';
document.getElementById('detail-notes').value = '';
}
// نمایش مودال
document.getElementById('attendance-detail-modal').classList.add('show');
}
closeDetailModal() {
document.getElementById('attendance-detail-modal').classList.remove('show');
this.currentStudentId = null;
}
saveStudentAttendance() {
if (!this.currentStudentId) return;
const date = document.getElementById('attendance-date').value;
const period = document.getElementById('attendance-period').value;
const record = {
studentId: this.currentStudentId,
date: date,
period: period,
status: document.getElementById('detail-status').value,
time: document.getElementById('detail-time').value,
lateMinutes: parseInt(document.getElementById('detail-late-minutes').value) || 0,
notes: document.getElementById('detail-notes').value.trim(),
recordedAt: new Date().toISOString()
};
// حذف رکورد قبلی
this.attendanceRecords = this.attendanceRecords.filter(r =>
!(r.studentId === record.studentId && r.date === record.date && r.period === record.period)
);
// اضافه کردن رکورد جدید
this.attendanceRecords.push(record);
// آپدیت ردیف جدول
this.updateTableRow(record);
this.closeDetailModal();
this.updateStats();
this.showNotification('اطلاعات حضور ذخیره شد', 'success');
}
updateTableRow(record) {
const row = document.querySelector(`tr[data-student-id="${record.studentId}"]`);
if (!row) return;
row.querySelector('.attendance-status').value = record.status;
row.querySelector('.attendance-time').value = record.time;
row.querySelector('.late-minutes').value = record.lateMinutes;
row.querySelector('.attendance-notes').value = record.notes;
// فعال/غیرفعال کردن فیلدها
const timeInput = row.querySelector('.attendance-time');
const lateInput = row.querySelector('.late-minutes');
if (record.status === 'absent') {
timeInput.disabled = true;
lateInput.disabled = true;
} else {
timeInput.disabled = false;
lateInput.disabled = false;
}
}
saveAllAttendance() {
const date = document.getElementById('attendance-date').value;
const period = document.getElementById('attendance-period').value;
// جمع‌آوری داده‌ها از جدول
const rows = document.querySelectorAll('#attendance-list tr');
let savedCount = 0;
rows.forEach(row => {
const studentId = row.dataset.studentId;
if (!studentId) return;
const status = row.querySelector('.attendance-status').value;
const time = row.querySelector('.attendance-time').value;
const lateMinutes = parseInt(row.querySelector('.late-minutes').value) || 0;
const notes = row.querySelector('.attendance-notes').value.trim();
const record = {
studentId: studentId,
date: date,
period: period,
status: status,
time: time,
lateMinutes: lateMinutes,
notes: notes,
recordedAt: new Date().toISOString()
};
// حذف رکورد قبلی
this.attendanceRecords = this.attendanceRecords.filter(r =>
!(r.studentId === record.studentId && r.date === record.date && r.period === record.period)
);
// اضافه کردن رکورد جدید
this.attendanceRecords.push(record);
savedCount++;
});
// ذخیره در localStorage
localStorage.setItem('burger_lisesi_attendance', JSON.stringify(this.attendanceRecords));
this.showNotification(`${savedCount} رکورد حضور ذخیره شد`, 'success');
}
showNotification(message, type = 'info') {
const notification = document.createElement('div');
notification.className = `notification ${type}`;
notification.innerHTML = `
<i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
<span>${message}</span>
`;
document.body.appendChild(notification);
setTimeout(() => notification.classList.add('show'), 10);
setTimeout(() => {
notification.classList.remove('show');
setTimeout(() => {
if (notification.parentNode) {
notification.parentNode.removeChild(notification);
}
}, 300);
}, 3000);
}
}
// راه‌اندازی سیستم
document.addEventListener('DOMContentLoaded', () => {
window.attendanceSystem = new AttendanceSystem();
});