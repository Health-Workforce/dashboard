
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

    const searchText = searchInput.value.toLowerCase();
    const filterValue = staffFilter.value;

    const rows = departmentTable.querySelectorAll("tbody tr");

    rows.forEach(function (row) {

        const departmentName = row.cells[1].textContent.toLowerCase();

        // แปลงจำนวนบุคลากรให้เป็นตัวเลข
        const staffText = row.cells[2].textContent;
        const staffCount = parseInt(staffText.replace(/[^0-9]/g, ""));

        const matchesSearch = departmentName.includes(searchText);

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
}

// เมื่อเปลี่ยนตัวกรอง ให้แสดงผลใหม่
staffFilter.addEventListener("change", filterDepartments);

// เมื่อพิมพ์ค้นหา ให้ใช้ตัวกรองร่วมด้วย
searchInput.addEventListener("keyup", filterDepartments);

/* ระบบล้างตัวกรอง */
const resetFilter = document.getElementById("resetFilter");

resetFilter.addEventListener("click", function () {

    // ล้างข้อความค้นหา
    searchInput.value = "";

    // คืนค่าตัวกรองเป็นทั้งหมด
    staffFilter.value = "all";

    // แสดงข้อมูลทุกแถว
    filterDepartments();

});

