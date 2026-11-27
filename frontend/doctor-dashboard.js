/* =====================================================
   MEDIQR - DOCTOR DASHBOARD
===================================================== */


/* =====================================================
   DATA
===================================================== */

let patients =
    JSON.parse(localStorage.getItem("mediqr_patients")) || [];

let prescriptions =
    JSON.parse(localStorage.getItem("mediqr_prescriptions")) || [];


/* =====================================================
   DOCTOR INFORMATION
===================================================== */

let doctor =
    JSON.parse(localStorage.getItem("mediqr_doctor")) || {};

const loggedInDoctorName = localStorage.getItem("doctor_name");
const loggedInDoctorId = localStorage.getItem("doctor_id");
const loggedInDoctorEmail = localStorage.getItem("doctor_email");

if (loggedInDoctorName) {
    doctor.name = loggedInDoctorName.startsWith("Dr. ")
        ? loggedInDoctorName
        : "Dr. " + loggedInDoctorName;
}

if (loggedInDoctorId) {
    doctor.id = loggedInDoctorId;
}

if (loggedInDoctorEmail) {
    doctor.email = loggedInDoctorEmail;
}

if (!doctor.name) {
    doctor.name = "Dr. Doctor";
}

if (!doctor.email) {
    doctor.email = "doctor@example.com";
}

if (!doctor.specialization) {
    doctor.specialization = "General Physician";
}

/* =====================================================
   PAGE LOAD
===================================================== */
document.addEventListener("DOMContentLoaded", function () {

    loadDoctorInfo();
    fetchPatientsFromDatabase();
    loadPrescriptions();
    updateStatistics();
    loadPatientDropdown();
    loadSettings();

});


/* =====================================================
   DOCTOR INFO
===================================================== */

function loadDoctorInfo() {

    document.getElementById("doctorName").textContent =
        doctor.name;

    document.getElementById("topDoctorName").textContent =
        doctor.name;

    document.getElementById("welcomeDoctor").textContent =
        doctor.name.replace("Dr. ", "");

}


/* =====================================================
   SECTION NAVIGATION
===================================================== */

function showSection(sectionName, clickedButton) {

    document.querySelectorAll(".content-section")
        .forEach(section => {

            section.classList.remove("active");

        });


    document.querySelectorAll(".menu-item")
        .forEach(button => {

            button.classList.remove("active");

        });


    const section =
        document.getElementById(sectionName + "Section");

    if (section) {
        section.classList.add("active");
    }


    if (clickedButton) {
        clickedButton.classList.add("active");
    }


    updatePageTitle(sectionName);

}


function showSectionByName(sectionName) {

    const buttons =
        document.querySelectorAll(".menu-item");


    const index = {

    dashboard: 0,
    patients: 1,
    scanQR: 2,
    prescriptions: 3,
    settings: 4

};


    if (buttons[index[sectionName]]) {

        buttons[index[sectionName]].classList.add("active");

        showSection(
            sectionName,
            buttons[index[sectionName]]
        );

    }

}


function updatePageTitle(sectionName) {

    const titles = {

        dashboard: [
            "Dashboard",
            "Welcome back, Doctor"
        ],

        patients: [
            "Patients",
            "Manage your patients and medical records"
        ],

        scanQR: [
    "Scan QR",
    "Scan or enter patient QR data to view patient information"
   ],

        prescriptions: [
            "Prescriptions",
            "Manage patient prescriptions"
        ],

        settings: [
            "Settings",
            "Manage your doctor profile"
        ]

    };


    if (!titles[sectionName]) return;


    document.getElementById("pageTitle").textContent =
        titles[sectionName][0];

    document.getElementById("pageSubtitle").textContent =
        titles[sectionName][1];

}


/* =====================================================
   PATIENT MODAL
===================================================== */

function openAddPatientModal() {

    const form =
        document.getElementById("patientForm");

    if (form) {
        form.reset();
    }


    document.getElementById("patientModal")
        .classList.add("show");

}


function closeModal(id) {

    const modal =
        document.getElementById(id);

    if (modal) {
        modal.classList.remove("show");
    }

}


/* =====================================================
   ADD PATIENT
===================================================== */

/* =====================================================
   ADD PATIENT
===================================================== */

const patientForm = document.getElementById("patientForm");

