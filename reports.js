// سیستم گزارش‌گیری
class ReportSystem {
constructor() {
this.students = [];
this.attendanceRecords = [];
this.charts = {};
this.init();
}
init() {
this.loadData();
this.setupEventListeners();
this.generateReport();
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
// چاپ گزارش
document.getElementById('print-report').addEventListener('click', () => {
window.print();
});
// تولید گزارش
document.getElementById('generate-report').addEventListener('click', () => {
this.generateReport();
});
// تغییر نوع گزارش
document.getElementById('report-type').addEventListener('change', () => {
this.generateReport();
});
}
generateReport() {
this.updateSummary();
this.generateCharts();
this.generateTable();
}
updateSummary() {
const totalStudents = this.students.length;
// توزیع صنف‌ها
const classDistribution = {};
this.students.forEach(student => {
classDistribution[student.class] = (classDistribution[student.class] || 0) + 1;
});
let largestClass = '-';
let smallestClass = '-';
if (Object.keys(classDistribution).length > 0) {
largestClass = Object.keys(classDistribution).reduce((a, b) =>
classDistribution[a] > classDistribution[b] ? a : b
);
smallestClass = Object.keys(classDistribution).reduce((a, b) =>
classDistribution[a] < classDistribution[b] ? a : b
);
}
// آمار نمرات
const grades = this.students.map(s => s.totalGrade).filter(g => g != null);
const avgGrade = grades.length > 0 ?
(grades.reduce((a, b) => a + b, 0) / grades.length).toFixed(1) : 0;
const maxGrade = grades.length > 0 ? Math.max(...grades) : 0;
const minGrade = grades.length > 0 ? Math.min(...grades) : 0;
// آمار حضور
const attendances = this.students.map(s => s.attendance).filter(a => a != null);
const avgAttendance = attendances.length > 0 ?
Math.round(attendances.reduce((a, b) => a + b, 0) / attendances.length) : 0;
const bestAttendance = attendances.length > 0 ? Math.max(...attendances) : 0;
const worstAttendance = attendances.length > 0 ? Math.min(...attendances) : 0;
// آپدیت DOM
document.getElementById('total-students').textContent = totalStudents;
document.getElementById('largest-class').textContent = largestClass;
document.getElementById('smallest-class').textContent = smallestClass;
document.getElementById('avg-grades').textContent = avgGrade;
document.getElementById('max-grade').textContent = maxGrade;
document.getElementById('min-grade').textContent = minGrade;
document.getElementById('avg-attendance').textContent = `${avgAttendance}%`;
document.getElementById('best-attendance').textContent = `${bestAttendance}%`;
document.getElementById('worst-attendance').textContent = `${worstAttendance}%`;
}
generateCharts() {
this.destroyExistingCharts();
// 1. نمودار توزیع صنف‌ها
this.createClassDistributionChart();
// 2. نمودار میانگین نمرات
this.createGradesByClassChart();
// 3. نمودار روند حضور
this.createMonthlyAttendanceChart();
// 4. نمودار وضعیت شاگردان
this.createStudentsStatusChart();
}
destroyExistingCharts() {
Object.values(this.charts).forEach(chart => {
if (chart) chart.destroy();
});
this.charts = {};
}
createClassDistributionChart() {
const ctx = document.getElementById('classDistributionChart').getContext('2d');
// محاسبه توزیع
const distribution = {};
this.students.forEach(student => {
distribution[student.class] = (distribution[student.class] || 0) + 1;
});
const labels = Object.keys(distribution).sort((a, b) => a - b).map(c => `صنف ${c}`);
const data = Object.keys(distribution).sort((a, b) => a - b).map(c => distribution[c]);
const colors = this.generateColors(data.length);
this.charts.classDistribution = new Chart(ctx, {
type: 'pie',
data: {
labels: labels,
datasets: [{
data: data,
backgroundColor: colors,
borderWidth: 1
}]
},
options: {
responsive: true,
plugins: {
legend: {
position: 'bottom',
rtl: true
},
title: {
display: true,
text: 'توزیع شاگردان در صنف‌ها',
font: {
size: 14
}
}
}
}
});
}
createGradesByClassChart() {
const ctx = document.getElementById('gradesByClassChart').getContext('2d');
// محاسبه میانگین نمرات هر صنف
const classGrades = {};
this.students.forEach(student => {
if (!classGrades[student.class]) {
classGrades[student.class] = [];
}
classGrades[student.class].push(student.totalGrade);
});
const labels = Object.keys(classGrades).sort((a, b) => a - b).map(c => `صنف ${c}`);
const averages = Object.keys(classGrades).sort((a, b) => a - b).map(c => {
const grades = classGrades[c];
return grades.length > 0 ?
(grades.reduce((a, b) => a + b, 0) / grades.length).toFixed(1) : 0;
});
this.charts.gradesByClass = new Chart(ctx, {
type: 'bar',
data: {
labels: labels,
datasets: [{
label: 'میانگین نمرات',
data: averages,
backgroundColor: 'rgba(54, 162, 235, 0.6)',
borderColor: 'rgba(54, 162, 235, 1)',
borderWidth: 1
}]
},
options: {
responsive: true,
scales: {
y: {
beginAtZero: true,
max: 100,
title: {
display: true,
text: 'نمره'
}
}
},
plugins: {
legend: {
display: false
},
title: {
display: true,
text: 'میانگین نمرات بر اساس صنف',
font: {
size: 14
}
}
}
}
});
}
createMonthlyAttendanceChart() {
const ctx = document.getElementById('monthlyAttendanceChart').getContext('2d');
// محاسبه حضور ماهانه (داده‌های نمونه)
const months = ['حمل', 'ثور', 'جوزا', 'سرطان', 'اسد', 'سنبله'];
const sampleData = months.map(() => Math.floor(Math.random() * 30) + 70); // داده‌های تصادفی 70-100
this.charts.monthlyAttendance = new Chart(ctx, {
type: 'line',
data: {
labels: months,
datasets: [{
label: 'درصد حضور',
data: sampleData,
borderColor: 'rgba(75, 192, 192, 1)',
backgroundColor: 'rgba(75, 192, 192, 0.2)',
borderWidth: 2,
fill: true,
tension: 0.4
}]
},
options: {
responsive: true,
scales: {
y: {
beginAtZero: false,
min: 50,
max: 100,
title: {
display: true,
text: 'درصد'
}
}
},
plugins: {
title: {
display: true,
text: 'روند حضور ماهانه',
font: {
size: 14
}
}
}
}
});
}
createStudentsStatusChart() {
const ctx = document.getElementById('studentsStatusChart').getContext('2d');
// محاسبه وضعیت شاگردان بر اساس نمره
let excellent = 0, good = 0, average = 0, weak = 0;
this.students.forEach(student => {
if (student.totalGrade >= 80) excellent++;
else if (student.totalGrade >= 60) good++;
else if (student.totalGrade >= 40) average++;
else weak++;
});
this.charts.studentsStatus = new Chart(ctx, {
type: 'doughnut',
data: {
labels: ['عالی (80+)', 'خوب (60-79)', 'متوسط (40-59)', 'ضعیف (<40)'],
datasets: [{
data: [excellent, good, average, weak],
backgroundColor: [
'rgba(75, 192, 192, 0.7)',
'rgba(54, 162, 235, 0.7)',
'rgba(255, 206, 86, 0.7)',
'rgba(255, 99, 132, 0.7)'
],
borderWidth: 1
}]
},
options: {
responsive: true,
plugins: {
legend: {
position: 'bottom',
rtl: true
},
title: {
display: true,
text: 'وضعیت تحصیلی شاگردان',
font: {
size: 14
}
}
}
}
});
}
generateTable() {
const tbody = document.getElementById('report-details');
// گروه‌بندی بر اساس صنف
const classes = [...new Set(this.students.map(s => s.class))].sort((a, b) => a - b);
const rows = classes.map(classNum => {
const classStudents = this.students.filter(s => s.class === classNum);
const count = classStudents.length;
const grades = classStudents.map(s => s.totalGrade).filter(g => g != null);
const avgGrade = grades.length > 0 ?
(grades.reduce((a, b) => a + b, 0) / grades.length).toFixed(1) : 0;
const attendances = classStudents.map(s => s.attendance).filter(a => a != null);
const avgAttendance = attendances.length > 0 ?
Math.round(attendances.reduce((a, b) => a + b, 0) / attendances.length) : 0;
const bestGrade = grades.length > 0 ? Math.max(...grades) : 0;
const worstGrade = grades.length > 0 ? Math.min(...grades) : 0;
let status = '';
if (avgGrade >= 70 && avgAttendance >= 80) status = '<span class="badge badge-success">عالی</span>';
else if (avgGrade >= 50 && avgAttendance >= 70) status = '<span class="badge badge-warning">خوب</span>';
else status = '<span class="badge badge-danger">نیاز به توجه</span>';
return `
<tr>
<td>صنف ${classNum}</td>
<td>${count}</td>
<td>${avgGrade}</td>
<td>${avgAttendance}%</td>
<td>${bestGrade}</td>
<td>${worstGrade}</td>
<td>${status}</td>
</tr>
`;
}).join('');
tbody.innerHTML = rows;
}
generateColors(count) {
const colors = [
'#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0',
'#9966FF', '#FF9F40', '#FF6384', '#C9CBCF',
'#4BC0C0', '#FFCE56', '#36A2EB', '#FF9F40'
];
return colors.slice(0, count);
}
}
// راه‌اندازی سیستم
document.addEventListener('DOMContentLoaded', () => {
window.reportSystem = new ReportSystem();
});