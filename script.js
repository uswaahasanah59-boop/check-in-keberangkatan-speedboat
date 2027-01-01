// =====================================================
// KONFIGURASI ARMADA & STATE
// =====================================================
const BOATS = [
    "Berkah Dua Putra",
    "Bintang Mahakam",
    "Harapan Baru",
    "Mahakam Express 1",
    "Mahakam Express 2",
    "Sumber Rejeki",
    "Cahaya Melak",
    "Putra Mandiri"
];

let currentBoat = BOATS[0];
let seatStates = {};
let selectedSeat = null;

// Inisialisasi status kursi 1..28 tiap kapal
BOATS.forEach((boat) => {
    seatStates[boat] = Array(28).fill("empty"); // empty | booked | checked
});

// =====================================================
// STICKY HEADER & SCROLL TO TOP
// =====================================================
const publicHeader = document.getElementById("publicHeader");
window.addEventListener("scroll", () => {
    if (!publicHeader) return;
    if (window.scrollY > 30) {
        publicHeader.classList.add("scrolled");
    } else {
        publicHeader.classList.remove("scrolled");
    }
});

function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function scrollToSection(id) {
    showScreen("screen-home");
    setTimeout(() => {
        const el = document.getElementById(id);
        if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }, 60);
}

// =====================================================
// SCROLL REVEAL (IntersectionObserver + GSAP)
// =====================================================
function initScrollReveal() {
    const revealItems = document.querySelectorAll(".reveal-up");

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                    }
                });
            },
            { threshold: 0.14 }
        );
        revealItems.forEach((el) => observer.observe(el));
    } else {
        revealItems.forEach((el) => el.classList.add("is-visible"));
    }

    if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
        gsap.registerPlugin(ScrollTrigger);
    }
}

// =====================================================
// MAGNETIC BUTTON EFFECT
// =====================================================
function initMagneticButtons() {
    const buttons = document.querySelectorAll(".magnetic-btn");
    const strength = 0.28; // kekuatan tarikan magnet

    buttons.forEach((btn) => {
        btn.addEventListener("mousemove", (e) => {
            const rect = btn.getBoundingClientRect();
            const relX = e.clientX - (rect.left + rect.width / 2);
            const relY = e.clientY - (rect.top + rect.height / 2);
            btn.style.transform = `translate(${relX * strength}px, ${relY * strength}px) scale(1.03)`;
        });

        btn.addEventListener("mouseleave", () => {
            btn.style.transform = "translate(0px, 0px) scale(1)";
        });
    });
}

// =====================================================
// NAVIGASI SCREEN & LOADER
// =====================================================
function showScreen(screenId) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    const target = document.getElementById(screenId);
    if (target) target.classList.add("active");

    if (publicHeader) {
        publicHeader.style.display = screenId === "screen-home" ? "flex" : "none";
    }
    window.scrollTo({ top: 0, behavior: "auto" });
}

function navigateWithLoading(screenId, message = "Memuat halaman...") {
    const loader = document.getElementById("pageLoader");
    const loaderText = document.getElementById("pageLoaderText");
    if (loader && loaderText) {
        loaderText.textContent = message;
        loader.classList.add("active");
    }
    setTimeout(() => {
        showScreen(screenId);
        if (loader) loader.classList.remove("active");
    }, 350);
}

function goHomeWithLoading() {
    navigateWithLoading("screen-home", "Kembali ke Beranda...");
}

function goToSeatMap() {
    navigateWithLoading("screen-public-seats", "Memuat Denah Kursi...");
    renderPublicSeats();
}

function toggleLpDrawer(force) {
    const overlay = document.getElementById("lpDrawerOverlay");
    if (!overlay) return;
    if (typeof force === "boolean") {
        overlay.classList.toggle("open", force);
    } else {
        overlay.classList.toggle("open");
    }
}

// =====================================================
// TOAST
// =====================================================
let toastTimer;
function showToast(msg) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

// =====================================================
// LOGIN
// =====================================================
function togglePassword() {
    const pw = document.getElementById("password");
    const btn = document.getElementById("togglePwBtn");
    if (!pw || !btn) return;
    if (pw.type === "password") {
        pw.type = "text";
        btn.textContent = "Sembunyi";
    } else {
        pw.type = "password";
        btn.textContent = "Lihat";
    }
}

