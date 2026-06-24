/**
 * ================================================================
 * APP CONFIGURATION & STATE MANAGEMENT
 * ================================================================
 */

// Default Configuration values
const DEFAULT_CONFIG = {
    pilgrimName: "Bp. Ahmad Fauzi & Ibu Aminah",
    eventDate: "Sabtu, 11 Juli 2026",
    eventTime: "Pukul 09.00 WIB s/d Selesai",
    eventLocation: "Kediaman Bp. Ahmad Fauzi\nJl. Cempaka Indah No. 45, Jakarta Pusat",
    mapsLink: "https://maps.app.goo.gl/uXfW4FzK2u5YQ5bN9" // Mock Maps link
};

// Default Seed Wishes (Buku Tamu)
const SEED_WISHES = [
    { name: "Ust. H. Ahmad Rasyid", status: "Hadir", wish: "Barakallahu lakum. Semoga perjalanan ke tanah suci berjalan lancar, dan kembali ke tanah air sebagai haji yang mabrur dan mabrurah. Aamiin." },
    { name: "Ibu Hj. Siti Aminah", status: "Hadir", wish: "Selamat menunaikan ibadah haji, semoga selalu diberi kesehatan, kekuatan, dan kesabaran dalam menjalankan seluruh rukun haji." },
    { name: "Keluarga Bp. Joko Santoso", status: "Hadir", wish: "Semoga perjalanan ibadah dipenuhi ketenangan, kekhusyukan, dan kembali dengan selamat membawa berkah melimpah bagi keluarga." },
    { name: "Bp. Bambang Hermawan", status: "Tidak Hadir", wish: "Mohon maaf kami tidak bisa hadir di acara syukuran karena ada tugas luar kota. Doa kami menyertai keberangkatan Bapak & Ibu. Semoga lancar ibadahnya." },
    { name: "Fatimah & Ridwan", status: "Hadir", wish: "Labbaikallahumma Labbaik. Ikut berbahagia atas panggilan suci ini. Semoga dilancarkan semua rukun ibadahnya dan sehat selalu." }
];

// Default Seed Guests (Daftar Tamu Undangan Bawaan)
const SEED_GUESTS = [
    "Bapak H. Syarif & Keluarga",
    "Ibu Fatimah",
    "Sahabat Karib Ahmad",
    "Bapak Ustadz Hasan"
];

// App State
let appConfig = {};
let guestWishes = [];
let inviteGuests = [];
let isMusicPlaying = false;
let isAdminAuthenticated = false;

// DOM Elements
const elements = {
    bgMusic: document.getElementById('bg-music'),
    musicToggle: document.getElementById('music-toggle'),
    adminTrigger: document.getElementById('admin-trigger'),
    coverScreen: document.getElementById('cover-screen'),
    guestNamePlaceholder: document.getElementById('guest-name'),
    btnOpenInvitation: document.getElementById('btn-open-invitation'),
    mainContent: document.getElementById('main-content'),
    
    // Dynamic text nodes
    heroPilgrimName: document.getElementById('hero-pilgrim-name'),
    eventDate: document.getElementById('event-date'),
    eventTime: document.getElementById('event-time'),
    eventLocation: document.getElementById('event-location'),
    eventMapsLink: document.getElementById('event-maps-link'),
    pilgrimsContainer: document.getElementById('pilgrims-container'),
    
    // RSVP Elements
    rsvpForm: document.getElementById('rsvp-form'),
    rsvpName: document.getElementById('rsvp-name'),
    rsvpStatus: document.getElementById('rsvp-status'),
    rsvpWish: document.getElementById('rsvp-wish'),
    marqueeTrack: document.getElementById('marquee-track'),
    
    // Admin Modal Elements
    adminModal: document.getElementById('admin-modal'),
    adminModalClose: document.getElementById('admin-modal-close'),
    adminLoginView: document.getElementById('admin-login-view'),
    adminDashboardView: document.getElementById('admin-dashboard-view'),
    adminLoginForm: document.getElementById('admin-login-form'),
    adminPasswordInput: document.getElementById('admin-password'),
    loginErrorMsg: document.getElementById('login-error-msg'),
    tabButtons: document.querySelectorAll('.tab-btn'),
    tabPanes: document.querySelectorAll('.tab-pane'),
    
    // Admin Configuration Tab
    configForm: document.getElementById('config-form'),
    cfgPilgrimName: document.getElementById('cfg-pilgrim-name'),
    cfgEventDate: document.getElementById('cfg-event-date'),
    cfgEventTime: document.getElementById('cfg-event-time'),
    cfgEventLocation: document.getElementById('cfg-event-location'),
    cfgMapsLink: document.getElementById('cfg-maps-link'),
    btnResetConfig: document.getElementById('btn-reset-config'),
    
    // Admin RSVP Tab
    rsvpTableBody: document.getElementById('rsvp-table-body'),
    btnExportCsv: document.getElementById('btn-export-csv'),
    btnClearAll: document.getElementById('btn-clear-all'),

    // Admin Guests Tab
    addGuestForm: document.getElementById('add-guest-form'),
    newGuestName: document.getElementById('new-guest-name'),
    guestsTableBody: document.getElementById('guests-table-body')
};