if (patientForm) {
    patientForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const patient = {
            patient_code: document.getElementById("patientId").value.trim(),
            patient_name: document.getElementById("patientName").value.trim(),
            age: Number(document.getElementById("patientAge").value),
            gender: document.getElementById("patientGender").value,
            phone: document.getElementById("patientPhone").value.trim(),
            email: document.getElementById("patientEmail").value.trim()
        };

        if (
            !patient.patient_code ||
            !patient.patient_name ||
            !patient.age ||
            !patient.gender ||
            !patient.phone
        ) {
            alert("Please fill in all required fields.");
            return;
        }

        try {
            const response = await fetch("/api/doctor/patients", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(patient)
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Failed to add patient.");
            }

            await fetchPatientsFromDatabase();

            closeModal("patientModal");
            patientForm.reset();

            alert("Patient added successfully!");

        } catch (error) {
            console.error("Error adding patient:", error);
            alert(error.message || "Unable to add patient.");
        }
    });
}
/* =====================================================
   GENERATE PATIENT ID
===================================================== */

function generatePatientID() {

    return "PT" +
        Date.now().toString().slice(-6);

}


/* =====================================================
   SAVE PATIENTS
===================================================== */

function savePatients() {

    localStorage.setItem(
        "mediqr_patients",
        JSON.stringify(patients)
    );

}











// Fetch patients from the backend API
async function fetchPatientsFromDatabase() {
    try {
        const response = await fetch("/api/doctor/patients");
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Failed to fetch patients");
        }

        patients = data.patients || [];

        loadPatients();
        updateStatistics();
        loadPatientDropdown();

    } catch (error) {
        console.error("Error loading patients:", error);
        alert("Unable to load patients from the database.");
    }
}


