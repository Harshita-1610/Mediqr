document.addEventListener("DOMContentLoaded", () => {

    const patientCode = localStorage.getItem("patient_code");

    if (!patientCode) {
        alert("Patient login information not found.");
        window.location.href = "login.html";
        return;
    }

    loadQRProfile(patientCode);

});


// ============================================================
// LOAD PATIENT + QR INFORMATION
// ============================================================

async function loadQRProfile(patientCode) {

    try {

        // ====================================================
        // 1. Get patient information from backend
        // ====================================================

        const profileResponse = await fetch(
            `/api/profile?patient_code=${encodeURIComponent(patientCode)}`
        );

        const profileData = await profileResponse.json();

        if (!profileData.success) {

            alert(
                profileData.message ||
                "Unable to load patient information."
            );

            return;
        }

        const patient = profileData.patient;


        // ====================================================
        // 2. Display patient information
        // ====================================================

        document.getElementById("patientName").textContent =
            patient.name;

        document.getElementById("patientId").textContent =
            patient.patient_id;

        document.getElementById("bloodGroup").textContent =
            patient.blood_group;

        document.getElementById("emergencyContact").textContent =
            patient.emergency_phone;

        document.getElementById("patientStatus").textContent =
            patient.status;


        // ====================================================
        // 3. Get QR information from backend
        // ====================================================

        const qrResponse = await fetch(
            `/api/qr?patient_code=${encodeURIComponent(patientCode)}`
        );

        const qrData = await qrResponse.json();

        if (!qrData.success) {

            alert(
                qrData.message ||
                "Unable to load QR information."
            );

            return;
        }

        const qr = qrData.qr;


        // ====================================================
        // 4. Display QR database information
        // ====================================================

        document.getElementById("generatedDate").textContent =
            qr.generated_at;

        document.getElementById("patientStatus").textContent =
            qr.status;


        // ====================================================
        // 5. Generate QR image
        // ====================================================

        const qrImage =
            document.getElementById("qrImage");

const scanUrl =
    `http://10.72.184.50:5000/scan-qr.html?qr_data=${encodeURIComponent(qr.qr_data)}`;

qrImage.src =
    `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(scanUrl)}`;

    } catch (error) {

        console.error("QR API Error:", error);

        alert(
            "Unable to connect to MediQR backend."
        );

    }

}


// ============================================================
// COPY PATIENT ID
// ============================================================

const copyBtn = document.getElementById("copyBtn");

if (copyBtn) {

    copyBtn.addEventListener("click", async () => {

        const patientId =
            document.getElementById("patientId").textContent;

        try {

            await navigator.clipboard.writeText(patientId);

            alert("Patient ID copied successfully!");

        } catch (error) {

            console.error("Copy Error:", error);

            alert("Unable to copy Patient ID.");

        }

    });

}


// ============================================================
// PRINT QR
// ============================================================

const printBtn = document.getElementById("printBtn");

if (printBtn) {

    printBtn.addEventListener("click", () => {

        window.print();

    });

}


// ============================================================
// SHARE PATIENT ID
// ============================================================

const shareBtn = document.getElementById("shareBtn");

if (shareBtn) {

    shareBtn.addEventListener("click", async () => {

        const patientId =
            document.getElementById("patientId").textContent;

        const shareData = {

            title: "MediQR Medical Record",

            text:
                `My MediQR Patient ID is ${patientId}`

        };


        try {

            if (navigator.share) {

                await navigator.share(shareData);

            } else {

                alert(
                    "Sharing is not supported on this browser."
                );

            }

        } catch (error) {

            console.log("Share cancelled.");

        }

    });

}


// ============================================================
// DOWNLOAD QR IMAGE
// ============================================================

const downloadBtn = document.getElementById("downloadBtn");

if (downloadBtn) {

    downloadBtn.addEventListener("click", async () => {

        const qrImage =
            document.getElementById("qrImage");

        try {

            const response =
                await fetch(qrImage.src);

            if (!response.ok) {

                throw new Error(
                    "Unable to fetch QR image."
                );

            }

            const blob =
                await response.blob();

            const url =
                URL.createObjectURL(blob);


            const patientId =
                document.getElementById("patientId").textContent;


            const link =
                document.createElement("a");

            link.href = url;

            link.download =
                `MediQR_${patientId}.png`;


            document.body.appendChild(link);

            link.click();

            document.body.removeChild(link);

            URL.revokeObjectURL(url);


        } catch (error) {

            console.error(
                "QR Download Error:",
                error
            );

            alert(
                "Unable to download QR code."
            );

        }

    });

}