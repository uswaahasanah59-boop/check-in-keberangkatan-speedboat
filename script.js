// ================= KONFIGURASI =================
const AUTH_USER = "petugas";
const AUTH_PASS = "dermaga123";

const BOATS = [
    "Berkah Dua Putra",
    "Berkah Nur Anisah",
    "Berkah Tiga Saudara",
    "Berkah Doa Ibu",
    "Sb Kubarca",
    "Transs Sendawar",
    "Berkah Tiga Dara",
    "Berkah Bersaudara 02"
];

const BASE_TOPIC = "dermaga_mahakam/ticketing_sistem/";
const BASE_KEY = "speedboat_data_";
const HISTORY_KEY = "history_data_";
const MAX_SEATS = 28;

const clientId = 'loket_' + Math.random().toString(16).substr(2, 8);
const client = mqtt.connect('wss://broker.emqx.io:8084/mqtt', { clientId: clientId });

let currentBoat = BOATS[0];
let seatsData = {};
let publicBoat = BOATS[0];
let publicSeatsData = {};
let historyData = [];
let currentlySelectedSeat = null;
let currentlySelectedSpeed = "";

// ================= LENIS SMOOTH SCROLL =================
let lenis;
if (typeof Lenis !== "undefined") {
    lenis = new Lenis({
        duration: 1.2,
        smoothWheel: true,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
    });
    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
}

// ================= GSAP + SCROLLTRIGGER =================
function initGsapAnimations() {
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    document.querySelectorAll('.split-words').forEach(el => {
        if (el.dataset.splitted) return;
        const words = el.innerText.trim().split(/\s+/);
        el.innerHTML = words.map(w => `<span class="word">${w}</span>`).join(' ');
        el.dataset.splitted = "1";

        gsap.from(el.querySelectorAll('.word'), {
            y: 28,
            opacity: 0,
            duration: 0.7,
            stagger: 0.06,
            ease: "power3.out",
            scrollTrigger: {
                trigger: el,
                start: "top 88%",
                toggleActions: "play none none none"
            }
        });
    });
}

// ================= LOTTIE + FALLBACK SVG =================
function initLottieFeature() {
    const container = document.getElementById('lottieFeature');
    if (!container) return;

    const showSvgFallback = () => {
        container.innerHTML = `
            <svg viewBox="0 0 120 120" width="120" height="120" aria-label="Animasi Fitur Sistem">
                <circle cx="60" cy="60" r="18" fill="none" stroke="#1d4ed8" stroke-width="5">
                    <animate attributeName="r" values="16;50" dur="3.2s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="1;0" dur="3.2s" repeatCount="indefinite" />
                </circle>
                <circle cx="60" cy="60" r="18" fill="none" stroke="#0c2340" stroke-width="3">
                    <animate attributeName="r" values="16;50" dur="3.2s" begin="1.6s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.9;0" dur="3.2s" begin="1.6s" repeatCount="indefinite" />
                </circle>
                <rect x="44" y="44" width="32" height="32" rx="4" fill="#facc15" stroke="#0f172a" stroke-width="4">
                    <animateTransform attributeName="transform" type="rotate" from="0 60 60" to="360 60 60" dur="8s" repeatCount="indefinite" />
                </rect>
                <circle cx="60" cy="60" r="6" fill="#0f172a" />
            </svg>
        `;
    };

    if (typeof lottie === "undefined") {
        showSvgFallback();
        return;
    }

    try {
        const anim = lottie.loadAnimation({
            container: container,
            renderer: 'svg',
            loop: true,
            autoplay: true,
            animationData: {
                v: "5.7.4", fr: 30, ip: 0, op: 90, w: 200, h: 200, nm: "RadarBauhaus", ddd: 0, assets: [],
                layers: [
                    {
                        ddd: 0, ind: 1, ty: 4, nm: "Ring1", sr: 1, ip: 0, op: 90, st: 0, bm: 0,
                        ks: {
                            o: { a: 1, k: [{ t: 0, s: [90], e: [0] }, { t: 90, s: [0] }] },
                            r: { a: 0, k: 0 },
                            p: { a: 0, k: [100, 100, 0] },
                            a: { a: 0, k: [0, 0, 0] },
                            s: { a: 1, k: [{ t: 0, s: [30, 30, 100], e: [120, 120, 100] }, { t: 90, s: [120, 120, 100] }] }
                        },
                        shapes: [
                            { ty: "el", p: { a: 0, k: [0, 0] }, s: { a: 0, k: [120, 120] }, nm: "Ellipse" },
                            { ty: "st", c: { a: 0, k: [0.11, 0.31, 0.85, 1] }, o: { a: 0, k: 100 }, w: { a: 0, k: 8 }, nm: "Stroke" }
                        ]
                    },
                    {
                        ddd: 0, ind: 2, ty: 4, nm: "Core", sr: 1, ip: 0, op: 90, st: 0, bm: 0,
                        ks: {
                            o: { a: 0, k: 100 },
                            r: { a: 1, k: [{ t: 0, s: [0], e: [360] }, { t: 90, s: [360] }] },
                            p: { a: 0, k: [100, 100, 0] },
                            a: { a: 0, k: [0, 0, 0] },
                            s: { a: 0, k: [100, 100, 100] }
                        },
                        shapes: [
                            { ty: "rc", p: { a: 0, k: [0, 0] }, s: { a: 0, k: [48, 48] }, r: { a: 0, k: 4 }, nm: "Square" },
                            { ty: "fl", c: { a: 0, k: [0.98, 0.8, 0.08, 1] }, o: { a: 0, k: 100 }, nm: "Fill" },
                            { ty: "st", c: { a: 0, k: [0.06, 0.09, 0.16, 1] }, o: { a: 0, k: 100 }, w: { a: 0, k: 6 }, nm: "Stroke" }
                        ]
                    }
                ]
            }
        });
        anim.setSpeed(0.45);
    } catch (e) {
        showSvgFallback();
    }
}