/**
 * ================================================================
 * INITIALIZATION & PERSISTENCE
 * ================================================================
 */

function init() {
    // 1. Load configuration from LocalStorage
    const storedConfig = localStorage.getItem('walimatus_safar_config');
    if (storedConfig) {
        appConfig = JSON.parse(storedConfig);
    } else {
        appConfig = { ...DEFAULT_CONFIG };
        localStorage.setItem('walimatus_safar_config', JSON.stringify(appConfig));
    }
    
    // 2. Load RSVP wishes from LocalStorage
    const storedWishes = localStorage.getItem('walimatus_safar_wishes');
    if (storedWishes) {
        guestWishes = JSON.parse(storedWishes);
    } else {
        guestWishes = [ ...SEED_WISHES ];
        localStorage.setItem('walimatus_safar_wishes', JSON.stringify(guestWishes));
    }
    
    // 2b. Load Guest Names from LocalStorage
    const storedGuests = localStorage.getItem('walimatus_safar_guests');
    if (storedGuests) {
        inviteGuests = JSON.parse(storedGuests);
    } else {
        inviteGuests = [ ...SEED_GUESTS ];
        localStorage.setItem('walimatus_safar_guests', JSON.stringify(inviteGuests));
    }
    
    // 3. Set Guest Name from URL parameter
    setGuestNameFromUrl();
    
    // 4. Populate content from Config
    updatePageContent();
    
    // 5. Render wishes in marquee
    renderWishesMarquee();
    
    // 6. Setup event listeners
    setupEventListeners();
    
    // 7. Initialize scroll reveal
    initScrollReveal();
}

// Extract guest name from URL query parameter ?to=Nama+Tamu
function setGuestNameFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    const guestName = urlParams.get('to');
    if (guestName) {
        // Clean and capitalize guest name
        elements.guestNamePlaceholder.textContent = decodeURIComponent(guestName.replace(/\+/g, ' '));
    } else {
        elements.guestNamePlaceholder.textContent = "Tamu Undangan";
    }
}

// Update the DOM with variables in appConfig
function updatePageContent() {
    elements.heroPilgrimName.textContent = appConfig.pilgrimName;
    elements.eventDate.textContent = appConfig.eventDate;
    elements.eventTime.textContent = appConfig.eventTime;
    elements.eventLocation.innerHTML = appConfig.eventLocation.replace(/\n/g, '<br>');
    elements.eventMapsLink.href = appConfig.mapsLink;
    
    // Generate Pilgrim Profiles dynamically based on names split by "&"
    generatePilgrimProfiles();
}

// Dynamically generate pilgrim cards from name string
function generatePilgrimProfiles() {
    elements.pilgrimsContainer.innerHTML = '';
    const names = appConfig.pilgrimName.split('&');
    
    names.forEach(rawName => {
        const name = rawName.trim();
        if (!name) return;
        
        const card = document.createElement('div');
        card.className = 'profile-card scroll-reveal';
        
        card.innerHTML = `
            <div class="profile-frame">
                <div class="profile-avatar">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="svg-avatar">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                </div>
            </div>
            <h3 class="profile-name">${name}</h3>
            <p class="profile-role">Calon Jemaah Haji / Umrah</p>
        `;
        elements.pilgrimsContainer.appendChild(card);
    });
}

/**
 * ================================================================
 * MARQUEE (BUKU TAMU) RENDERER
 * ================================================================
 */

