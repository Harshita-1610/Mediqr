document.addEventListener("DOMContentLoaded", () => {

    const patientCode = localStorage.getItem("patient_code");

    if (!patientCode) {
        alert("Patient login information not found.");
        window.location.href = "login.html";
        return;
    }

    loadPrescriptions(patientCode);
});


async function loadPrescriptions(patientCode) {

    try {

        const response = await fetch(
            `/api/prescriptions?patient_code=${patientCode}`
        );

        const data = await response.json();

        if (!data.success) {
            alert(data.message || "Unable to load prescriptions.");
            return;
        }

        if (!data.prescriptions || data.prescriptions.length === 0) {

            alert("No prescriptions found.");

            return;
        }

        // Get the latest prescription
        const prescription = data.prescriptions[0];


        // -----------------------------
        // Doctor Details
        // -----------------------------

        document.getElementById("doctorName").textContent =
            prescription.doctor_name;

        document.getElementById("hospitalName").textContent =
            prescription.hospital_name;

        document.getElementById("prescriptionId").textContent =
            "PR-" + String(prescription.prescription_id).padStart(3, "0");

        document.getElementById("prescriptionDate").textContent =
            prescription.date;


        // -----------------------------
        // Prescription Status
        // -----------------------------

        const statusElement =
            document.querySelector(".status");

        if (statusElement) {

            statusElement.textContent =
                "● " + prescription.status;

        }


        // -----------------------------
        // Medicines
        // -----------------------------

        const medicineTableBody =
            document.getElementById("medicineTableBody");

        medicineTableBody.innerHTML = "";


        prescription.medicines.forEach(medicine => {

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${medicine.medicine_name}</td>

                <td>${medicine.dosage}</td>

                <td>${medicine.morning ? "✔" : "✖"}</td>

                <td>${medicine.afternoon ? "✔" : "✖"}</td>

                <td>${medicine.night ? "✔" : "✖"}</td>

                <td>${medicine.duration}</td>

                <td>${medicine.instruction}</td>
            `;

            medicineTableBody.appendChild(row);

        });


        // -----------------------------
        // Doctor Notes
        // -----------------------------

        const doctorNotes =
            document.getElementById("doctorNotes");

        doctorNotes.innerHTML = "";

        const note = document.createElement("li");

        note.textContent =
            prescription.doctor_notes;

        doctorNotes.appendChild(note);


    } catch (error) {

        console.error(
            "Prescription API Error:",
            error
        );

        alert(
            "Unable to connect to MediQR backend."
        );

    }

}


const downloadBtn = document.getElementById("downloadBtn");

if (downloadBtn) {
    downloadBtn.addEventListener("click", () => {
        window.print();
    });
}