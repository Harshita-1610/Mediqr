document.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(window.location.search);
    const qrData = params.get("qr_data");
    const message = document.getElementById("message");
    const patientInfo = document.getElementById("patientInfo");

    if (!qrData) {
        message.textContent = "QR data not found.";
        return;
    }

    loadPatientData(qrData);
});

async function loadPatientData(qrData) {
    const message = document.getElementById("message");
    const patientInfo = document.getElementById("patientInfo");

    message.style.display = "block";
    message.textContent = "Loading patient information...";
    patientInfo.style.display = "none";

    try {
        const response = await fetch(
            `/api/scan-qr?qr_data=${encodeURIComponent(qrData)}`
        );

        if (!response.ok) {
            throw new Error(`Server returned status ${response.status}`);
        }

        const data = await response.json();

        if (!data.success || !data.patient) {
            message.textContent = data.message || "Patient not found.";
            return;
        }

        const patient = data.patient;

        document.getElementById("patientId").textContent =
            patient.patient_code || "--";

        document.getElementById("patientName").textContent =
            patient.name || "--";

        document.getElementById("dob").textContent =
            patient.date_of_birth || "--";

        document.getElementById("gender").textContent =
            patient.gender || "--";

        document.getElementById("bloodGroup").textContent =
            patient.blood_group || "--";

        document.getElementById("phone").textContent =
            patient.phone || "--";

        document.getElementById("allergy").textContent =
            patient.allergy || "--";

        document.getElementById("disease").textContent =
            patient.existing_disease || "--";

        document.getElementById("emergency").textContent =
            patient.emergency_phone || "--";

        document.getElementById("address").textContent =
            patient.address || "--";

        message.style.display = "none";
        patientInfo.style.display = "block";

    } catch (error) {
        console.error("Scan QR Error:", error);
        message.style.display = "block";
        message.textContent =
            "Unable to load patient information. Please try again.";
    }
}