function renderWishesMarquee() {
    elements.marqueeTrack.innerHTML = '';
    
    if (guestWishes.length === 0) {
        elements.marqueeTrack.innerHTML = '<div style="padding:20px; color:var(--text-light); text-align:center;">Belum ada ucapan do\'a. Silakan isi RSVP terlebih dahulu.</div>';
        elements.marqueeTrack.style.animationPlayState = 'paused';
        return;
    }
    
    elements.marqueeTrack.style.animationPlayState = 'running';
    
    // Create card element for a wish
    function createWishCard(wishObj) {
        const statusClass = wishObj.status === 'Hadir' ? 'status-present' : 'status-absent';
        const statusText = wishObj.status === 'Hadir' ? 'Insya Allah Hadir' : 'Berhalangan';
        
        const card = document.createElement('div');
        card.className = 'wish-card';
        card.innerHTML = `
            <div class="wish-card-header">
                <span class="wish-name">${escapeHTML(wishObj.name)}</span>
                <span class="wish-status ${statusClass}">${statusText}</span>
            </div>
            <p class="wish-text">"${escapeHTML(wishObj.wish)}"</p>
        `;
        return card;
    }
    
    // Duplicate wishes array items if they are too few to create a smooth marquee effect
    let itemsToRender = [...guestWishes];
    while (itemsToRender.length < 8) {
        itemsToRender = itemsToRender.concat(guestWishes);
    }
    
    // Append items once
    itemsToRender.forEach(w => {
        elements.marqueeTrack.appendChild(createWishCard(w));
    });
    
    // Append a duplicate of the entire rendered list to ensure seamless infinite vertical scrolling
    itemsToRender.forEach(w => {
        elements.marqueeTrack.appendChild(createWishCard(w));
    });
}

// Utility to escape HTML and prevent XSS
function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

/**
 * ================================================================
 * EVENT LISTENERS & NAVIGATION
 * ================================================================
 */

function setupEventListeners() {
    // 1. Cover Screen "Buka Undangan" Button
    elements.btnOpenInvitation.addEventListener('click', () => {
        elements.coverScreen.classList.add('slide-up');
        elements.mainContent.classList.remove('hidden');
        elements.musicToggle.classList.remove('hidden');
        
        // Start background music
        playBackgroundMusic();
        
        // Refresh trigger positions for scroll reveal
        setTimeout(checkScrollReveal, 400);
    });
    
    // 2. Music Toggle Button
    elements.musicToggle.addEventListener('click', () => {
        if (isMusicPlaying) {
            pauseBackgroundMusic();
        } else {
            playBackgroundMusic();
        }
    });
    
    // 3. RSVP Form Submission
    elements.rsvpForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const newWish = {
            name: elements.rsvpName.value.trim(),
            status: elements.rsvpStatus.value,
            wish: elements.rsvpWish.value.trim()
        };
        
        // Append to state
        guestWishes.unshift(newWish); // Put new wishes at the top
        localStorage.setItem('walimatus_safar_wishes', JSON.stringify(guestWishes));
        
        // Re-render
        renderWishesMarquee();
        
        // Update admin table if authenticated
        if (isAdminAuthenticated) {
            renderAdminRsvpTable();
        }
        
        // Reset Form
        elements.rsvpForm.reset();
        
        // Elegant custom inline notification
        showToast("Terima kasih! Ucapan do'a & konfirmasi kehadiran Anda telah tersimpan.");
    });
    
    // 4. Admin Dashboard triggers
    elements.adminTrigger.addEventListener('click', openAdminModal);
    elements.adminModalClose.addEventListener('click', closeAdminModal);
    
    // Close modal clicking outside
    elements.adminModal.addEventListener('click', (e) => {
        if (e.target === elements.adminModal) {
            closeAdminModal();
        }
    });
    
    // Admin Login form
    elements.adminLoginForm.addEventListener('submit', handleAdminLogin);
    
    // Admin tab navigation
    elements.tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');
            switchAdminTab(targetTab);
        });
    });
    
    // Admin Config form save
    elements.configForm.addEventListener('submit', handleConfigSave);
    
    // Admin Config reset
    elements.btnResetConfig.addEventListener('click', handleConfigReset);
    
    // Admin RSVP operations
    elements.btnExportCsv.addEventListener('click', exportRsvpToCsv);
    elements.btnClearAll.addEventListener('click', clearAllRsvp);

    // Admin Add Guest Form Submission
    elements.addGuestForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = elements.newGuestName.value.trim();
        if (name) {
            inviteGuests.push(name);
            localStorage.setItem('walimatus_safar_guests', JSON.stringify(inviteGuests));
            renderAdminGuestsTable();
            elements.newGuestName.value = '';
            showToast("Tamu berhasil ditambahkan!");
        }
    });
}

