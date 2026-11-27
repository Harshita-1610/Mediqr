function logout() {

    const confirmLogout = confirm("Are you sure you want to logout?");

    if (!confirmLogout) {
        return;
    }

    // Remove MediQR login information
    localStorage.removeItem("patient_code");
    localStorage.removeItem("patient_name");
    localStorage.removeItem("patient_email");

    // Go to login page
    window.location.href = "/login.html";
}

const savedPhoto = localStorage.getItem("profilePhoto");
const dashboardPhoto = document.getElementById("dashboardProfilePhoto");

if (savedPhoto && dashboardPhoto) {
    dashboardPhoto.src = savedPhoto;
    dashboardPhoto.style.display = "block";
} else if (dashboardPhoto) {
    dashboardPhoto.style.display = "none";
}

document.addEventListener("DOMContentLoaded", function () {
    const savedPhoto = localStorage.getItem("profilePhoto");
    const dashboardPhoto = document.getElementById("dashboardProfilePhoto");

    if (savedPhoto && dashboardPhoto) {
        dashboardPhoto.src = savedPhoto;
        dashboardPhoto.style.display = "block";
    } else if (dashboardPhoto) {
        dashboardPhoto.style.display = "none";
    }
});

document.addEventListener("DOMContentLoaded", function () {
    const savedPhoto = localStorage.getItem("profilePhoto");
    const dashboardPhoto = document.getElementById("dashboardProfilePhoto");

    if (savedPhoto && dashboardPhoto) {
        dashboardPhoto.src = savedPhoto;
        dashboardPhoto.style.display = "block";
    } else if (dashboardPhoto) {
        dashboardPhoto.style.display = "none";
    }
});
document.addEventListener("DOMContentLoaded", function () {
    const savedPhoto = localStorage.getItem("profilePhoto");
    const dashboardPhoto = document.getElementById("dashboardProfilePhoto");

    if (savedPhoto && dashboardPhoto) {
        dashboardPhoto.src = savedPhoto;
        dashboardPhoto.style.display = "block";
    }
});