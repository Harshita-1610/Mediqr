// ======================================
// MediQR Settings
// ======================================


// Notification Preferences

document.addEventListener("DOMContentLoaded", function () {

    const medicalUpdates =
        document.getElementById("medicalUpdates");

    const prescriptionReminders =
        document.getElementById("prescriptionReminders");

    if (!medicalUpdates || !prescriptionReminders) {
        return;
    }

    // Load saved settings
    medicalUpdates.checked =
        localStorage.getItem("medicalUpdates") !== "false";

    prescriptionReminders.checked =
        localStorage.getItem("prescriptionReminders") !== "false";

    // Save Medical Updates setting
    medicalUpdates.addEventListener("change", function () {
        localStorage.setItem(
            "medicalUpdates",
            medicalUpdates.checked
        );
    });

    // Save Prescription Reminders setting
    prescriptionReminders.addEventListener("change", function () {
        localStorage.setItem(
            "prescriptionReminders",
            prescriptionReminders.checked
        );
    });

});


// Navigation

function goTo(page) {

    window.location.href = page;

}


// Change Password

function changePassword() {

    const newPassword =
        prompt("Enter your new password:");

    if (newPassword === null) {
        return;
    }

    if (newPassword.trim().length < 6) {

        alert(
            "Password must contain at least 6 characters."
        );

        return;
    }

    alert(
        "Password updated successfully!"
    );

}


// Logout

function logout() {

    const confirmLogout =
        confirm("Are you sure you want to logout?");

    if (!confirmLogout) {
        return;
    }

    localStorage.removeItem("userRole");
    localStorage.removeItem("selectedPatientId");

    window.location.href =
        "login.html";

}