// سیستم مدیریت شاگردان - نسخه ساده و بدون خطا

// بررسی localStorage
function checkLocalStorage() {
    try {
        localStorage.setItem('test', 'test');
        localStorage.removeItem('test');
        return true;
    } catch (e) {
        console.error('localStorage کار نمی‌کند:', e.message);
        return false;
    }
}

// نمایش پیام
function showMessage(text, type = 'info') {
    console.log(`پیام ${type}:`, text);
    
    // حذف پیام قبلی
    const oldMsg = document.querySelector('.message');
    if (oldMsg) oldMsg.remove();
    
    // ایجاد پیام جدید
    const msg = document.createElement('div');
    msg.className = `message message-${type}`;
    msg.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check' : 'exclamation'}"></i>
        ${text}
    `;
    
    // استایل پیام
    msg.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: ${type === 'success' ? '#4CAF50' : '#f44336'};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        z-index: 10000;
        display: flex;
        align-items: center;
        gap: 10px;
        font-family: Tahoma;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    `;
    
    document.body.appendChild(msg);
    
    // حذف خودکار
    setTimeout(() => {
        if (msg.parentNode) {
            msg.style.opacity = '0';
            msg.style.transition = 'opacity 0.3s';
            setTimeout(() => {
                if (msg.parentNode) msg.remove();
            }, 300);
        }
    }, 3000);
}

// سیستم مدیریت شاگردان
const StudentSystem = {
    students: [],
    
    // بارگذاری شاگردان
    load() {
        try {
            const saved = localStorage.getItem('students');
            if (saved) {
                this.students = JSON.parse(saved);
                console.log('شاگردان بارگذاری شد:', this.students.length);
            } else {
                this.students = [];
            }
            this.renderTable();
            this.updateStats();
        } catch (error) {
            console.error('خطا در بارگذاری:', error);
            this.students = [];
        }
    },
    
    // ذخیره شاگردان
    save() {
        try {
            localStorage.setItem('students', JSON.stringify(this.students));
            console.log('شاگردان ذخیره شد:', this.students.length);
        } catch (error) {
            console.error('خطا در ذخیره:', error);
            showMessage('خطا در ذخیره اطلاعات', 'error');
        }
    },
    
    // اضافه کردن شاگرد
    add(student) {
        student.id = Date.now().toString();
        student.createdAt = new Date().toISOString();
        this.students.unshift(student);
        this.save();
        this.renderTable();
        this.updateStats();
        showMessage('شاگرد اضافه شد', 'success');
    },
    
    // ویرایش شاگرد
    update(student) {
        const index = this.students.findIndex(s => s.id === student.id);
        if (index !== -1) {
            this.students[index] = student;
            this.save();
            this.renderTable();
            this.updateStats();
            showMessage('شاگرد ویرایش شد', 'success');
        }
    },
    
    // حذف شاگرد
    delete(id) {
        if (confirm('آیا مطمئن هستید؟')) {
            this.students = this.students.filter(s => s.id !== id);
            this.save();
            this.renderTable();
            this.updateStats();
            showMessage('شاگرد حذف شد', 'success');
        }
    },
    
    // نمایش جدول
    renderTable(filteredStudents = this.students) {
        const tbody = document.getElementById('students-table');
        const noData = document.getElementById('no-data');
        
        if (!tbody) return;
        
        if (filteredStudents.length === 0) {
            tbody.innerHTML = '';
            if (noData) noData.style.display = 'block';
            return;
        }
        
        if (noData) noData.style.display = 'none';
        
        tbody.innerHTML = filteredStudents.map((student, index) => {
            const gradeClass = this.getGradeClass(student.totalGrade);
            const attendanceClass = this.getGradeClass(student.attendance);
            
            return `
                <tr>
                    <td>${index + 1}</td>
                    <td>
                        <strong>${student.firstName} ${student.lastName}</strong><br>
                        <small>${student.fatherName} ${student.grandfatherName}</small>
                    </td>
                    <td>${student.fatherName}</td>
                    <td>صنف ${student.class}</td>
                    <td class="${attendanceClass}">${student.attendance}%</td>
                    <td class="${gradeClass}">${student.totalGrade}</td>
                    <td>
                        <button onclick="editStudent('${student.id}')" class="btn-edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button onclick="deleteStudent('${student.id}')" class="btn-delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    },
    
    // کلاس نمره
    getGradeClass(score) {
        if (score >= 80) return 'grade-excellent';
        if (score >= 60) return 'grade-good';
        if (score >= 40) return 'grade-average';
        return 'grade-weak';
    },
    
    // آمار
    updateStats() {
        const total = this.students.length;
        const avgAttendance = total > 0 ? 
            Math.round(this.students.reduce((sum, s) => sum + s.attendance, 0) / total) : 0;
        const avgGrade = total > 0 ? 
            Math.round(this.students.reduce((sum, s) => sum + s.totalGrade, 0) / total) : 0;
        const classCount = new Set(this.students.map(s => s.class)).size;
        
        document.getElementById('total-count').textContent = total;
        document.getElementById('avg-attendance').textContent = `${avgAttendance}%`;
        document.getElementById('avg-grade').textContent = avgGrade;
        document.getElementById('class-count').textContent = classCount;
    },
    
    // جستجو
    search(searchText, classFilter) {
        let filtered = this.students;
        
        if (searchText) {
            const term = searchText.toLowerCase();
            filtered = filtered.filter(s => 
                s.firstName.toLowerCase().includes(term) ||
                s.lastName.toLowerCase().includes(term) ||
                s.fatherName.toLowerCase().includes(term)
            );
        }
        
        if (classFilter) {
            filtered = filtered.filter(s => s.class === classFilter);
        }
        
        this.renderTable(filtered);
    },
    
    // پشتیبان
    backup() {
        const data = JSON.stringify(this.students, null, 2);
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `students-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        showMessage('پشتیبان ذخیره شد', 'success');
    }
};

// توابع عمومی
function editStudent(id) {
    const student = StudentSystem.students.find(s => s.id === id);
    if (student) {
        openModal(student);
    }
}

function deleteStudent(id) {
    StudentSystem.delete(id);
}

function openModal(student = null) {
    const modal = document.getElementById('modal');
    const title = document.getElementById('modal-title');
    
    if (student) {
        title.textContent = 'ویرایش شاگرد';
        document.getElementById('student-id').value = student.id;
        document.getElementById('first-name').value = student.firstName;
        document.getElementById('last-name').value = student.lastName;
        document.getElementById('father-name').value = student.fatherName;
        document.getElementById('grandfather-name').value = student.grandfatherName;
        document.getElementById('class').value = student.class;
        document.getElementById('attendance').value = student.attendance;
        document.getElementById('total-grade').value = student.totalGrade;
    } else {
        title.textContent = 'اضافه کردن شاگرد';
        document.getElementById('student-form').reset();
        document.getElementById('student-id').value = '';
    }
    
    modal.classList.add('show');
}

function closeModal() {
    document.getElementById('modal').classList.remove('show');
}

// رویدادها
function setupEventListeners() {
    // دکمه اضافه کردن
    document.getElementById('add-student-btn').addEventListener('click', () => openModal());
    document.getElementById('add-first-student').addEventListener('click', () => openModal());
    
    // فرم
    document.getElementById('student-form').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const student = {
            id: document.getElementById('student-id').value,
            firstName: document.getElementById('first-name').value.trim(),
            lastName: document.getElementById('last-name').value.trim(),
            fatherName: document.getElementById('father-name').value.trim(),
            grandfatherName: document.getElementById('grandfather-name').value.trim(),
            class: document.getElementById('class').value,
            attendance: parseInt(document.getElementById('attendance').value) || 0,
            totalGrade: parseInt(document.getElementById('total-grade').value) || 0
        };
        
        // اعتبارسنجی
        if (!student.firstName || !student.lastName || !student.fatherName) {
            showMessage('لطفاً نام‌ها را پر کنید', 'error');
            return;
        }
        
        if (student.id) {
            StudentSystem.update(student);
        } else {
            StudentSystem.add(student);
        }
        
        closeModal();
    });
    
    // بستن مودال
    document.getElementById('close-modal').addEventListener('click', closeModal);
    document.getElementById('cancel-form').addEventListener('click', closeModal);
    
    // کلیک خارج از مودال
    document.getElementById('modal').addEventListener('click', function(e) {
        if (e.target === this) closeModal();
    });
    
    // جستجو
    document.getElementById('search').addEventListener('input', function(e) {
        const classFilter = document.getElementById('filter-class').value;
        StudentSystem.search(e.target.value, classFilter);
    });
    
    // فیلتر صنف
    document.getElementById('filter-class').addEventListener('change', function(e) {
        const searchText = document.getElementById('search').value;
        StudentSystem.search(searchText, e.target.value);
    });
    
    // بازنشانی فیلتر
    document.getElementById('reset-filters').addEventListener('click', function() {
        document.getElementById('search').value = '';
        document.getElementById('filter-class').value = '';
        StudentSystem.search('', '');
    });
    
    // پشتیبان
    document.getElementById('backup-btn').addEventListener('click', () => StudentSystem.backup());
}