// ================= TOAST & NAVIGASI =================
let toastTimer;
function showToast(msg, type = "") {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.className = "show " + type;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.className = ""; }, 2800);
}

function setActiveNav(key) {
    document.querySelectorAll('.lp-nav-btn').forEach(btn => {
        btn.classList.toggle('active-nav', btn.dataset.nav === key);
    });
}

function navigateWithLoading(id, label = "Memuat halaman...") {
    const loader = document.getElementById('pageLoader');
    const loaderText = document.getElementById('pageLoaderText');
    if (loaderText) loaderText.textContent = label;
    loader.classList.add('show');
    setTimeout(() => {
        showScreen(id);
        loader.classList.remove('show');
    }, 350);
}

function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    const header = document.getElementById('publicHeader');
    if (header) header.classList.toggle('hidden', id !== 'screen-home');
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (lenis) lenis.scrollTo(0, { immediate: true });
}

function scrollToTop() {
    if (!document.getElementById('screen-home').classList.contains('active')) {
        showScreen('screen-home');
    }
    if (lenis) {
        lenis.scrollTo(0, { immediate: false });
    } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setActiveNav('home');
}

function scrollToSection(sectionId) {
    if (!document.getElementById('screen-home').classList.contains('active')) {
        showScreen('screen-home');
    }
    setTimeout(() => {
        if (sectionId === 'section-home') {
            scrollToTop();
            return;
        }
        const target = document.getElementById(sectionId);
        if (!target) return;
        if (lenis) {
            lenis.scrollTo(target, { offset: -66 });
        } else {
            target.scrollIntoView({ behavior: 'smooth' });
        }
        if (sectionId === 'section-info') setActiveNav('info');
        if (sectionId === 'section-about') setActiveNav('about');
    }, 60);
}

function goHomeWithLoading() {
    navigateWithLoading('screen-home', 'Memuat halaman Home...');
    setActiveNav('home');
}

function goToSeatMap() {
    const selectEl = document.getElementById('publicBoatSelect');
    if (selectEl.options.length === 0) {
        BOATS.forEach(boat => {
            const opt = document.createElement('option');
            opt.value = boat;
            opt.textContent = boat + " (Samarinda → Melak)";
            selectEl.appendChild(opt);
        });
    }
    switchPublicBoat(selectEl.value || BOATS[0]);
    navigateWithLoading('screen-public-seats', 'Memuat Denah Kursi...');
}

function toggleLpDrawer(force) {
    const overlay = document.getElementById('lpDrawerOverlay');
    if (typeof force === 'boolean') overlay.classList.toggle('open', force);
    else overlay.classList.toggle('open');
}