function quickGuestAccess() {
    navigateWithLoading("screen-boats", "Masuk ke Daftar Speedboat...");
}

function logout() {
    navigateWithLoading("screen-home", "Keluar dari sistem...");
}

document.addEventListener("DOMContentLoaded", () => {
    initScrollReveal();
    initMagneticButtons();

    // Isi dropdown & daftar armada
    const publicSelect = document.getElementById("publicBoatSelect");
    const boatListContainer = document.getElementById("boatListContainer");

    if (publicSelect) {
        publicSelect.innerHTML = BOATS.map((b) => `<option value="${b}">${b}</option>`).join("");
    }
    if (boatListContainer) {
        boatListContainer.innerHTML = BOATS.map(
            (b) => `<button type="button" class="boat-btn magnetic-btn" onclick="selectBoat('${b}')">${b}</button>`
        ).join("");
    }

    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const user = document.getElementById("username").value.trim();
            const pass = document.getElementById("password").value.trim();
            const err = document.getElementById("loginError");

            if (user === "petugas" && pass === "dermaga123") {
                if (err) err.textContent = "";
                navigateWithLoading("screen-boats", "Login berhasil...");
            } else {
                if (err) err.textContent = "Username atau kata sandi salah.";
                showToast("Gunakan petugas / dermaga123");
            }
        });
    }

    renderPublicSeats();
    renderOpsSeats();
});

// =====================================================
// DENAH KURSI & OPERASIONAL
// =====================================================
function switchPublicBoat(boatName) {
    currentBoat = boatName;
    renderPublicSeats();
}

function selectBoat(boatName) {
    currentBoat = boatName;
    const opsTitle = document.getElementById("opsBoatName");
    if (opsTitle) opsTitle.textContent = boatName;
    renderOpsSeats();
    navigateWithLoading("screen-ops", `Membuka ${boatName}...`);
}

function renderPublicSeats() {
    const grid = document.getElementById("publicSeatsGrid");
    const availEl = document.getElementById("publicAvailCount");
    if (!grid) return;

    const states = seatStates[currentBoat] || Array(28).fill("empty");
    const emptyCount = states.filter((s) => s === "empty").length;
    if (availEl) availEl.textContent = emptyCount;

    grid.innerHTML = states
        .map((st, idx) => `<div class="seat ${st !== "empty" ? st : ""}">${idx + 1}</div>`)
        .join("");
}

function renderOpsSeats() {
    const grid = document.getElementById("seats");
    const countEl = document.getElementById("count");
    const fillEl = document.getElementById("progressFill");
    if (!grid) return;

    const states = seatStates[currentBoat] || Array(28).fill("empty");
    const checkedCount = states.filter((s) => s === "checked").length;

    if (countEl) countEl.textContent = `${checkedCount} / 28`;
    if (fillEl) fillEl.style.width = `${(checkedCount / 28) * 100}%`;

    grid.innerHTML = states
        .map(
            (st, idx) =>
                `<div class="seat ${st !== "empty" ? st : ""}" onclick="toggleSeatOps(${idx})">${idx + 1}</div>`
        )
        .join("");
}

function toggleSeatOps(index) {
    const states = seatStates[currentBoat];
    if (!states) return;
    if (states[index] === "empty") states[index] = "booked";
    else if (states[index] === "booked") states[index] = "checked";
    else states[index] = "empty";

    renderOpsSeats();
    renderPublicSeats();
}

function resetData() {
    seatStates[currentBoat] = Array(28).fill("empty");
    renderOpsSeats();
    renderPublicSeats();
    showToast(`Boarding ${currentBoat} direset.`);
}

function clearHistory() {
    showToast(`Riwayat ${currentBoat} dibersihkan.`);
}

function exportDailyExcel() {
    showToast("Fitur export Excel siap digunakan.");
}

function closePrint() {
    const modal = document.getElementById("printModal");
    if (modal) modal.classList.remove("open");
}

function downloadTicket() { showToast("Menyimpan tiket..."); }
function copyTicketText() { showToast("Teks tiket disalin."); }
function cancelSelectedSeat() { closePrint(); }
