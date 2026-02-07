// GLOBAL VARIABLES
let userRole = "";
let currentTrust = 100;

// FEATURE 1: Permanent Data Storage (Local Database)
let logs = JSON.parse(localStorage.getItem('wg_logs')) || [];
let reviews = JSON.parse(localStorage.getItem('wg_reviews')) || [];

// FEATURE 2: Multilingual Content
const langData = {
    en: { form: "Compliance Audit", log: "System Event Log", calc: "Calculate & Send", review: "Factory Review Wall", rights: "Labor Rights & Laws", r1: "Max 9 hours/day. Overtime pay required.", r2: "Minimum daily wage in CBE is ₹450.", r3: "Harassment or danger? Use SOS Alert." },
    hi: { form: "अनुपालन ऑडिट", log: "सिस्टम इवेंट लॉग", calc: "गणना करें और भेजें", review: "फैक्ट्री समीक्षा दीवार", rights: "श्रमिक अधिकार और नियम", r1: "प्रति दिन 9 घंटे। ओवरटाइम वेतन आवश्यक है।", r2: "कोयंबटூர் में न्यूनतम वेतन ₹450 है।", r3: "उत्पीड़न या खतरा? SOS अलर्ट का उपयोग करें।" },
    ta: { form: "இணக்க தணிக்கை", log: "சிஸ்டம் நிகழ்வு பதிவு", calc: "கணக்கிட்டு அனுப்பவும்", review: "தொழிற்சாலை தணிக்கை சுவர்", rights: "தொழிலாளர் உரிமைகள்", r1: "நாள் ஒன்றுக்கு 9 மணிநேரம். மேலதிக நேர ஊதியம்.", r2: "CBE-ல் குறைந்தபட்ச ஊதியம் ₹450.", r3: "துன்புறுத்தல் அல்லது ஆபத்தா? SOS எச்சரிக்கையை பயன்படுத்தவும்." }
};

// INITIALIZE APP
window.onload = () => {
    console.log("Worker Guard Initialized");
    renderStoredData(); 
};

// FEATURE 3: 3-Role Login Logic
function handleLogin() {
    const pin = document.getElementById('passInput').value;
    const loginPage = document.getElementById('loginPage');
    const dashboard = document.getElementById('mainDashboard');

    if (pin === "1111") userRole = "ADMIN";
    else if (pin === "2222") { 
        userRole = "WORKER"; 
        document.getElementById('rightsBtn').classList.remove('hidden'); 
    }
    else if (pin === "3333") userRole = "OWNER";
    else { alert("INVALID PIN"); return; }

    // Role-Based UI (Feature 10: Privacy/Access Control)
    if (userRole === "OWNER") {
        document.getElementById('auditFormContainer').classList.add('hidden-element');
        document.getElementById('panicBtn').classList.add('hidden-element');
    } else {
        document.getElementById('auditFormContainer').classList.remove('hidden-element');
        document.getElementById('panicBtn').classList.remove('hidden-element');
    }

    document.getElementById('userRoleHeader').innerText = `WORKER GUARD | ${userRole}`;
    loginPage.style.display = 'none'; // Force hide login
    dashboard.classList.remove('hidden');
    changeLang('en');
}

// FEATURE 4: Report Submission Logic
function processCompliance() {
    const hrs = parseFloat(document.getElementById('hrs').value) || 0;
    const wage = parseFloat(document.getElementById('wage').value) || 0;
    const comp = document.getElementById('comp').value || "Unnamed_Factory";
    const area = document.getElementById('area').value;
    const hash = "WG-" + Math.random().toString(36).substring(7).toUpperCase();

    // FEATURE 5: Compliance Calculator (Wage/Hours)
    let violation = (hrs > 12 || wage < 450);
    let type = violation ? "VIOLATION_CRITICAL" : "SUCCESS";
    
    // SAVE TO DATABASE (LocalStorage)
    const newLog = { unit: comp, type: type, details: `${area} | H:${hrs} W:₹${wage}`, hash: hash, time: new Date().toLocaleTimeString() };
    logs.push(newLog);
    localStorage.setItem('wg_logs', JSON.stringify(logs));

    const newReview = { factory: comp, msg: violation ? "Law Breach Detected" : "Standards Verified", status: violation ? "FAIL" : "PASS" };
    reviews.push(newReview);
    localStorage.setItem('wg_reviews', JSON.stringify(reviews));

    // FEATURE 6: Dynamic Trust Score
    if (violation) {
        currentTrust = Math.max(0, currentTrust - 20);
        updateTrustUI();
        showWarning(comp, "CRITICAL: Labor Law Violation!");
    }

    renderStoredData(); // Refresh UI for the Owner/Worker
}