// راه‌اندازی
document.addEventListener('DOMContentLoaded', function() {
    console.log('صفحه بارگذاری شد');
    
    // بررسی localStorage
    if (!checkLocalStorage()) {
        showMessage('localStorage در دسترس نیست. لطفاً از مرورگر مناسب استفاده کنید.', 'error');
        return;
    }
    
    // راه‌اندازی سیستم
    setupEventListeners();
    StudentSystem.load();
    
    console.log('✅ سیستم آماده است');
    
    // اضافه کردن دکمه تست
    if (window.location.hostname === 'localhost') {
        const testBtn = document.createElement('button');
        testBtn.textContent = '➕ تست اضافه کردن';
        testBtn.style.cssText = `
            position: fixed;
            bottom: 20px;
            left: 20px;
            z-index: 9999;
            padding: 10px 15px;
            background: #FF9800;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-family: Tahoma;
            font-size: 12px;
        `;
        testBtn.onclick = function() {
            const testStudent = {
                firstName: 'احمد',
                lastName: 'احمدی',
                fatherName: 'علی',
                grandfatherName: 'کریم',
                class: '10',
                attendance: 85,
                totalGrade: 75
            };
            StudentSystem.add(testStudent);
        };
        document.body.appendChild(testBtn);
    }
});

// توابع global برای استفاده در onclick
window.editStudent = editStudent;
window.deleteStudent = deleteStudent;
window.openModal = openModal;
window.closeModal = closeModal;