/* =====================================================
   LOAD PATIENTS
===================================================== */
function loadPatients() {

    const table = document.getElementById("patientsTable");
    const recentTable = document.getElementById("recentPatientsTable");

    if (!table || !recentTable) return;

    table.innerHTML = "";
    recentTable.innerHTML = "";

    if (patients.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="6" style="text-align:center;">
                    No patients found.
                </td>
            </tr>
        `;

        recentTable.innerHTML = `
            <tr>
                <td colspan="5" style="text-align:center;">
                    No patients found.
                </td>
            </tr>
        `;

        return;
    }

    // Main Patients Table
    patients.forEach(patient => {

        const patientCode = patient.patient_code || patient.id;

        table.innerHTML += `
            <tr>
                <td>${escapeHTML(patient.id)}</td>
                <td>${escapeHTML(patient.name)}</td>
                <td>${escapeHTML(patient.age)}</td>
                <td>${escapeHTML(patient.gender)}</td>
                <td>${escapeHTML(patient.phone)}</td>

                <td>
                    <button
                        class="action-btn"
                        onclick="viewPatient('${patient.id}')">
                        <i class="fa-solid fa-eye"></i>
                        View
                    </button>

                    <button
                        class="action-btn delete-btn"
                        onclick="deletePatient('${patientCode}')">
                        <i class="fa-solid fa-trash"></i>
                        Delete
                    </button>
                </td>
            </tr>
        `;
    });

    // Recent Patients Table
    const recentPatients = [...patients].reverse().slice(0, 5);

    recentPatients.forEach(patient => {

        recentTable.innerHTML += `
            <tr>
                <td>${escapeHTML(patient.name)}</td>
                <td>${escapeHTML(patient.age)}</td>
                <td>${escapeHTML(patient.gender)}</td>
                <td>${escapeHTML(patient.phone)}</td>

                <td>
                    <button
                        class="action-btn"
                        onclick="viewPatient('${patient.id}')">
                        View
                    </button>
                </td>
            </tr>
        `;
    });
}

/* =====================================================
   VIEW PATIENT
===================================================== */

async function viewPatient(patientID) {
    const patient = patients.find(p => p.id === patientID);

    if (!patient) {
        alert("Patient not found.");
        return;
    }

    const content = document.getElementById("patientDetailsContent");

    content.innerHTML = "<p>Loading patient details...</p>";

    document.getElementById("patientDetailsModal")
        .classList.add("show");

    try {
        const patientCode = patient.patient_code || patient.id;

       const historyResponse = await fetch(
    `/api/medical-history?patient_code=${encodeURIComponent(patientCode)}`
);

const historyData = await historyResponse.json();

if (!historyResponse.ok || !historyData.success) {
    throw new Error("Failed to load medical history.");
}

const records = historyData.records || [];

let prescriptionList = [];

try {
    const prescriptionResponse = await fetch(
        `/api/prescriptions?patient_code=${encodeURIComponent(patientCode)}`
    );

    if (prescriptionResponse.ok) {
        const prescriptionData = await prescriptionResponse.json();

        if (prescriptionData.success) {
            prescriptionList = prescriptionData.prescriptions || [];
        }
    }
} catch (error) {
    console.error("Unable to load prescriptions:", error);
}

        const medicalHistoryHTML = records.length > 0
            ? records.map(record => `
                <div class="history-box">
                    <h4>${escapeHTML(record.diagnosis || "Medical Record")}</h4>
                    <p><strong>Date:</strong> ${escapeHTML(record.date || "Not available")}</p>
                    <p><strong>Treatment:</strong> ${escapeHTML(record.treatment || "Not available")}</p>
                    <p><strong>Doctor:</strong> ${escapeHTML(record.doctor_name || "Not available")}</p>
                    <p><strong>Hospital:</strong> ${escapeHTML(record.hospital_name || "Not available")}</p>
                </div>
            `).join("")
            : "<p>No medical history available.</p>";

        const reports = records.filter(record => record.report);

        const reportsHTML = reports.length > 0
            ? reports.map(record => `
                <div class="history-box">
                    <p><strong>Report:</strong> ${escapeHTML(record.report)}</p>
                    <p><strong>Record Date:</strong> ${escapeHTML(record.date || "Not available")}</p>
                </div>
            `).join("")
            : "<p>No medical reports available.</p>";

        const prescriptionsHTML = prescriptionList.length > 0
            ? prescriptionList.map(prescription => `
                <div class="history-box">
                    <h4>Prescription - ${escapeHTML(prescription.date || "Date not available")}</h4>
                    ${(prescription.medicines || []).map(medicine => `
                        <p>
                            <strong>${escapeHTML(medicine.name || "Unknown medicine")}</strong><br>
                            <strong>Dosage:</strong> ${escapeHTML(medicine.dosage || "Not available")}<br>
                            <strong>Duration:</strong> ${escapeHTML(medicine.duration || "Not available")}<br>
                            <strong>Instructions:</strong> ${escapeHTML(medicine.instruction || "None")}
                        </p>
                    `).join("")}
                    <p><strong>Doctor Notes:</strong> ${escapeHTML(prescription.notes || "None")}</p>
                </div>
            `).join("")
            : "<p>No prescriptions available.</p>";

        content.innerHTML = `
            <div class="patient-info-grid">
                <div class="info-box">
                    <label>Patient ID</label>
                    <p>${escapeHTML(patient.patient_code || patient.id)}</p>
                </div>

                <div class="info-box">
                    <label>Full Name</label>
                    <p>${escapeHTML(patient.name || "Not available")}</p>
                </div>

                <div class="info-box">
                    <label>Age</label>
                    <p>${escapeHTML(String(patient.age ?? "--"))}</p>
                </div>

                <div class="info-box">
                    <label>Gender</label>
                    <p>${escapeHTML(patient.gender || "--")}</p>
                </div>

                <div class="info-box">
                    <label>Phone</label>
                    <p>${escapeHTML(patient.phone || "--")}</p>
                </div>

                <div class="info-box">
                    <label>Email</label>
                    <p>${escapeHTML(patient.email || "Not provided")}</p>
                </div>
            </div>

            <div class="history-box">
                <h3><i class="fa-solid fa-notes-medical"></i> Medical History</h3>
                ${medicalHistoryHTML}
            </div>

            <br>

            <div class="history-box">
                <h3><i class="fa-solid fa-file-medical"></i> Medical Reports</h3>
                ${reportsHTML}
            </div>

            <br>

            <div class="history-box">
                <h3><i class="fa-solid fa-prescription-bottle-medical"></i> Prescriptions</h3>
                ${prescriptionsHTML}
            </div>
        `;

    } catch (error) {
        console.error("Error loading patient details:", error);
        content.innerHTML = `
            <p>Unable to load patient medical information. Please try again.</p>
        `;
    }
}


/* =====================================================
   SEARCH PATIENTS
===================================================== */

function searchPatients() {

    const searchInput =
        document.getElementById("patientSearch");

    if (!searchInput) return;


    const search =
        searchInput.value.toLowerCase();


    const rows =
        document.querySelectorAll(
            "#patientsTable tr"
        );


    rows.forEach(row => {

        const text =
            row.textContent.toLowerCase();


        row.style.display =
            text.includes(search)
                ? ""
                : "none";

    });

}


/* =====================================================
   PRESCRIPTION MODAL
===================================================== */

function openPrescriptionModal() {

    if (patients.length === 0) {

        alert(
            "Please add a patient before creating a prescription."
        );

        return;

    }


    const form =
        document.getElementById("prescriptionForm");

    if (form) {
        form.reset();
    }


    createMedicineRow();


    loadPatientDropdown();


    document.getElementById("prescriptionModal")
        .classList.add("show");

}


/* =====================================================
   PATIENT DROPDOWN
===================================================== */

function loadPatientDropdown() {

    const dropdown =
        document.getElementById("prescriptionPatient");


    if (!dropdown) return;


    dropdown.innerHTML =
        `<option value="">Select Patient</option>`;


    patients.forEach(patient => {

        dropdown.innerHTML += `

            <option value="${escapeHTML(patient.id)}">

                ${escapeHTML(patient.name)}
                (${escapeHTML(patient.id)})

            </option>

        `;

    });

}


/* =====================================================
   CREATE MEDICINE ROW
===================================================== */

function createMedicineRow() {

    const container =
        document.getElementById("medicineContainer");


    if (!container) return;


    const row =
        document.createElement("div");


    row.className =
        "medicine-row";


    row.innerHTML = `

        <input
            type="text"
            class="medicine-name"
            placeholder="Medicine name"
            required
        >


        <input
            type="text"
            class="medicine-dosage"
            placeholder="Dosage"
            required
        >


        <div class="medicine-timing">

            <label>

                <input
                    type="checkbox"
                    class="morning"
                >

                Morning

            </label>


            <label>

                <input
                    type="checkbox"
                    class="afternoon"
                >

                Afternoon

            </label>


            <label>

                <input
                    type="checkbox"
                    class="night"
                >

                Night

            </label>

        </div>


        <input
            type="text"
            class="medicine-duration"
            placeholder="Duration"
            required
        >


        <input
            type="text"
            class="medicine-instruction"
            placeholder="Instructions"
            required
        >


        <button
            type="button"
            class="remove-medicine"
            onclick="removeMedicineRow(this)"
        >

            <i class="fa-solid fa-trash"></i>

        </button>

    `;


    container.appendChild(row);

}


/* =====================================================
   ADD MEDICINE ROW
===================================================== */

function addMedicineRow() {

    createMedicineRow();

}


/* =====================================================
   REMOVE MEDICINE ROW
===================================================== */

function removeMedicineRow(button) {

    const row =
        button.closest(".medicine-row");


    if (!row) return;


    const container =
        document.getElementById("medicineContainer");


    /*
       At least one medicine row should remain.
    */

    if (
        container &&
        container.querySelectorAll(".medicine-row").length <= 1
    ) {

        alert("At least one medicine is required.");

        return;

    }


    row.remove();

}


/* =====================================================
   SAVE PRESCRIPTION
===================================================== */
const prescriptionForm = document.getElementById("prescriptionForm");

if (prescriptionForm) {

    prescriptionForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const patientID = document.getElementById("prescriptionPatient").value;

        if (!patientID) {
            alert("Please select a patient.");
            return;
        }

        const patient = patients.find(
            p => String(p.id) === String(patientID)
        );

        if (!patient) {
            alert("Patient details not found. Please select the patient again.");
            return;
        }

        const medicineRows = document.querySelectorAll(
            "#medicineContainer .medicine-row"
        );

        const medicines = [];

        medicineRows.forEach(row => {

            const morning = row.querySelector(".morning");
            const afternoon = row.querySelector(".afternoon");
            const night = row.querySelector(".night");

            medicines.push({

                medicine_name: row.querySelector(".medicine-name").value.trim(),

                dosage: row.querySelector(".medicine-dosage").value.trim(),

                morning: morning && morning.checked ? 1 : 0,

                afternoon: afternoon && afternoon.checked ? 1 : 0,

                night: night && night.checked ? 1 : 0,

                duration: row.querySelector(".medicine-duration").value.trim(),

                instruction: row.querySelector(".medicine-instruction").value.trim()

            });

        });

        if (medicines.length === 0) {
            alert("Please add at least one medicine.");
            return;
        }

        for (const medicine of medicines) {

            if (
                !medicine.medicine_name ||
                !medicine.dosage ||
                !medicine.duration
            ) {
                alert("Please enter the medicine name, dosage, and duration.");
                return;
            }

        }

        const prescriptionData = {

            patient_code: patient.patient_code || patient.patientCode,

            doctor_id: doctor.id,

            doctor_notes: document.getElementById("doctorNotes").value.trim(),

            medicines: medicines

        };

        if (!prescriptionData.patient_code) {
            alert("Patient code is missing.");
            console.error("Selected patient object:", patient);
            return;
        }

        try {

            const response = await fetch("/api/prescriptions", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(prescriptionData)

            });

            const result = await response.json();

            if (!response.ok || !result.success) {

                console.error("Prescription API error:", result);

                alert(result.message || "Failed to save prescription.");

                return;

            }

            const prescription = {

                id: result.prescription_id,

                patientID: patientID,

                doctorName: doctor.name,

                date: new Date().toISOString(),

                medicines: medicines,

                notes: prescriptionData.doctor_notes

            };

            prescriptions.push(prescription);

            localStorage.setItem(
                "mediqr_prescriptions",
                JSON.stringify(prescriptions)
            );

            loadPrescriptions();

            updateStatistics();

            closeModal("prescriptionModal");

            alert("Prescription saved successfully!");

        } catch (error) {

            console.error("Error saving prescription:", error);

            alert("Unable to connect to the server. Please check your connection and try again.");

        }

    });

}


/* =====================================================
   LOAD PRESCRIPTIONS
===================================================== */

function loadPrescriptions() {

    const table =
        document.getElementById(
            "prescriptionsTable"
        );


    if (!table) return;


    table.innerHTML = "";


    if (prescriptions.length === 0) {

        table.innerHTML = `

            <tr>

                <td
                    colspan="5"
                    style="text-align:center;"
                >

                    No prescriptions found.

                </td>

            </tr>

        `;

        return;

    }


    prescriptions
        .slice()
        .reverse()
        .forEach(prescription => {


            const patient =
                patients.find(
                    p =>
                        p.id ===
                        prescription.patientID
                );


            const patientName =
                patient
                    ? patient.name
                    : "Unknown Patient";


            table.innerHTML += `

                <tr>

                    <td>
                        ${escapeHTML(
                            prescription.id
                        )}
                    </td>

                    <td>
                        ${escapeHTML(
                            patientName
                        )}
                    </td>

                    <td>
                        ${formatDate(
                            prescription.date
                        )}
                    </td>

                    <td>
                        ${prescription.medicines.length}
                        medicine(s)
                    </td>

                    <td>

                        <button
                            class="action-btn"
                            onclick="viewPrescription('${prescription.id}')"
                        >

                            <i class="fa-solid fa-eye"></i>

                            View

                        </button>

                    </td>

                </tr>

            `;

        });

}


/* =====================================================
   VIEW PRESCRIPTION
===================================================== */

function viewPrescription(id) {

    const prescription =
        prescriptions.find(
            p => p.id === id
        );


    if (!prescription) {

        alert("Prescription not found.");

        return;

    }


    const patient =
        patients.find(
            p =>
                p.id ===
                prescription.patientID
        );


    const medicines =
        prescription.medicines
            .map(m => `

                <div class="info-box">

                    <label>Medicine</label>

                    <p>
                        ${escapeHTML(m.name)}
                    </p>


                    <label>Dosage</label>

                    <p>
                        ${escapeHTML(m.dosage)}
                    </p>


                    <label>Timing</label>

                    <p>
                        ${getTimingText(m)}
                    </p>


                    <label>Duration</label>

                    <p>
                        ${escapeHTML(m.duration)}
                    </p>


                    <label>Instructions</label>

                    <p>
                        ${escapeHTML(m.instruction)}
                    </p>

                </div>

            `)
            .join("");


    document.getElementById("patientDetailsContent")
        .innerHTML = `

        <div class="history-box">

            <h3>
                Prescription ${escapeHTML(prescription.id)}
            </h3>

            <p>

                <strong>Patient:</strong>

                ${
                    patient
                        ? escapeHTML(patient.name)
                        : "Unknown"
                }

            </p>


            <p>

                <strong>Date:</strong>

                ${formatDate(prescription.date)}

            </p>

        </div>


        <br>


        <div class="patient-info-grid">

            ${medicines}

        </div>


        <div class="history-box">

            <h3>Doctor Notes</h3>

            <p>

                ${
                    escapeHTML(
                        prescription.notes ||
                        "No additional notes."
                    )
                }

            </p>

        </div>

    `;


    document.getElementById(
        "patientDetailsModal"
    ).classList.add("show");

}


/* =====================================================
   GET MEDICINE TIMING
===================================================== */

function getTimingText(medicine) {

    const timings = [];


    if (medicine.morning) {
        timings.push("Morning");
    }


    if (medicine.afternoon) {
        timings.push("Afternoon");
    }


    if (medicine.night) {
        timings.push("Night");
    }


    if (timings.length === 0) {

        return "Not specified";

    }


    return timings.join(", ");

}


/* =====================================================
   STATISTICS
===================================================== */

async function updateStatistics() {
    const totalPatients =
        document.getElementById("totalPatients");

    const totalPrescriptions =
        document.getElementById("totalPrescriptions");

    const totalReports =
        document.getElementById("totalReports");

    const totalRecords =
        document.getElementById("totalRecords");

    try {
       const patientCode = localStorage.getItem("patient_code");

const response = await fetch(
    `/api/dashboard-stats?patient_code=${encodeURIComponent(patientCode)}`
);
const data = await response.json();

console.log("Dashboard stats status:", response.status);
console.log("Dashboard stats response:", data);

if (!response.ok || !data.success) {
    throw new Error(
        data.message || data.error || "Failed to fetch dashboard statistics"
    );
}

        if (totalPatients) {
            totalPatients.textContent = data.total_patients;
        }

        if (totalPrescriptions) {
            totalPrescriptions.textContent = data.total_prescriptions;
        }

        if (totalReports) {
            totalReports.textContent = data.total_reports;
        }

        if (totalRecords) {
            totalRecords.textContent = data.total_records;
        }

    } catch (error) {
        console.error("Statistics loading error:", error);
    }
}
/* =====================================================
   SETTINGS
===================================================== */

function loadSettings() {

    const name =
        document.getElementById(
            "settingsDoctorName"
        );

    const email =
        document.getElementById(
            "settingsEmail"
        );

    const specialization =
        document.getElementById(
            "settingsSpecialization"
        );


    if (name) {
        name.value = doctor.name;
    }


    if (email) {
        email.value = doctor.email;
    }


    if (specialization) {
        specialization.value =
            doctor.specialization;
    }

}


const settingsForm =
    document.getElementById("settingsForm");


if (settingsForm) {

    settingsForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();


            doctor.name =
                document.getElementById(
                    "settingsDoctorName"
                ).value.trim();


            doctor.email =
                document.getElementById(
                    "settingsEmail"
                ).value.trim();


            doctor.specialization =
                document.getElementById(
                    "settingsSpecialization"
                ).value.trim();


            localStorage.setItem(
                "mediqr_doctor",
                JSON.stringify(doctor)
            );


            loadDoctorInfo();


            alert(
                "Settings updated successfully!"
            );

        }
    );

}


/* =====================================================
   LOGOUT
===================================================== */

function logout() {

    const confirmLogout =
        confirm(
            "Are you sure you want to logout?"
        );


    if (!confirmLogout) return;


   window.location.href = "/login.html";

}


/* =====================================================
   DATE FORMAT
===================================================== */

function formatDate(date) {

    if (!date) return "-";


    return new Date(date)
        .toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );

}


/* =====================================================
   SECURITY HELPER
===================================================== */

function escapeHTML(value) {

    if (!value) return "";


    return String(value)

        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


/* =====================================================
   CLOSE MODAL OUTSIDE CLICK
===================================================== */

window.addEventListener(
    "click",
    function (event) {

        document.querySelectorAll(".modal")
            .forEach(modal => {

                if (event.target === modal) {

                    modal.classList.remove("show");

                }

            });

    }
);



// ============================================================
// SCAN PATIENT QR
// ============================================================

async function scanPatientQR() {

    // Get QR data entered by doctor
    const qrDataInput =
        document.getElementById("qrDataInput");

    const qrData =
        qrDataInput.value.trim();


    // Check empty input
    if (!qrData) {

        alert("Please enter QR data.");

        qrDataInput.focus();

        return;
    }


    try {

        // ====================================================
        // Call backend QR Scan API
        // ====================================================

        const response = await fetch(
            `/api/scan-qr?qr_data=${encodeURIComponent(qrData)}`
        );


        const data = await response.json();


        // ====================================================
        // Check API response
        // ====================================================

        if (!data.success) {

            alert(
                data.message ||
                "Patient not found."
            );

            document.getElementById(
                "qrPatientResult"
            ).style.display = "none";

            return;
        }


        // ====================================================
        // Patient data received from backend
        // ====================================================

        const patient = data.patient;


        // ====================================================
        // Display patient information
        // ====================================================

        document.getElementById(
            "qrPatientId"
        ).textContent =
            patient.patient_code || "--";


        document.getElementById(
            "qrPatientName"
        ).textContent =
            patient.name || "--";


        document.getElementById(
            "qrPatientDOB"
        ).textContent =
            patient.date_of_birth || "--";


        document.getElementById(
            "qrPatientGender"
        ).textContent =
            patient.gender || "--";


        document.getElementById(
            "qrPatientBlood"
        ).textContent =
            patient.blood_group || "--";


        document.getElementById(
            "qrPatientPhone"
        ).textContent =
            patient.phone || "--";


        document.getElementById(
            "qrPatientAllergy"
        ).textContent =
            patient.allergy || "--";


        document.getElementById(
            "qrPatientDisease"
        ).textContent =
            patient.existing_disease || "--";


        document.getElementById(
            "qrPatientEmergency"
        ).textContent =
            patient.emergency_phone || "--";


        document.getElementById(
            "qrPatientAddress"
        ).textContent =
            patient.address || "--";


        document.getElementById(
            "qrPatientStatus"
        ).textContent =
            patient.status || "--";


        // ====================================================
        // Show patient result section
        // ====================================================

        document.getElementById(
            "qrPatientResult"
        ).style.display = "block";


    } catch (error) {

        console.error(
            "Scan QR Error:",
            error
        );

        alert(
            "Unable to connect to MediQR backend."
        );

    }

}

// ================= QR CAMERA SCANNER =================

let qrScanner = null;

function startQRScanner() {
    const readerElement = document.getElementById("qr-reader");

    if (!readerElement) {
        alert("QR scanner element not found.");
        return;
    }

    if (qrScanner) {
        return;
    }

    qrScanner = new Html5Qrcode("qr-reader");

    qrScanner.start(
        { facingMode: "environment" },
        {
            fps: 10,
            qrbox: { width: 250, height: 250 }
        },
        async function (decodedText) {
            let patientCode = decodedText;

            try {
                const scannedURL = new URL(decodedText);

                if (scannedURL.searchParams.has("qr_data")) {
                    patientCode =
                        scannedURL.searchParams.get("qr_data");
                }
            } catch (error) {
                // The QR content is not a URL.
            }

            document.getElementById("qrDataInput").value =
                patientCode;

            try {
                await qrScanner.stop();
                qrScanner.clear();
            } catch (error) {
                console.error("Scanner stop error:", error);
            } finally {
                qrScanner = null;
            }

            scanPatientQR();
        },
        function (errorMessage) {
            // Ignore QR scanning errors while searching.
        }
    ).catch(function (error) {
        console.error("Camera error:", error);
        alert("Unable to start the camera. Please check camera permissions.");
        qrScanner = null;
    });
}


async function deletePatient(patientCode) {
    if (!confirm("Are you sure you want to remove this patient?")) {
        return;
    }

    try {
        const response = await fetch(
            `/api/doctor/patients/${encodeURIComponent(patientCode)}`,
            {
                method: "DELETE"
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to remove patient.");
        }

        alert("Patient removed successfully.");

        await fetchPatientsFromDatabase();

    } catch (error) {
        console.error("Delete patient error:", error);
        alert(error.message || "Unable to remove patient.");
    }
}