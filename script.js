// مصفوفة تخزين الطلاب
const studentsList = [];

// كلاس الطالب مع الحقول الخاصة والتغليف
class Student {
  #name; #grade1; #grade2; #grade3; #attendance;
  constructor(name, grade1, grade2, grade3, attendance) {
    if (typeof name !== "string" || name.trim() === "") throw new Error("من فضلك أدخل اسم الطالب.");
    this.#name = name.trim();
    this.grade1 = grade1; this.grade2 = grade2; this.grade3 = grade3; this.attendance = attendance;
  }
  validateValue(value, fieldName) {
    if (value === "" || value === null || value === undefined) throw new Error("حقل " + fieldName + " مطلوب ولا يمكن تركه فارغًا.");
    const numberValue = Number(value);
    if (!Number.isFinite(numberValue) || numberValue < 0 || numberValue > 100) throw new Error("يجب إدخال " + fieldName + " كرقم من 0 إلى 100.");
    return numberValue;
  }
  set grade1(value) { this.#grade1 = this.validateValue(value, "المادة الأولى"); }
  set grade2(value) { this.#grade2 = this.validateValue(value, "المادة الثانية"); }
  set grade3(value) { this.#grade3 = this.validateValue(value, "المادة الثالثة"); }
  set attendance(value) { this.#attendance = this.validateValue(value, "نسبة الحضور"); }
  get name() { return this.#name; }
  get grade1() { return this.#grade1; }
  get grade2() { return this.#grade2; }
  get grade3() { return this.#grade3; }
  get attendance() { return this.#attendance; }
  get average() { return (this.#grade1 + this.#grade2 + this.#grade3) / 3; }
}

// عناصر الشاشة
const studentForm = document.getElementById("studentForm");
const studentNameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");
const errorBox = document.getElementById("errorBox");
const studentsListBox = document.getElementById("studentsList");
const reportBox = document.getElementById("reportBox");

function showError(message) { errorBox.textContent = message; errorBox.classList.remove("d-none"); }
function clearError() { errorBox.textContent = ""; errorBox.classList.add("d-none"); }

// منع إدخال النصوص كـ HTML غير آمن
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, function (char) {
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[char];
  });
}

// عرض القائمة وتحديث الإحصائيات
function renderStudents() {
  document.getElementById("totalStudents").textContent = studentsList.length;
  document.getElementById("listCount").textContent = studentsList.length + " طالب";
  if (studentsList.length === 0) {
    studentsListBox.innerHTML = '<div class="empty">لا يوجد طلاب حتى الآن. أضف أول طالب من النموذج السابق.</div>';
    document.getElementById("generalAverage").textContent = "0";
    document.getElementById("successRate").textContent = "0%";
    document.getElementById("mercyCount").textContent = "0";
    return;
  }
  const total = studentsList.reduce((sum, student) => sum + student.average, 0);
  const passed = studentsList.filter(student => student.average >= 50);
  const mercy = studentsList.filter(student => student.average >= 40 && student.average <= 49);
  document.getElementById("generalAverage").textContent = (total / studentsList.length).toFixed(1);
  document.getElementById("successRate").textContent = Math.round(passed.length / studentsList.length * 100) + "%";
  document.getElementById("mercyCount").textContent = mercy.length;
  studentsListBox.innerHTML = `
    <div class="table-wrap"><table class="table table-hover align-middle mb-0">
      <thead><tr><th>اسم الطالب</th><th>المادة الأولى</th><th>المادة الثانية</th><th>المادة الثالثة</th><th>الحضور</th><th>المتوسط</th><th>الحالة</th></tr></thead>
      <tbody>${studentsList.map(student => {
        const isMercy = student.average >= 40 && student.average <= 49;
        const status = isMercy ? "يحتاج رأفة" : (student.average >= 50 ? "اجتاز" : "أقل من 40");
        const statusClass = student.average >= 50 ? "pass" : "low";
        return `<tr>
          <td><span class="avatar">${escapeHTML(student.name.charAt(0))}</span><strong>${escapeHTML(student.name)}</strong></td>
          <td><span class="chip">${student.grade1}</span></td><td><span class="chip">${student.grade2}</span></td>
          <td><span class="chip">${student.grade3}</span></td><td>${student.attendance}%</td>
          <td><strong>${student.average.toFixed(2)}</strong></td><td><span class="status ${statusClass}">${status}</span></td>
        </tr>`;
      }).join("")}</tbody>
    </table></div>`;
}

// إضافة طالب باستخدام Try/Catch
studentForm.addEventListener("submit", function(event) {
  event.preventDefault(); clearError();
  try {
    const student = new Student(studentNameInput.value, grade1Input.value, grade2Input.value, grade3Input.value, attendanceInput.value);
    studentsList.push(student);
    renderStudents();
    studentForm.reset();
    reportBox.innerHTML = '<div class="empty">تمت إضافة الطالب. فعّل لجنة الرأفة لتحديث التقرير.</div>';
    studentNameInput.focus();
  } catch (error) { showError(error.message); }
});
studentForm.addEventListener("reset", clearError);

// لجنة الرأفة باستخدام Filter وMap وReduce
document.getElementById("mercyButton").addEventListener("click", function() {
  clearError();
  const struggling = studentsList.filter(student => student.average >= 40 && student.average <= 49);
  if (struggling.length === 0) {
    reportBox.innerHTML = '<div class="empty">لا يوجد طلاب متوسط درجاتهم بين 40 و49.</div><p class="small fw-bold mt-3 mb-0">عدد الطلاب المتعثرين: 0</p>';
    return;
  }
  const afterMercy = struggling.map(student => ({
    name: student.name, oldAverage: student.average, newAverage: student.average + 5
  }));
  const totalAfterMercy = afterMercy.reduce((sum, student) => sum + student.newAverage, 0);
  const generalAfterMercy = afterMercy.length > 0 ? totalAfterMercy / afterMercy.length : 0;
  const names = afterMercy.map(student => `
    <li><strong>${escapeHTML(student.name)}</strong> — قبل الرأفة: ${student.oldAverage.toFixed(2)}
    — بعد الرأفة: <strong>${student.newAverage.toFixed(2)}</strong></li>`).join("");
  reportBox.innerHTML = `
    <div class="d-flex flex-wrap gap-2">
      <div class="rstat"><span>عدد الطلاب المتعثرين</span><strong>${afterMercy.length}</strong></div>
      <div class="rstat"><span>المتوسط العام بعد الرأفة</span><strong>${generalAfterMercy.toFixed(2)}</strong></div>
    </div>
    <h3 class="h6 fw-bold mt-4 mb-2">أسماء الطلاب ونتائجهم</h3><ol class="report-list">${names}</ol>`;
});

// عرض الحالة الابتدائية
renderStudents();