/**
 * ================================================================
 * BACKGROUND AUDIO CONTROLLER
 * ================================================================
 */

function playBackgroundMusic() {
    elements.bgMusic.play()
        .then(() => {
            isMusicPlaying = true;
            elements.musicToggle.classList.add('playing');
            elements.musicToggle.style.animation = 'spin 6s linear infinite';
        })
        .catch(err => {
            console.log("Autoplay music blocked by browser: ", err);
            isMusicPlaying = false;
        });
}

function pauseBackgroundMusic() {
    elements.bgMusic.pause();
    isMusicPlaying = false;
    elements.musicToggle.classList.remove('playing');
    elements.musicToggle.style.animation = 'none';
}

// Inject spin animation for music icon into stylesheet programmatically
const style = document.createElement('style');
style.innerHTML = `
    @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
    .floating-btn.playing svg {
        stroke: var(--gold-light);
    }
`;
document.head.appendChild(style);

/**
 * ================================================================
 * SCROLL REVEAL ANIMATIONS
 * ================================================================
 */

function initScrollReveal() {
    window.addEventListener('scroll', checkScrollReveal);
    window.addEventListener('resize', checkScrollReveal);
    // Initial check
    setTimeout(checkScrollReveal, 200);
}

function checkScrollReveal() {
    const reveals = document.querySelectorAll('.scroll-reveal');
    const triggerBottom = window.innerHeight * 0.85;
    
    reveals.forEach(reveal => {
        const revealTop = reveal.getBoundingClientRect().top;
        
        if (revealTop < triggerBottom) {
            reveal.classList.add('revealed');
        }
    });
}

/**
 * ================================================================
 * ADMIN DASHBOARD BUSINESS LOGIC
 * ================================================================
 */

function openAdminModal() {
    elements.adminModal.classList.add('active');
    
    if (isAdminAuthenticated) {
        showAdminDashboard();
    } else {
        showAdminLogin();
    }
}

function closeAdminModal() {
    elements.adminModal.classList.remove('active');
    elements.adminPasswordInput.value = '';
    elements.loginErrorMsg.classList.add('hidden');
}

function showAdminLogin() {
    elements.adminLoginView.classList.add('active');
    elements.adminDashboardView.classList.remove('active');
}

function showAdminDashboard() {
    elements.adminLoginView.classList.remove('active');
    elements.adminDashboardView.classList.add('active');
    
    // Load config values into form fields
    elements.cfgPilgrimName.value = appConfig.pilgrimName;
    elements.cfgEventDate.value = appConfig.eventDate;
    elements.cfgEventTime.value = appConfig.eventTime;
    elements.cfgEventLocation.value = appConfig.eventLocation;
    elements.cfgMapsLink.value = appConfig.mapsLink;
    
    // Render RSVP Table data
    renderAdminRsvpTable();
    
    // Render Guest Table data
    renderAdminGuestsTable();
}

function handleAdminLogin(e) {
    e.preventDefault();
    const enteredPassword = elements.adminPasswordInput.value;
    
    // Simple password validation: default is admin123
    if (enteredPassword === 'admin123') {
        isAdminAuthenticated = true;
        elements.loginErrorMsg.classList.add('hidden');
        showAdminDashboard();
    } else {
        elements.loginErrorMsg.classList.remove('hidden');
        elements.adminPasswordInput.value = '';
        elements.adminPasswordInput.focus();
    }
}