// FEATURE 7: Render Records (Shared View)
function renderStoredData() {
    const logContainer = document.getElementById('smsLog');
    const reviewContainer = document.getElementById('reviewWall');
    if(!logContainer || !reviewContainer) return;

    logContainer.innerHTML = "";
    reviewContainer.innerHTML = "";

    // Show latest records first
    logs.slice().reverse().forEach(item => {
        const entry = document.createElement('div');
        const isCritical = item.type.includes('VIOLATION') || item.type.includes('SOS');
        entry.className = `p-3 rounded bg-white/5 border-l-4 mb-2 ${isCritical ? 'border-red-600 text-red-400' : 'border-emerald-600 text-emerald-400'}`;
        entry.innerHTML = `<span class='text-[9px] opacity-50'>[${item.time}]</span> <b>${item.unit}</b> | ${item.type}<br><span class='text-[9px] opacity-70'>${item.details} | ID: ${item.hash}</span>`;
        logContainer.appendChild(entry);
    });

    reviews.slice().reverse().forEach(item => {
        const div = document.createElement('div');
        div.className = `p-2 rounded border-b border-white/10 font-mono text-[10px] mb-1 ${item.status === 'PASS' ? 'text-emerald-500' : 'text-red-500 bg-red-950/20'}`;
        div.innerHTML = `<b>${item.factory}:</b> ${item.msg}`;
        reviewContainer.appendChild(div);
    });
}

// FEATURE 8: Panic/SOS (Feature 8)
function triggerPanic() {
    currentTrust = 0;
    updateTrustUI();
    const hash = "SOS-" + Date.now();
    const newLog = { unit: "EMERGENCY", type: "PANIC_SOS", details: "Manual Alert Triggered", hash: hash, time: new Date().toLocaleTimeString() };
    logs.push(newLog);
    localStorage.setItem('wg_logs', JSON.stringify(logs));
    
    showWarning("CRITICAL", "SOS ALERT BROADCASTED!");
    renderStoredData();
}

// FEATURE 9: Language Switcher
function changeLang(lang) {
    document.getElementById('formTitle').innerText = langData[lang].form;
    document.getElementById('logTitle').innerText = langData[lang].log;
    document.getElementById('calcBtn').innerText = langData[lang].calc;
    document.getElementById('reviewTitle').innerText = langData[lang].review;
    document.getElementById('rightsHeading').innerText = langData[lang].rights;

    document.getElementById('rightsContent').innerHTML = `
        <div class="p-6 bg-slate-900 rounded-xl border border-cyan-900"><h4>LAW 51</h4><p class='text-xs'>${langData[lang].r1}</p></div>
        <div class="p-6 bg-slate-900 rounded-xl border border-cyan-900"><h4>WAGE</h4><p class='text-xs'>${langData[lang].r2}</p></div>
    `;
}

// FEATURE 11: Notification System
function showWarning(unit, message) {
    const container = document.getElementById('notificationContainer');
    const toast = document.createElement('div');
    toast.className = "nova-card border-l-4 border-red-600 p-4 shadow-2xl bg-slate-900 text-white rounded-xl mb-4 animate-slideIn";
    toast.innerHTML = `<span class='text-red-500 font-bold text-xs'>🚨 ALERT</span><p class='text-sm font-bold'>${unit}</p><p class='text-[10px]'>${message}</p>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 5000);
}

// FEATURE 12: Visual Trust Gauge
function updateTrustUI() {
    const scoreEl = document.getElementById('trustValue');
    scoreEl.innerText = currentTrust;
    if (currentTrust < 50) scoreEl.className = "text-6xl trust-gauge text-red-500";
}

function toggleRightsPage() { document.getElementById('rightsPage').classList.toggle('hidden'); }