// ================= DENAH KURSI PUBLIK =================
function switchPublicBoat(boatName) {
    if (publicBoat) client.unsubscribe(BASE_TOPIC + 'state/' + publicBoat);
    publicBoat = boatName;
    publicSeatsData = JSON.parse(localStorage.getItem(BASE_KEY + publicBoat) || "{}");
    renderPublicSeats();
    client.subscribe(BASE_TOPIC + 'state/' + publicBoat);
}

function renderPublicSeats() {
    let occupied = 0;
    const g = document.getElementById("publicSeatsGrid");
    g.innerHTML = "";
    const createReadOnlySeat = (i) => {
        const d = document.createElement("div");
        const sData = publicSeatsData[i];
        d.style.cursor = "default";
        if (sData && sData.status === "boarded") { d.className = "seat used"; d.textContent = "✓ " + i; occupied++; }
        else if (sData && sData.status === "booked") { d.className = "seat booked"; d.textContent = "• " + i; occupied++; }
        else { d.className = "seat"; d.textContent = i; }
        return d;
    };
    const seat1 = createReadOnlySeat(1); seat1.style.gridColumn = "span 3"; g.appendChild(seat1);
    const motoris = document.createElement("div"); motoris.className = "seat motoris"; motoris.style.gridColumn = "span 3"; motoris.textContent = "Motoris"; g.appendChild(motoris);
    for (let i = 2; i <= MAX_SEATS; i++) {
        const seatEl = createReadOnlySeat(i); seatEl.style.gridColumn = i <= 7 ? "span 3" : "span 2"; g.appendChild(seatEl);
    }
    document.getElementById("publicAvailCount").textContent = (MAX_SEATS - occupied);
}

// ================= LOGIN =================
function togglePassword() {
    const pw = document.getElementById('password');
    const btn = document.getElementById('togglePwBtn');
    const show = pw.type === 'password';
    pw.type = show ? 'text' : 'password';
    if (btn) btn.textContent = show ? 'Sembunyi' : 'Lihat';
}

function quickGuestAccess() {
    document.getElementById('loginError').style.display = 'none';
    sessionStorage.setItem('loggedIn', '1');
    renderBoatList();
    navigateWithLoading('screen-boats', 'Masuk tanpa kata sandi...');
    showToast("Masuk cepat tanpa kata sandi aktif", "success");
}

document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const u = document.getElementById('username').value.trim();
    const p = document.getElementById('password').value;
    const remember = document.getElementById('rememberMe').checked;
    const err = document.getElementById('loginError');

    if (!u && !p) {
        err.innerHTML = 'Nama pengguna dan kata sandi masih kosong. Anda bisa mengisi <b>petugas / dermaga123</b> atau klik <b>Masuk tanpa kata sandi?</b>.';
        err.style.display = 'block';
        return;
    }
    if (u && !p) {
        err.innerHTML = 'Kata sandi belum diisi. Ingin langsung masuk? Klik <b>Masuk tanpa kata sandi?</b> di bawah.';
        err.style.display = 'block';
        return;
    }
    if (u === AUTH_USER && p === AUTH_PASS) {
        err.style.display = 'none';
        sessionStorage.setItem('loggedIn', '1');
        if (remember) localStorage.setItem('loggedIn', '1');
        else localStorage.removeItem('loggedIn');
        renderBoatList();
        navigateWithLoading('screen-boats', 'Memuat daftar speedboat...');
        showToast("Berhasil masuk sebagai petugas", "success");
    } else {
        err.innerHTML = 'Nama pengguna atau kata sandi belum cocok. Gunakan tombol <b>Lihat</b> untuk cek ketikan, atau klik <b>Masuk tanpa kata sandi?</b>.';
        err.style.display = 'block';
    }
});

function logout() {
    sessionStorage.removeItem('loggedIn');
    localStorage.removeItem('loggedIn');
    goHomeWithLoading();
    showToast("Anda telah keluar");
}

// ================= DAFTAR SPEEDBOAT =================
function renderBoatList() {
    const container = document.getElementById('boatListContainer');
    container.innerHTML = '';
    BOATS.forEach(boat => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'boat-item';
        btn.innerHTML = `<div><div class="boat-item-name">${escapeHtml(boat)}</div><div class="boat-item-sub">Samarinda → Melak • 28 Kursi</div></div><span class="boat-arrow">→</span>`;
        btn.onclick = () => {
            switchBoat(boat);
            document.getElementById('opsBoatName').textContent = boat;
            navigateWithLoading('screen-ops', 'Memuat Operasional ' + boat + '...');
        };
        container.appendChild(btn);
    });
}