function switchAdminTab(tabId) {
    elements.tabButtons.forEach(btn => {
        if (btn.getAttribute('data-tab') === tabId) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    elements.tabPanes.forEach(pane => {
        if (pane.id === tabId) {
            pane.classList.add('active');
        } else {
            pane.classList.remove('active');
        }
    });
}

// Save config form changes
function handleConfigSave(e) {
    e.preventDefault();
    
    appConfig.pilgrimName = elements.cfgPilgrimName.value.trim();
    appConfig.eventDate = elements.cfgEventDate.value.trim();
    appConfig.eventTime = elements.cfgEventTime.value.trim();
    appConfig.eventLocation = elements.cfgEventLocation.value.trim();
    appConfig.mapsLink = elements.cfgMapsLink.value.trim();
    
    // Save to LocalStorage
    localStorage.setItem('walimatus_safar_config', JSON.stringify(appConfig));
    
    // Update live page elements
    updatePageContent();
    
    showToast("Konfigurasi undangan berhasil disimpan!");
}

// Reset configuration back to defaults
function handleConfigReset() {
    if (confirm("Apakah Anda yakin ingin mengembalikan semua konten undangan ke setelan default?")) {
        appConfig = { ...DEFAULT_CONFIG };
        localStorage.setItem('walimatus_safar_config', JSON.stringify(appConfig));
        
        // Refresh values in form
        elements.cfgPilgrimName.value = appConfig.pilgrimName;
        elements.cfgEventDate.value = appConfig.eventDate;
        elements.cfgEventTime.value = appConfig.eventTime;
        elements.cfgEventLocation.value = appConfig.eventLocation;
        elements.cfgMapsLink.value = appConfig.mapsLink;
        
        // Update live page
        updatePageContent();
        
        showToast("Setelan konten dikembalikan ke default!");
    }
}

// Render the RSVP data inside the table
function renderAdminRsvpTable() {
    elements.rsvpTableBody.innerHTML = '';
    
    if (guestWishes.length === 0) {
        elements.rsvpTableBody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; color: var(--text-light); padding: 20px;">
                    Belum ada data RSVP yang masuk.
                </td>
            </tr>
        `;
        return;
    }
    
    guestWishes.forEach((item, index) => {
        const tr = document.createElement('tr');
        
        const presenceLabelClass = item.status === 'Hadir' ? 'status-present' : 'status-absent';
        
        tr.innerHTML = `
            <td>${index + 1}</td>
            <td><strong>${escapeHTML(item.name)}</strong></td>
            <td><span class="wish-status ${presenceLabelClass}">${item.status}</span></td>
            <td style="max-width: 300px; white-space: normal; word-break: break-word;">${escapeHTML(item.wish)}</td>
            <td>
                <button class="btn btn-danger btn-sm" onclick="deleteRsvpRecord(${index})">Hapus</button>
            </td>
        `;
        
        elements.rsvpTableBody.appendChild(tr);
    });
}

// Render the Guest names inside the table
function renderAdminGuestsTable() {
    elements.guestsTableBody.innerHTML = '';
    
    if (inviteGuests.length === 0) {
        elements.guestsTableBody.innerHTML = `
            <tr>
                <td colspan="3" style="text-align: center; color: var(--text-light); padding: 20px;">
                    Belum ada tamu undangan. Silakan tambahkan di atas.
                </td>
            </tr>
        `;
        return;
    }
    
    inviteGuests.forEach((item, index) => {
        const tr = document.createElement('tr');
        
        tr.innerHTML = `
            <td>${index + 1}</td>
            <td><strong>${escapeHTML(item)}</strong></td>
            <td>
                <div style="display: flex; gap: 8px;">
                    <button class="btn btn-gold btn-sm" onclick="copyGuestLink(${index})">Salin Link</button>
                    <button class="btn btn-whatsapp btn-sm" onclick="shareGuestWa(${index})">Kirim WA</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteGuestRecord(${index})">Hapus</button>
                </div>
            </td>
        `;
        
        elements.guestsTableBody.appendChild(tr);
    });
}

// Copy guest invitation link to clipboard
window.copyGuestLink = function(index) {
    const guestName = inviteGuests[index];
    const link = window.location.origin + window.location.pathname + '?to=' + encodeURIComponent(guestName);
    
    navigator.clipboard.writeText(link)
        .then(() => {
            showToast(`Link untuk "${guestName}" berhasil disalin!`);
        })
        .catch(err => {
            console.error("Gagal menyalin link: ", err);
            alert("Silakan salin tautan berikut manual:\n" + link);
        });
};

// Share invitation via WhatsApp
window.shareGuestWa = function(index) {
    const guestName = inviteGuests[index];
    const link = window.location.origin + window.location.pathname + '?to=' + encodeURIComponent(guestName);
    
    // Custom WhatsApp message
    const message = `Assalamu'alaikum Wr. Wb.\n\nTanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i *${guestName}* untuk menghadiri acara syukuran Walimatus Safar Haji/Umrah kami.\n\nDetail informasi acara dapat diakses melalui link undangan digital berikut:\n${link}\n\nMerupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan do'a restunya.\n\nTerima kasih,\nWassalamu'alaikum Wr. Wb.`;
    
    const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank');
};

// Delete guest record
window.deleteGuestRecord = function(index) {
    const guestName = inviteGuests[index];
    if (confirm(`Apakah Anda yakin ingin menghapus "${guestName}" dari daftar tamu?`)) {
        inviteGuests.splice(index, 1);
        localStorage.setItem('walimatus_safar_guests', JSON.stringify(inviteGuests));
        
        renderAdminGuestsTable();
        showToast("Tamu berhasil dihapus.");
    }
};

// Expose delete function globally so it can be called from onclick in dynamic HTML
window.deleteRsvpRecord = function(index) {
    if (confirm(`Apakah Anda yakin ingin menghapus ucapan dari "${guestWishes[index].name}"?`)) {
        guestWishes.splice(index, 1);
        localStorage.setItem('walimatus_safar_wishes', JSON.stringify(guestWishes));
        
        // Re-render table and marquee elements
        renderAdminRsvpTable();
        renderWishesMarquee();
        showToast("Ucapan tamu berhasil dihapus.");
    }
};

// Clear all RSVP wishes records
function clearAllRsvp() {
    if (confirm("PERINGATAN! Apakah Anda yakin ingin menghapus SELURUH data RSVP & ucapan tamu? Tindakan ini tidak bisa dibatalkan.")) {
        guestWishes = [];
        localStorage.setItem('walimatus_safar_wishes', JSON.stringify(guestWishes));
        
        renderAdminRsvpTable();
        renderWishesMarquee();
        showToast("Seluruh data RSVP tamu berhasil dibersihkan!");
    }
}

// Export RSVP wishes array to CSV format
function exportRsvpToCsv() {
    if (guestWishes.length === 0) {
        alert("Tidak ada data RSVP untuk diekspor!");
        return;
    }
    
    // Set headers
    let csvContent = "data:text/csv;charset=utf-8,\uFEFF"; // Include BOM for proper excel encoding
    csvContent += "No,Nama Tamu,Konfirmasi Kehadiran,Ucapan / Do'a\r\n";
    
    guestWishes.forEach((item, index) => {
        // Escape quotes by doubling them
        const escapedName = item.name.replace(/"/g, '""');
        const escapedWish = item.wish.replace(/"/g, '""');
        
        csvContent += `${index + 1},"${escapedName}","${item.status}","${escapedWish}"\r\n`;
    });
    
    // Download link setup
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    
    const formattedDate = new Date().toISOString().slice(0, 10);
    link.setAttribute("download", `Data_RSVP_WalimatusSafar_${formattedDate}.csv`);
    document.body.appendChild(link); // Required for FF
    
    link.click();
    document.body.removeChild(link);
    
    showToast("File CSV berhasil diekspor dan diunduh.");
}

/**
 * ================================================================
 * TOAST NOTIFICATION UTILITY
 * ================================================================
 */

function showToast(message) {
    const toast = document.createElement('div');
    toast.style.position = 'fixed';
    toast.style.bottom = '90px';
    toast.style.left = '50%';
    toast.style.transform = 'translateX(-50%) translateY(20px)';
    toast.style.backgroundColor = 'var(--emerald-green)';
    toast.style.color = 'var(--white)';
    toast.style.border = '1px solid var(--gold)';
    toast.style.padding = '12px 24px';
    toast.style.borderRadius = '30px';
    toast.style.boxShadow = '0 5px 15px rgba(0,0,0,0.3)';
    toast.style.zIndex = '3000';
    toast.style.fontSize = '13px';
    toast.style.fontWeight = '500';
    toast.style.textAlign = 'center';
    toast.style.opacity = '0';
    toast.style.transition = 'all 0.3s cubic-bezier(0.165, 0.84, 0.44, 1)';
    toast.textContent = message;
    
    document.body.appendChild(toast);
    
    // Animate in
    setTimeout(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(-50%) translateY(0)';
    }, 100);
    
    // Animate out and remove
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-50%) translateY(-10px)';
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3500);
}

// Start the Application
window.addEventListener('DOMContentLoaded', init);
