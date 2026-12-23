
// ===================================
// 1. กราฟแท่ง จำนวนบุคลากรแต่ละหน่วยงาน
// ===================================

const barCanvas = document.getElementById("barChart");

new Chart(barCanvas, {
    type: "bar",

    data: {
        labels: [
            "หน่วยงาน A",
            "หน่วยงาน B",
            "หน่วยงาน C",
            "หน่วยงาน D",
            "หน่วยงาน E"
        ],

        datasets: [{
            label: "จำนวนบุคลากร",
            data: [120, 85, 95, 150, 110],
            backgroundColor: [
                "#2878c7",
                "#269b76",
                "#e99a35",
                "#8265c7",
                "#35a6b8"
            ],
            borderRadius: 6
        }]
    },

    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            }
        }
    }
});


// ===================================
// 2. กราฟวงกลม สัดส่วนชายและหญิง
// ===================================

const genderCanvas = document.getElementById("genderChart");

new Chart(genderCanvas, {
    type: "doughnut",

    data: {
        labels: ["ชาย", "หญิง"],

        datasets: [{
            data: [520, 730],
            backgroundColor: [
                "#2878c7",
                "#e47ca8"
            ],
            borderWidth: 2
        }]
    },

    options: {
        responsive: true,
        maintainAspectRatio: false
    }
});


// ===================================
// 3. กราฟเส้น แนวโน้มบุคลากร
// ===================================

const lineCanvas = document.getElementById("lineChart");

new Chart(lineCanvas, {
    type: "line",

    data: {
        labels: [
            "ม.ค.",
            "ก.พ.",
            "มี.ค.",
            "เม.ย.",
            "พ.ค.",
            "มิ.ย."
        ],

        datasets: [{
            label: "จำนวนบุคลากร",
            data: [1100, 1130, 1150, 1180, 1220, 1250],
            borderColor: "#2878c7",
            backgroundColor: "rgba(40,120,199,0.15)",
            fill: true,
            tension: 0.4
        }]
    },

    options: {
        responsive: true,
        maintainAspectRatio: false
    }
});

// ระบบค้นหาข้อมูลหน่วยงาน
const searchInput = document.getElementById("searchInput");
const departmentTable = document.getElementById("departmentTable");

// ระบบกรองจำนวนบุคลากร
const staffFilter = document.getElementById("staffFilter");


function filterDepartments() {

    const searchText = searchInput
        ? searchInput.value.toLowerCase().trim()
        : "";

    const filterValue = staffFilter
        ? staffFilter.value
        : "all";

    const departmentTable =
        document.getElementById("departmentTable");

    if (!departmentTable) {
        console.error("ไม่พบตารางข้อมูลหน่วยงาน");
        return;
    }

    // อ่านชื่อคอลัมน์จาก Excel
    const headers = window.workforceExcelHeaders || [];

    // ค้นหาตำแหน่งคอลัมน์ชื่อหน่วยงาน
    const nameIndex = headers.findIndex(header =>
        header.includes("ชื่อหน่วยงาน")
    );

    // ค้นหาตำแหน่งคอลัมน์จำนวนบุคลากร
    const staffIndex = headers.findIndex(header =>
        header.includes("จำนวนบุคลากรปัจจุบัน") ||
        header.includes("จำนวนบุคลากร")
    );

    if (staffIndex === -1) {
        console.error("ไม่พบคอลัมน์จำนวนบุคลากร");
        return;
    }

    const rows = departmentTable.querySelectorAll("tbody tr");

    rows.forEach(row => {

        const departmentName = nameIndex >= 0
            ? row.cells[nameIndex].textContent.toLowerCase()
            : "";

        const staffText = row.cells[staffIndex].textContent;

        const staffCount = parseInt(
            staffText.replace(/[^0-9]/g, ""),
            10
        ) || 0;

        const matchesSearch =
            departmentName.includes(searchText);

        let matchesFilter = true;

        if (filterValue === "under90") {
            matchesFilter = staffCount < 90;
        } else if (filterValue === "90up") {
            matchesFilter = staffCount >= 90;
        } else if (filterValue === "100up") {
            matchesFilter = staffCount >= 100;
        }

        row.style.display =
            matchesSearch && matchesFilter ? "" : "none";

    });

    console.log("กรองข้อมูลหน่วยงานสำเร็จ");
}


// เมื่อเปลี่ยนตัวกรอง ให้แสดงผลใหม่
if (staffFilter) {
    staffFilter.addEventListener("change", filterDepartments);
}