// ================= AUDIO, MQTT, OPERASIONAL =================
function playAudioBeep(type) {
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.frequency.setValueAtTime(type === 'success' ? 880 : 220, audioCtx.currentTime);
        gain.gain.setValueAtTime(type === 'success' ? 0.15 : 0.3, audioCtx.currentTime);
        osc.start(); osc.stop(audioCtx.currentTime + (type === 'success' ? 0.15 : 0.35));
    } catch (e) {}
}

client.on('connect', () => {
    ['db-status', 'public-db-status'].forEach(id => {
        const el = document.getElementById(id);
        if (el) { el.innerHTML = '<span class="status-dot"></span> ONLINE'; el.className = "status-pill online"; }
    });
    client.subscribe(BASE_TOPIC + 'logs');
    client.subscribe(BASE_TOPIC + 'scan_iot');
    switchBoat(currentBoat);
    client.subscribe(BASE_TOPIC + 'state/' + publicBoat);
});

client.on('offline', () => {
    ['db-status', 'public-db-status'].forEach(id => {
        const el = document.getElementById(id);
        if (el) { el.innerHTML = '<span class="status-dot"></span> OFFLINE'; el.className = "status-pill"; }
    });
});

client.on('message', (topic, message) => {
    const payload = message.toString();
    if (topic === BASE_TOPIC + 'scan_iot') {
        const iotBadge = document.getElementById('iotStatusBadge');
        const iotText = document.getElementById('iotStatusText');
        const iotDot = document.getElementById('iotDot');
        iotBadge.textContent = "Terhubung";
        iotBadge.className = "iot-badge connected";
        if (iotDot) iotDot.className = "iot-indicator-circle online";
        iotText.textContent = "Aktivitas terakhir dari ESP32 + GM66 pada " + new Date().toLocaleTimeString('id-ID');
        checkTicket(payload, "Scanner IoT (ESP32 + GM66)");
        return;
    }
    if (topic === BASE_TOPIC + 'state/' + currentBoat) { seatsData = JSON.parse(payload); localStorage.setItem(BASE_KEY + currentBoat, payload); render(); }
    if (topic === BASE_TOPIC + 'state/' + publicBoat) { publicSeatsData = JSON.parse(payload); localStorage.setItem(BASE_KEY + publicBoat, payload); renderPublicSeats(); }
    if (topic === BASE_TOPIC + 'history/' + currentBoat) { historyData = JSON.parse(payload); localStorage.setItem(HISTORY_KEY + currentBoat, payload); renderHistoryUI(); }
    if (topic === BASE_TOPIC + 'logs') renderLog(JSON.parse(payload));
});

function broadcastState() {
    const payload = JSON.stringify(seatsData);
    client.publish(BASE_TOPIC + 'state/' + currentBoat, payload, { retain: true });
    localStorage.setItem(BASE_KEY + currentBoat, payload);
}

function pushLog(pesan, metode, tipe) {
    client.publish(BASE_TOPIC + 'logs', JSON.stringify({ waktu: new Date().toLocaleTimeString('id-ID'), pesan, metode, tipe }));
}

function renderLog(log) {
    const container = document.getElementById("liveLogs");
    if (container.innerHTML.includes("Menunggu aktivitas")) container.innerHTML = "";
    const color = log.tipe === 'success' ? '#34d399' : (log.tipe === 'error' ? '#f87171' : '#38bdf8');
    container.innerHTML = `<div class="log-item"><span style="color:#94a3b8;">[${log.waktu}]</span> <span style="color:${color}; font-weight:600;">${escapeHtml(log.pesan)}</span><br><span style="color:#cbd5e1; font-size:11px;">Perangkat: <b style="color:#fbbf24;">${escapeHtml(log.metode)}</b></span></div>` + container.innerHTML;
}

