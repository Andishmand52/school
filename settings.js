// سیستم تنظیمات
class SettingsSystem {
constructor() {
this.settings = {};
this.init();
}
init() {
this.loadSettings();
this.setupEventListeners();
this.updateDataStats();
this.setupBackButton();
}
loadSettings() {
// بارگذاری تنظیمات ذخیره شده
const savedSettings = localStorage.getItem('burger_lisesi_settings');
if (savedSettings) {
this.settings = JSON.parse(savedSettings);
this.applySettingsToForm();
}
// بارگذاری اطلاعات پشتیبان
const backupInfo = localStorage.getItem('last_backup_info');
if (backupInfo) {
document.getElementById('last-backup').textContent = backupInfo;
}
}
applySettingsToForm() {
// مدرسه
if (this.settings.schoolName) {
document.getElementById('school-name').value = this.settings.schoolName;
}
if (this.settings.schoolAddress) {
document.getElementById('school-address').value = this.settings.schoolAddress;
}
if (this.settings.schoolPhone) {
document.getElementById('school-phone').value = this.settings.schoolPhone;
}
if (this.settings.principalName) {
document.getElementById('principal-name').value = this.settings.principalName;
}
// تحصیلی
if (this.settings.minAttendance !== undefined) {
document.getElementById('min-attendance').value = this.settings.minAttendance;
}
if (this.settings.passingGrade !== undefined) {
document.getElementById('passing-grade').value = this.settings.passingGrade;
}
if (this.settings.schoolYear) {
document.getElementById('school-year').value = this.settings.schoolYear;
}
if (this.settings.maxAbsence !== undefined) {
document.getElementById('max-absence').value = this.settings.maxAbsence;
}
// سیستم
if (this.settings.autoSave !== undefined) {
document.getElementById('auto-save').checked = this.settings.autoSave;
}
if (this.settings.notifications !== undefined) {
document.getElementById('notifications').checked = this.settings.notifications;
}
if (this.settings.backupReminder !== undefined) {
document.getElementById('backup-reminder').checked = this.settings.backupReminder;
}
if (this.settings.theme) {
document.getElementById('theme').value = this.settings.theme;
}
}
setupEventListeners() {
// ذخیره تنظیمات
document.getElementById('save-settings').addEventListener('click', () => {
this.saveSettings();
});
// خروجی کامل
document.getElementById('export-all').addEventListener('click', () => {
this.exportAllData();
});
// ورودی داده
document.getElementById('import-data').addEventListener('click', () => {
this.importData();
});
// پاک کردن داده‌ها
document.getElementById('clear-data').addEventListener('click', () => {
this.showClearConfirmation();
});
// تایید پاک کردن
document.getElementById('confirm-clear').addEventListener('click', () => {
this.clearAllData();
});
// لغو پاک کردن
document.getElementById('cancel-clear').addEventListener('click', () => {
this.closeClearModal();
});
// بستن مودال
document.querySelector('.close-btn').addEventListener('click', () => {
this.closeClearModal();
});
// تغییر تم
document.getElementById('theme').addEventListener('change', (e) => {
this.applyTheme(e.target.value);
});
}
setupBackButton() {
document.getElementById('back-to-main').addEventListener('click', () => {
window.location.href = 'index.html';
});
}
saveSettings() {
// جمع‌آوری تنظیمات از فرم
this.settings = {
schoolName: document.getElementById('school-name').value,
schoolAddress: document.getElementById('school-address').value,
schoolPhone: document.getElementById('school-phone').value,
principalName: document.getElementById('principal-name').value,
minAttendance: parseInt(document.getElementById('min-attendance').value),
passingGrade: parseInt(document.getElementById('passing-grade').value),
schoolYear: document.getElementById('school-year').value,
maxAbsence: parseInt(document.getElementById('max-absence').value),
autoSave: document.getElementById('auto-save').checked,
notifications: document.getElementById('notifications').checked,
backupReminder: document.getElementById('backup-reminder').checked,
theme: document.getElementById('theme').value,
lastModified: new Date().toISOString()
};
// ذخیره در localStorage
localStorage.setItem('burger_lisesi_settings', JSON.stringify(this.settings));
// اعمال تم
this.applyTheme(this.settings.theme);
this.showNotification('تنظیمات با موفقیت ذخیره شد', 'success');
}
applyTheme(theme) {
// حذف کلاس‌های تم قبلی
document.body.classList.remove('theme-green', 'theme-purple', 'theme-dark');
// اضافه کردن تم جدید
if (theme !== 'default') {
document.body.classList.add(`theme-${theme}`);
}
}
updateDataStats() {
// تعداد شاگردان
const students = localStorage.getItem('burger_lisesi_students');
const studentsCount = students ? JSON.parse(students).length : 0;
document.getElementById('students-count').textContent = studentsCount;
// تعداد سوابق حضور
const attendance = localStorage.getItem('burger_lisesi_attendance');
const attendanceCount = attendance ? JSON.parse(attendance).length : 0;
document.getElementById('attendance-count').textContent = attendanceCount;
// حجم ذخیره
let totalSize = 0;
if (students) totalSize += students.length;
if (attendance) totalSize += attendance.length;
const settingsData = localStorage.getItem('burger_lisesi_settings');
if (settingsData) totalSize += settingsData.length;
const sizeKB = (totalSize / 1024).toFixed(2);
document.getElementById('storage-size').textContent = `${sizeKB} KB`;
}
exportAllData() {
const allData = {
students: JSON.parse(localStorage.getItem('burger_lisesi_students') || '[]'),
attendance: JSON.parse(localStorage.getItem('burger_lisesi_attendance') || '[]'),
settings: JSON.parse(localStorage.getItem('burger_lisesi_settings') || '{}'),
exportDate: new Date().toISOString(),
system: 'لیسه ذکور برگر - سیستم مدیریت شاگردان'
};
const dataStr = JSON.stringify(allData, null, 2);
const blob = new Blob([dataStr], { type: 'application/json' });
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = `لیسه-برگر-داده-کامل-${new Date().toISOString().split('T')[0]}.json`;
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
URL.revokeObjectURL(url);
// ذخیره اطلاعات پشتیبان
const backupTime = new Date().toLocaleString('fa-IR');
localStorage.setItem('last_backup_info', backupTime);
document.getElementById('last-backup').textContent = backupTime;
this.showNotification('تمامی داده‌ها با موفقیت صادر شدند', 'success');
}
importData() {
const input = document.createElement('input');
input.type = 'file';
input.accept = '.json';
input.onchange = (e) => {
const file = e.target.files[0];
if (!file) return;
const reader = new FileReader();
reader.onload = (event) => {
try {
const importedData = JSON.parse(event.target.result);
if (confirm('آیا می‌خواهید داده‌ها را وارد کنید؟ داده‌های فعلی حفظ خواهند شد.')) {
// وارد کردن شاگردان
if (importedData.students && Array.isArray(importedData.students)) {
const currentStudents = JSON.parse(localStorage.getItem('burger_lisesi_students') || '[]');
const mergedStudents = [...currentStudents, ...importedData.students];
localStorage.setItem('burger_lisesi_students', JSON.stringify(mergedStudents));
}
// وارد کردن حضور و غیاب
if (importedData.attendance && Array.isArray(importedData.attendance)) {
const currentAttendance = JSON.parse(localStorage.getItem('burger_lisesi_attendance') || '[]');
const mergedAttendance = [...currentAttendance, ...importedData.attendance];
localStorage.setItem('burger_lisesi_attendance', JSON.stringify(mergedAttendance));
}
// وارد کردن تنظیمات
if (importedData.settings && typeof importedData.settings === 'object') {
localStorage.setItem('burger_lisesi_settings', JSON.stringify(importedData.settings));
this.loadSettings();
}
this.updateDataStats();
this.showNotification('داده‌ها با موفقیت وارد شدند', 'success');
}
} catch (error) {
this.showNotification('خطا در خواندن فایل', 'error');
}
};
reader.readAsText(file);
};
input.click();
}
showClearConfirmation() {
document.getElementById('confirm-clear-modal').classList.add('show');
}
closeClearModal() {
document.getElementById('confirm-clear-modal').classList.remove('show');
}
clearAllData() {
// پاک کردن تمام داده‌ها
localStorage.removeItem('burger_lisesi_students');
localStorage.removeItem('burger_lisesi_attendance');
localStorage.removeItem('burger_lisesi_settings');
localStorage.removeItem('last_backup_info');
// ریست کردن فرم
document.getElementById('school-name').value = 'لیسه ذکور برگر';
document.getElementById('school-address').value = 'کابل، چهلستون، لیسه ذکور برگر';
document.getElementById('school-phone').value = '۰۷۷۰۰۰۰۰۰۰';
document.getElementById('principal-name').value = '';
document.getElementById('min-attendance').value = 75;
document.getElementById('passing-grade').value = 40;
document.getElementById('school-year').value = '۱۴۰۳-۱۴۰۴';
document.getElementById('max-absence').value = 10;
document.getElementById('auto-save').checked = true;
document.getElementById('notifications').checked = true;
document.getElementById('backup-reminder').checked = false;
document.getElementById('theme').value = 'default';
// آپدیت آمار
this.updateDataStats();
// بستن مودال
this.closeClearModal();
// اعمال تم پیش‌فرض
this.applyTheme('default');
this.showNotification('تمامی داده‌ها پاک شدند', 'warning');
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
window.settingsSystem = new SettingsSystem();
});