// เมื่อพิมพ์ค้นหา ให้ใช้ตัวกรองร่วมด้วย
if (searchInput) {
    searchInput.addEventListener("input", filterDepartments);
}

/* ระบบล้างตัวกรอง */
const resetFilter = document.getElementById("resetFilter");

if (resetFilter) {

    resetFilter.addEventListener("click", function () {

        // ล้างข้อความค้นหา
        if (searchInput) {
            searchInput.value = "";
        }

        // คืนค่าตัวกรองเป็นทั้งหมด
        if (staffFilter) {
            staffFilter.value = "all";
        }

        // แสดงข้อมูลใหม่
        filterDepartments();

    });

}

// ==========================================
// บทที่ 7.3 ระบบอ่านข้อมูล Excel แบบยืดหยุ่น
// ==========================================

async function loadWorkforceExcelFlexible() {

    try {

        // 1. อ่านไฟล์ Excel จาก GitHub
        const response = await fetch(
    "https://health-workforce.github.io/dashboard/workforce.xlsx?v=2"
);

        if (!response.ok) {
            throw new Error(
                "ไม่พบไฟล์ workforce.xlsx (" +
                response.status + ")"
            );
        }

        // 2. แปลงไฟล์เป็นข้อมูลที่ JavaScript อ่านได้
        const arrayBuffer = await response.arrayBuffer();

        const workbook = XLSX.read(arrayBuffer, {
            type: "array"
        });

        // 3. เลือกชีตข้อมูลกำลังคน
        const sheet = workbook.Sheets["ข้อมูลกำลังคน"];

        if (!sheet) {
            throw new Error("ไม่พบชีตข้อมูลกำลังคน");
        }

        // 4. อ่านข้อมูลทั้งหมด
        const rows = XLSX.utils.sheet_to_json(sheet, {
            header: 1,
            defval: ""
        });

        if (rows.length === 0) {
            throw new Error("ไม่พบข้อมูลใน Excel");
        }

        // 5. อ่านชื่อคอลัมน์จากแถวแรก
        const headers = rows[0].map(value =>
            String(value).trim()
        );

        // 6. แปลงข้อมูลเป็นรายการหน่วยงาน
        const data = XLSX.utils.sheet_to_json(sheet, {
            defval: ""
        });

        // 7. เก็บข้อมูลไว้เพื่อใช้งานใน Dashboard
        window.workforceExcelHeaders = headers;
        window.workforceExcelData = data;

        // 8. แสดงผลตรวจสอบใน Console
        console.log("===== อ่าน Excel สำเร็จ =====");

        console.log("ชื่อคอลัมน์ทั้งหมด:");
        console.log(headers);

        console.log("ข้อมูลหน่วยงาน:");
        console.log(data);

        console.log("จำนวนหน่วยงาน:", data.length);
        displayWorkforceTable();
        return data;

    } catch (error) {

        console.error("เกิดข้อผิดพลาดในการอ่าน Excel:", error);

        return [];

    }

}

// เริ่มอ่านข้อมูล Excel
loadWorkforceExcelFlexible();

// ==========================================
// บทที่ 7.4.2 แสดงข้อมูล Excel ใน Dashboard
// ==========================================

function displayWorkforceTable() {

    const headers = window.workforceExcelHeaders;
    const data = window.workforceExcelData;

    // ตรวจสอบว่ามีข้อมูลหรือไม่
    if (!headers || !data) {
        console.error("ไม่พบข้อมูล Excel");
        return;
    }

    // เลือกส่วนหัวตารางและเนื้อหาตาราง
    const tableHead = document.getElementById("departmentHead");
    const tableBody = document.getElementById("departmentBody");

    if (!tableHead || !tableBody) {
        console.error("ไม่พบส่วนหัวตารางหรือเนื้อหาตาราง");
        return;
    }

    // สร้างหัวตารางจากชื่อคอลัมน์ใน Excel
    tableHead.innerHTML = "";

    const headerRow = document.createElement("tr");

    headers.forEach(header => {

        const th = document.createElement("th");

        th.textContent = header;

        headerRow.appendChild(th);

    });

    tableHead.appendChild(headerRow);

    // สร้างข้อมูลในแต่ละแถว
    tableBody.innerHTML = "";

    data.forEach(item => {

        const row = document.createElement("tr");

        headers.forEach(header => {

            const cell = document.createElement("td");

            cell.textContent = item[header] ?? "";

            row.appendChild(cell);

        });

        tableBody.appendChild(row);

    });

    console.log("แสดงข้อมูล Excel ในตารางสำเร็จ");

}