function switchBoat(boatName) {
    if (currentBoat) {
        client.unsubscribe(BASE_TOPIC + 'state/' + currentBoat);
        client.unsubscribe(BASE_TOPIC + 'history/' + currentBoat);
    }
    currentBoat = boatName;
    seatsData = JSON.parse(localStorage.getItem(BASE_KEY + currentBoat) || "{}");
    historyData = JSON.parse(localStorage.getItem(HISTORY_KEY + currentBoat) || "[]");
    render(); renderHistoryUI();
    client.subscribe(BASE_TOPIC + 'state/' + currentBoat);
    client.subscribe(BASE_TOPIC + 'history/' + currentBoat);
}

function render() {
    let boardedCount = 0;
    const g = document.getElementById("seats");
    g.innerHTML = "";
    const createSeat = (i) => {
        const d = document.createElement("div");
        const sData = seatsData[i];
        if (sData && sData.status === "boarded") { d.className = "seat used"; d.textContent = "✓ " + i; boardedCount++; }
        else if (sData && sData.status === "booked") { d.className = "seat booked"; d.textContent = "• " + i; }
        else { d.className = "seat"; d.textContent = i; }
        d.onclick = () => toggleSeat(i);
        return d;
    };
    const seat1 = createSeat(1); seat1.style.gridColumn = "span 3"; g.appendChild(seat1);
    const motoris = document.createElement("div"); motoris.className = "seat motoris"; motoris.style.gridColumn = "span 3"; motoris.textContent = "Motoris"; g.appendChild(motoris);
    for (let i = 2; i <= MAX_SEATS; i++) {
        const seatEl = createSeat(i); seatEl.style.gridColumn = i <= 7 ? "span 3" : "span 2"; g.appendChild(seatEl);
    }
    document.getElementById("count").textContent = `${boardedCount} / ${MAX_SEATS}`;
    document.getElementById("progressFill").style.width = `${Math.round((boardedCount / MAX_SEATS) * 100)}%`;
}

function renderHistoryUI() {
    const container = document.getElementById("historyList");
    if (historyData.length === 0) { container.innerHTML = '<p class="small" style="margin:0 0 12px;">Belum ada riwayat keberangkatan.</p>'; return; }
    let html = '<table class="history-table"><tr><th>Waktu</th><th>Total Penumpang</th></tr>';
    for (let i = historyData.length - 1; i >= 0; i--) html += `<tr><td>${historyData[i].waktu}</td><td><b>${historyData[i].jumlah}</b> Orang</td></tr>`;
    container.innerHTML = html + '</table>';
}

function clearHistory() {
    if (confirm("Yakin hapus riwayat " + currentBoat + "?")) {
        historyData = [];
        client.publish(BASE_TOPIC + 'history/' + currentBoat, JSON.stringify(historyData), { retain: true });
        localStorage.removeItem(HISTORY_KEY + currentBoat);
        renderHistoryUI(); showToast("Riwayat keberangkatan dihapus");
    }
}

function isSameDay(waktuStr, selectedDate) {
    if (!selectedDate) return true;
    const [y, m, d] = selectedDate.split('-').map(Number);
    const parts = waktuStr.split(/[,\s]+/)[0].split(/[\/\-]/).map(Number);
    if (parts.length === 3) return parts[0] === d && parts[1] === m && parts[2] === y;
    return waktuStr.includes(`${d}/${m}/${y}`);
}

