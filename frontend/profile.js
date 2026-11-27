// =====================================
// MediQR Profile Page
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    const patientCode = localStorage.getItem("patient_code");

    if (!patientCode) {
        alert("Patient login information not found.");
        window.location.href = "login.html";
        return;
    }

    // Fetch patient profile from backend
    fetch(`/api/profile?patient_code=${patientCode}`)
        .then(response => response.json())
        .then(data => {

            if (!data.success) {
                alert(data.message || "Unable to load profile.");
                return;
            }

            const patient = data.patient;

            // Profile Card
            document.getElementById("profileName").textContent =
                patient.name;

            document.getElementById("profilePatientCode").textContent =
                patient.patient_id;

            document.getElementById("profileStatus").textContent =
                patient.status === "Active"
                    ? "🟢 Active"
                    : "🔴 Inactive";


            // Personal Information
            document.getElementById("fullName").textContent =
                patient.name;

            document.getElementById("dateOfBirth").textContent =
                patient.date_of_birth;

            document.getElementById("gender").textContent =
                patient.gender;

            document.getElementById("phone").textContent =
                patient.phone;

            document.getElementById("email").textContent =
                patient.email;


            // Medical Information
            document.getElementById("bloodGroup").textContent =
                patient.blood_group;

            document.getElementById("height").textContent =
                String(patient.height ?? "").replace(" cm", "")

            document.getElementById("weight").textContent =
                String(patient.weight ?? "").replace(" kg", "")

            document.getElementById("allergies").textContent =
                patient.allergies;

            document.getElementById("chronicDisease").textContent =
                patient.chronic_disease;


            // Emergency Contact
            document.getElementById("emergencyName").textContent =
                patient.emergency_name;

            document.getElementById("emergencyRelation").textContent =
                patient.emergency_relation;

            document.getElementById("emergencyPhone").textContent =
                patient.emergency_phone;


            // Address
            document.getElementById("state").textContent =
                patient.state;

            document.getElementById("city").textContent =
                patient.city;

            document.getElementById("address").textContent =
                patient.address;

        })
        .catch(error => {

            console.error("Profile API Error:", error);

            alert("Unable to connect to MediQR backend.");

        });


    // =========================
// Edit Profile
// =========================

const editBtn = document.getElementById("editProfileBtn");
const editModal = document.getElementById("editProfileModal");
const cancelEditBtn = document.getElementById("cancelEditBtn");

editBtn.addEventListener("click", () => {

    // Put current profile data into form
    document.getElementById("editName").value =
        document.getElementById("fullName").textContent;

    document.getElementById("editPhone").value =
        document.getElementById("phone").textContent;

    document.getElementById("editEmail").value =
        document.getElementById("email").textContent;

    document.getElementById("editHeight").value =
        document.getElementById("height").textContent.replace(" cm", "");

    document.getElementById("editWeight").value =
        document.getElementById("weight").textContent.replace(" kg", "");

    document.getElementById("editAllergies").value =
        document.getElementById("allergies").textContent;

    document.getElementById("editAddress").value =
        document.getElementById("address").textContent;

    // Show modal
    editModal.style.display = "flex";
});


// Cancel button
cancelEditBtn.addEventListener("click", () => {

    editModal.style.display = "none";

});


// =========================
// Save Profile Changes
// =========================

const saveProfileBtn = document.getElementById("saveProfileBtn");

saveProfileBtn.addEventListener("click", async () => {

    const patientCode = localStorage.getItem("patient_code");

    const updatedProfile = {
        patient_code: patientCode,
        name: document.getElementById("editName").value.trim(),
        phone: document.getElementById("editPhone").value.trim(),
        email: document.getElementById("editEmail").value.trim(),
        height: document.getElementById("editHeight").value,
        weight: document.getElementById("editWeight").value,
        allergies: document.getElementById("editAllergies").value.trim(),
        address: document.getElementById("editAddress").value.trim()
    };

    try {

        const response = await fetch("/api/update-profile", {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(updatedProfile)
        });

        const data = await response.json();

        if (data.success) {

            alert("Profile updated successfully!");

            editModal.style.display = "none";

            location.reload();

        } else {

            alert(data.message || "Unable to update profile.");

        }

    } catch (error) {

        console.error("Update Profile Error:", error);

        alert("Unable to connect to MediQR backend.");

    }

});
const photoInput = document.getElementById("photoInput");
const profilePhoto = document.getElementById("profilePhoto");


if (photoInput && profilePhoto) {
    loadProfilePhoto();

    photoInput.addEventListener("change", function () {
        const file = this.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please select an image.");
            return;
        }

        const reader = new FileReader();

        reader.onload = function (event) {
            localStorage.setItem("profilePhoto", event.target.result);
            loadProfilePhoto();
            alert("Profile photo saved!");
        };

        reader.readAsDataURL(file);
    });
}

function loadProfilePhoto() {
    const savedPhoto = localStorage.getItem("profilePhoto");
    const profilePhoto = document.getElementById("profilePhoto");

    if (savedPhoto && profilePhoto) {
        profilePhoto.src = savedPhoto;
        profilePhoto.style.display = "inline-block";
    } else if (profilePhoto) {
        profilePhoto.removeAttribute("src");
        profilePhoto.style.display = "none";
    }
}

photoInput.addEventListener("change", function () {
    const file = this.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Please select an image.");
        return;
    }

    const reader = new FileReader();

    reader.onload = function (event) {
    localStorage.setItem("profilePhoto", event.target.result);
    loadProfilePhoto();
    alert("Profile photo saved!");
};

    reader.readAsDataURL(file);
});

});