function exportDailyExcel() {
    const dateInput = document.getElementById("exportDate").value;
    if (!dateInput) { showToast("Pilih tanggal terlebih dahulu", "error"); return; }
    const filtered = historyData.filter(item => isSameDay(item.waktu, dateInput));
    if (filtered.length === 0) { showToast("Tidak ada data keberangkatan di tanggal tersebut", "error"); return; }
    const rows = filtered.map((item, idx) => ({ "No": idx + 1, "Nama Speedboat": currentBoat, "Rute": "Samarinda - Melak", "Waktu Keberangkatan": item.waktu, "Total Penumpang": item.jumlah }));
    const ws = XLSX.utils.json_to_sheet(rows);
    ws['!cols'] = [{ wch: 5 }, { wch: 24 }, { wch: 20 }, { wch: 22 }, { wch: 16 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Riwayat Harian");
    XLSX.writeFile(wb, `Riwayat_${currentBoat.replace(/\s+/g, '_')}_${dateInput}.xlsx`);
    showToast(`Berhasil export ${filtered.length} data`, "success");
}

function toggleSeat(seatNumber) {
    const sData = seatsData[seatNumber];
    if (!sData) {
        seatsData[seatNumber] = { status: "booked", speed: currentBoat };
        broadcastState();
        pushLog(`Tiket Kursi ${seatNumber} (${currentBoat}) dibuat.`, "Loket Tiket", "info");
        showPrintModal(seatNumber, currentBoat);
        showToast(`Tiket Kursi ${seatNumber} dibuat`, "success");
    } else showPrintModal(seatNumber, sData.speed);
}

function showPrintModal(seat, speed) {
    currentlySelectedSeat = seat; currentlySelectedSpeed = speed;
    document.getElementById("p-speed").textContent = speed;
    document.getElementById("p-seat").textContent = seat;
    const qrContainer = document.getElementById("p-qrcode");
    qrContainer.innerHTML = "";
    new QRCode(qrContainer, { text: "SPEEDBOAT-" + speed + "|KURSI-" + seat, width: 110, height: 110, colorDark: "#0c2340", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.H });
    document.getElementById("printModal").style.display = "flex";
}

function cancelSelectedSeat() {
    if (currentlySelectedSeat && seatsData[currentlySelectedSeat] && confirm("Batalkan tiket kursi " + currentlySelectedSeat + "?")) {
        delete seatsData[currentlySelectedSeat];
        broadcastState();
        pushLog(`Tiket Kursi ${currentlySelectedSeat} dibatalkan.`, "Loket Tiket", "info");
        closePrint(); showToast(`Tiket Kursi ${currentlySelectedSeat} dibatalkan`);
    }
}

function closePrint() { document.getElementById("printModal").style.display = "none"; }
function escapeHtml(s) { return String(s).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m])); }

function downloadTicket() {
    setTimeout(() => {
        html2canvas(document.getElementById("printArea"), { scale: 1.5, backgroundColor: "#ffffff", logging: false }).then(canvas => {
            const link = document.createElement('a');
            link.download = 'Tiket_' + currentlySelectedSpeed.replace(/\s+/g, '_') + '_Kursi_' + currentlySelectedSeat + '.jpg';
            link.href = canvas.toDataURL("image/jpeg", 0.85);
            link.click(); showToast("Tiket berhasil disimpan", "success");
        });
    }, 100);
}

function copyTicketText() {
    const qrText = "SPEEDBOAT-" + currentlySelectedSpeed + "|KURSI-" + currentlySelectedSeat;
    if (navigator.clipboard) navigator.clipboard.writeText(qrText).then(() => showToast("Kode tiket tersalin: " + qrText, "success"));
}

function resetData() {
    if (confirm("Berangkatkan Speedboat " + currentBoat + "?\nData penumpang akan direset dan disimpan ke riwayat.")) {
        const boardedCount = Object.values(seatsData).filter(s => s.status === 'boarded').length;
        if (Object.keys(seatsData).length > 0 || boardedCount > 0) {
            historyData.push({ waktu: new Date().toLocaleString('id-ID'), jumlah: boardedCount });
            client.publish(BASE_TOPIC + 'history/' + currentBoat, JSON.stringify(historyData), { retain: true });
            localStorage.setItem(HISTORY_KEY + currentBoat, JSON.stringify(historyData));
        }
        seatsData = {}; broadcastState();
        pushLog(`Speedboat ${currentBoat} telah diberangkatkan!`, "Sistem Pusat", "info");
        document.getElementById("result").innerHTML = '<strong>Status pengecekan</strong><br><span id="cameraStatus" class="small">Arahkan kamera atau scanner ke kode QR tiket.</span>';
        showToast(`${currentBoat} diberangkatkan & direset`, "success");
    }
}

function checkTicket(text, sumberAlat) {
    const p = text.trim().split("|");
    const seatMatch = text.match(/KURSI-(\d+)/i);
    const seat = seatMatch ? parseInt(seatMatch[1]) : NaN;
    const speedName = p[0] ? p[0].replace("SPEEDBOAT-", "") : "Tidak diketahui";
    if (!seatMatch || isNaN(seat) || seat < 1 || seat > MAX_SEATS) {
        playAudioBeep('error');
        document.getElementById("result").innerHTML = '<span class="warn">QR Code Tidak Dikenali.</span>';
        pushLog(`Gagal: QR Code tidak valid (${text}).`, sumberAlat, "error");
        showToast("QR Code tidak valid", "error");
        return;
    }
    let targetData = speedName !== currentBoat ? JSON.parse(localStorage.getItem(BASE_KEY + speedName) || "{}") : seatsData;
    const sData = targetData[seat];
    if (sData && sData.status === "boarded") {
        playAudioBeep('error');
        document.getElementById("result").innerHTML = `<span class="warn">TIKET TELAH DIGUNAKAN!</span><br>Speed: ${escapeHtml(speedName)}<br>Kursi: <b>${seat}</b>`;
        pushLog(`DITOLAK: Kursi ${seat} (${speedName}) sudah di dalam kapal!`, sumberAlat, "error");
        showToast(`Kursi ${seat} sudah check-in`, "error");
        return;
    }
    playAudioBeep('success');
    targetData[seat] = { status: "boarded", speed: speedName };
    document.getElementById("result").innerHTML = `<span class="ok">TIKET BERHASIL DIPERIKSA</span><br>Speed: <b>${escapeHtml(speedName)}</b> | Kursi: <b>${seat}</b>`;
    pushLog(`BERHASIL: Kursi ${seat} (${speedName}) telah boarding.`, sumberAlat, "success");
    showToast(`Check-in berhasil: Kursi ${seat}`, "success");
    if (speedName === currentBoat) { seatsData = targetData; broadcastState(); render(); }
    else { localStorage.setItem(BASE_KEY + speedName, JSON.stringify(targetData)); client.publish(BASE_TOPIC + 'state/' + speedName, JSON.stringify(targetData), { retain: true }); }
}

// BARCODE USB
let barcodeBuffer = "", barcodeTimeout;
document.addEventListener("keydown", function(e) {
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    if (e.key === "Enter" && barcodeBuffer !== "") { checkTicket(barcodeBuffer, "Scanner Barcode USB"); barcodeBuffer = ""; }
    else if (e.key.length === 1) { barcodeBuffer += e.key; clearTimeout(barcodeTimeout); barcodeTimeout = setTimeout(() => { barcodeBuffer = ""; }, 150); }
});

// KAMERA & UPLOAD QR
let html5QrCode, isScanning = false;
function initQrCodeObj() { if (!html5QrCode) html5QrCode = new Html5Qrcode("reader"); }

document.getElementById("fileScan").addEventListener("change", function(e) {
    if (!e.target.files.length) return;
    initQrCodeObj();
    html5QrCode.scanFile(e.target.files[0], true).then(decodedText => {
        checkTicket(decodedText, "Upload Gambar/File"); e.target.value = "";
    }).catch(() => { playAudioBeep('error'); showToast("QR Code tidak jelas / tidak ditemukan", "error"); e.target.value = ""; });
});

document.getElementById("startCamera").addEventListener("click", () => {
    const button = document.getElementById("startCamera");
    if (isScanning && html5QrCode) {
        html5QrCode.stop().then(() => { isScanning = false; button.textContent = "Mulai kamera HP"; }).catch(() => {});
        return;
    }
    initQrCodeObj();
    Html5Qrcode.getCameras().then(devices => {
        if (devices && devices.length) {
            const backCamera = devices.find(d => /back|rear|environment/i.test(d.label));
            html5QrCode.start(backCamera ? backCamera.id : devices[0].id, { fps: 10, qrbox: { width: 220, height: 220 } },
                (decodedText) => checkTicket(decodedText, "Kamera Lensa HP"), () => {}
            ).then(() => { isScanning = true; button.textContent = "Hentikan kamera"; }).catch(() => showToast("Akses kamera ditolak", "error"));
        } else showToast("Kamera tidak terdeteksi", "error");
    }).catch(() => showToast("Akses kamera diblokir browser", "error"));
});

// INISIALISASI
document.addEventListener("DOMContentLoaded", () => {
    const dateInput = document.getElementById("exportDate");
    if (dateInput) {
        const now = new Date();
        dateInput.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    }
    initGsapAnimations();
    initLottieFeature();
});

document.querySelectorAll('#screen-public-seats .app-shell, #screen-boats .app-shell-wide, #screen-ops .app-shell-wide').forEach(shell => {
    const cr = document.createElement('p');
    cr.className = 'global-copyright';
    cr.textContent = '© Uswatun Hasanah 2027. All rights reserved.';
    shell.appendChild(cr);
});

renderBoatList();
render();
renderHistoryUI();
