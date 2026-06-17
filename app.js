/* ================================================================
   EcoVision AI — Application JavaScript
   AI classification powered by local Gemma 4 via Ollama (offline)
   ================================================================ */

// ─── DOM Elements ─────────────────────────────────────────────────
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const navbar = $("#main-nav");
const navToggle = $("#nav-toggle");
const navLinks = $("#nav-links");
const uploadZone = $("#upload-zone");
const fileInput = $("#file-input");
const uploadPreview = $("#upload-preview");
const previewImg = $("#preview-img");
const changeImgBtn = $("#change-image-btn");
const scanBtn = $("#scan-btn");
const resultsArea = $("#results-area");
const resultsLoading = $("#results-loading");
const resultsContent = $("#results-content");
const progressFill = $("#progress-fill");
const backToTop = $("#back-to-top");

// ─── State ────────────────────────────────────────────────────────
let selectedSample = null;
let uploadedFile = null;

// ─── Gemini Backend Config ────────────────────────────────────────
const BACKEND_URL = "http://localhost:5000/analyze";

// ─── Gemini Image Analysis ────────────────────────────────────────
async function analyzeWithGemini(imageSrc) {
    console.log("[EcoVision] Sending image to Gemini backend...");
    const response = await fetch(BACKEND_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: imageSrc })
    });
    if (!response.ok) {
        let errMsg = "Backend error";
        try { const err = await response.json(); errMsg = err.error || errMsg; } catch (_) { }
        throw new Error(errMsg);
    }
    const data = await response.json();
    console.log("[EcoVision] Gemini response:", data);
    return data;
}

// ─── Convert model response to EcoVision display format ──────────
function normalizeGeminiData(data) {
    const isPlant = (data.type || "animal") === "plant";
    return {
        name: data.name || "Unknown Species",
        scientific: data.scientific || "",
        type: data.type || "animal",
        confidence: data.confidence || 75,
        breed: data.breed || "",
        variety: data.variety || "",
        overview: {
            description: data.description || "",
            kingdom: data.kingdom || "",
            order: data.order || "",
            family: data.family || "",
            genus: data.genus || "",
            nativeRegion: data.nativeRegion || "",
            habitat: data.habitat || "",
            lifespan: data.lifespan || ""
        },
        traits: {
            physicalCharacteristics: Array.isArray(data.physicalCharacteristics)
                ? data.physicalCharacteristics
                : [{ label: "Size", value: "Variable" }],
            behavior: Array.isArray(data.behavior) ? data.behavior : [data.behavior || ""]
        },
        ecology: {
            ecosystemRole: data.ecosystemRole || "",
            conservationStatus: data.conservationStatus || "Not evaluated",
            pollinators: Array.isArray(data.pollinators) ? data.pollinators : [],
            threats: Array.isArray(data.threats) ? data.threats : []
        },
        usefulness: Array.isArray(data.usefulness) ? data.usefulness : []
    };
}

// ─── Navigation ───────────────────────────────────────────────────
window.addEventListener("scroll", () => {
    navbar.classList.toggle("scrolled", window.scrollY > 60);
    backToTop.classList.toggle("hidden", window.scrollY < 400);
    const sections = ["home", "scanner", "features", "knowledge", "about"];
    let current = "home";
    for (const id of sections) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 200) current = id;
    }
    $$(".nav-link").forEach((l) => l.classList.toggle("active", l.dataset.section === current));
});
navToggle.addEventListener("click", () => { navToggle.classList.toggle("open"); navLinks.classList.toggle("open"); });
$$(".nav-link").forEach((l) => l.addEventListener("click", () => { navToggle.classList.remove("open"); navLinks.classList.remove("open"); }));
backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// ─── Hero Stat Counter Animation ──────────────────────────────────
function animateCounters() {
    $$(".stat-number").forEach((el) => {
        const target = +el.dataset.target;
        const duration = 2000;
        const start = performance.now();
        const step = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const ease = 1 - Math.pow(1 - progress, 4);
            el.textContent = Math.floor(target * ease).toLocaleString();
            if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    });
}
const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { animateCounters(); statsObserver.disconnect(); } });
}, { threshold: 0.3 });
const heroStats = $(".hero-stats");
if (heroStats) statsObserver.observe(heroStats);

// ─── Floating Particles ──────────────────────────────────────────
function createParticles() {
    const container = $("#hero-particles");
    if (!container) return;
    for (let i = 0; i < 30; i++) {
        const p = document.createElement("div");
        p.className = "particle";
        const size = Math.random() * 5 + 2;
        p.style.width = size + "px";
        p.style.height = size + "px";
        p.style.left = Math.random() * 100 + "%";
        p.style.bottom = "-10px";
        p.style.setProperty("--dur", (Math.random() * 14 + 8) + "s");
        p.style.setProperty("--delay", (Math.random() * 10) + "s");
        p.style.setProperty("--opa", (Math.random() * 0.2 + 0.05).toFixed(2));
        container.appendChild(p);
    }
}
createParticles();

// ─── Scroll Reveal ───────────────────────────────────────────────
function initReveal() {
    const cards = $$(".feature-card, .knowledge-card, .step-item, .about-floating-card, .highlight-item");
    cards.forEach((c) => c.classList.add("reveal"));
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("visible"); });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    cards.forEach((c) => observer.observe(c));
}
initReveal();

// ─── Upload / Scanner Logic ──────────────────────────────────────
uploadZone.addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", (e) => { if (e.target.files.length) handleFile(e.target.files[0]); });
uploadZone.addEventListener("dragover", (e) => { e.preventDefault(); uploadZone.classList.add("drag-over"); });
uploadZone.addEventListener("dragleave", () => uploadZone.classList.remove("drag-over"));
uploadZone.addEventListener("drop", (e) => {
    e.preventDefault(); uploadZone.classList.remove("drag-over");
    if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
});

function handleFile(file) {
    if (!file.type.startsWith("image/")) return;
    uploadedFile = file;
    selectedSample = null;
    const reader = new FileReader();
    reader.onload = (e) => showPreview(e.target.result);
    reader.readAsDataURL(file);
}

function showPreview(src) {
    previewImg.src = src;
    uploadZone.classList.add("hidden");
    uploadPreview.classList.remove("hidden");
    scanBtn.classList.remove("hidden");
    resultsArea.classList.add("hidden");
}

changeImgBtn.addEventListener("click", resetUpload);
function resetUpload() {
    uploadedFile = null; selectedSample = null; fileInput.value = "";
    uploadZone.classList.remove("hidden");
    uploadPreview.classList.add("hidden");
    scanBtn.classList.add("hidden");
    resultsArea.classList.add("hidden");
}

// Sample images
$$(".sample-thumb").forEach((btn) => {
    btn.addEventListener("click", () => {
        selectedSample = btn.dataset.sample;
        uploadedFile = null;
        showPreview(btn.querySelector("img").src);
    });
});

// --- BIOLOGICAL FILTERING ---
const NATURE_KEYWORDS = ["plant", "flower", "tree", "animal", "bird", "mammal", "fish", "reptile", "insect", "canine", "feline", "canid", "felid", "species", "creature", "organism", "bloom", "leaf", "pet", "wildlife", "nature", "genus"];

function getBestBiologicalMatch(predictions) {
    if (!predictions || predictions.length === 0) return null;

    // Find the highest confidence prediction that contains a nature keyword
    for (const pred of predictions) {
        const label = pred.className.toLowerCase();
        if (NATURE_KEYWORDS.some(word => label.includes(word))) {
            return pred;
        }
    }

    // If none match specific keywords, take the top one but with lower confidence
    return predictions[0];
}

// ─── SCAN BUTTON — Gemini-powered Analysis ──────────────────────
scanBtn.addEventListener("click", startAnalysis);

async function startAnalysis() {
    // Show loading UI
    resultsArea.classList.remove("hidden");
    resultsLoading.classList.remove("hidden");
    resultsContent.classList.add("hidden");
    progressFill.style.width = "0%";
    resultsArea.scrollIntoView({ behavior: "smooth", block: "start" });

    // For sample images, use pre-built data directly (fast path)
    if (selectedSample && (selectedSample === "plant" || selectedSample === "animal")) {
        const key = selectedSample === "plant" ? "sunflower" : "golden_retriever";
        simulateProgress(() => showResults(window.SPECIES_DB[key]));
        return;
    }

    // For uploaded images — Gemini AI pipeline
    try {
        $(".loading-text").textContent = "Preparing image for analysis…";
        progressFill.style.width = "15%";

        // Step 1: Convert preview image to base64 (capped at 1024px longest side)
        const canvas = document.createElement("canvas");
        const tempImg = new Image();
        tempImg.src = previewImg.src;
        await new Promise((resolve, reject) => { tempImg.onload = resolve; tempImg.onerror = reject; });
        const MAX_PX = 1024;
        const scale = Math.min(MAX_PX / Math.max(tempImg.naturalWidth, tempImg.naturalHeight), 1.0);
        canvas.width = Math.round(tempImg.naturalWidth * scale);
        canvas.height = Math.round(tempImg.naturalHeight * scale);
        canvas.getContext("2d").drawImage(tempImg, 0, 0, canvas.width, canvas.height);
        const base64Image = canvas.toDataURL("image/jpeg", 0.92); // quality 0.92 matches backend

        // Step 2: Send to Gemini backend
        $(".loading-text").textContent = "Analyzing…";
        progressFill.style.width = "35%";

        const geminiData = await analyzeWithGemini(base64Image);
        progressFill.style.width = "75%";

        // Step 3: Normalize and display
        $(".loading-text").textContent = "Building species profile…";
        progressFill.style.width = "100%";
        await new Promise(r => setTimeout(r, 400));

        const displayData = normalizeGeminiData(geminiData);
        showResults(displayData);

    } catch (err) {
        console.error("[EcoVision] Analysis error:", err);
        $(".loading-text").textContent = "Analysis failed — is the backend running?";
        progressFill.style.width = "100%";
        // Show a friendly error message in results
        setTimeout(() => {
            resultsLoading.classList.add("hidden");
            resultsContent.classList.remove("hidden");
            $("#result-name").textContent = "Backend Offline";
            $("#result-scientific").textContent = "Start the backend: python backend.py";
            $("#result-type-badge").textContent = "Error";
            $("#confidence-label").textContent = err.message;
            $("#panel-overview").innerHTML = `<p class='info-paragraph' style='color:#f87171;'>
                ⚠️ Could not connect to the local Ollama backend.<br><br>
                Please run: <code>python backend.py</code> in the project folder,
                then make sure <code>ollama serve</code> is running and try again.
            </p>`;
            $("#panel-traits").innerHTML = "";
            $("#panel-ecology").innerHTML = "";
            $("#panel-usefulness").innerHTML = "";
            activateTab("overview");
        }, 600);
    }
}

function simulateProgress(callback) {
    let progress = 0;
    $(".loading-text").textContent = "Analyzing image with deep learning…";
    const interval = setInterval(() => {
        progress += Math.random() * 15 + 5;
        if (progress >= 100) {
            progress = 100; clearInterval(interval);
            setTimeout(callback, 400);
        }
        progressFill.style.width = progress + "%";
    }, 300);
}

function showResults(data) {
    resultsLoading.classList.add("hidden");
    resultsContent.classList.remove("hidden");
    $(".loading-text").textContent = "Analyzing image with deep learning…";

    // Thumbnail
    $("#result-thumb").innerHTML = `<img src="${previewImg.src}" alt="${data.name}" />`;

    // Identity
    const badge = $("#result-type-badge");
    const isPlant = data.type === "plant";
    badge.textContent = isPlant ? "Plant" : "Animal";
    badge.className = "result-type-badge " + data.type;
    $("#result-name").textContent = data.name;
    $("#result-scientific").textContent = data.scientific;

    // Breed / Variety highlight badge
    const breedEl = $("#result-breed");
    if (breedEl) {
        const label = isPlant ? "Variety" : "Breed";
        const value = isPlant ? data.variety : data.breed;
        if (value) {
            breedEl.innerHTML = `<span class="breed-label">${label}:</span> <span class="breed-value">${value}</span>`;
            breedEl.classList.remove("hidden");
        } else {
            breedEl.classList.add("hidden");
        }
    }

    // Confidence
    const confFill = $("#confidence-fill");
    confFill.style.width = "0%";
    setTimeout(() => (confFill.style.width = data.confidence + "%"), 100);
    $("#confidence-label").textContent = data.confidence + "% confidence";

    // Populate tabs
    populateOverview(data);
    populateTraits(data);
    populateEcology(data);
    populateUsefulness(data);
    activateTab("overview");
}

// ─── TAB SYSTEM ──────────────────────────────────────────────────
$$(".tab-btn").forEach((btn) => btn.addEventListener("click", () => activateTab(btn.dataset.tab)));
function activateTab(tab) {
    $$(".tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
    $$(".tab-panel").forEach((p) => p.classList.toggle("active", p.id === "panel-" + tab));
}

// ─── Tab Content Builders ────────────────────────────────────────
function populateOverview(data) {
    const o = data.overview;
    $("#panel-overview").innerHTML = `
        <p class="info-paragraph">${o.description}</p>
        <div class="info-group"><div class="info-group-title">Classification</div>
            <div class="info-row"><span class="info-label">Kingdom</span><span class="info-value">${o.kingdom}</span></div>
            <div class="info-row"><span class="info-label">Family</span><span class="info-value">${o.family}</span></div>
            <div class="info-row"><span class="info-label">Genus</span><span class="info-value">${o.genus}</span></div></div>
        <div class="info-group"><div class="info-group-title">Habitat & Range</div>
            <div class="info-row"><span class="info-label">Native Region</span><span class="info-value">${o.nativeRegion}</span></div>
            <div class="info-row"><span class="info-label">Habitat</span><span class="info-value">${o.habitat}</span></div>
            <div class="info-row"><span class="info-label">Lifespan</span><span class="info-value">${o.lifespan}</span></div></div>`;
}

function populateTraits(data) {
    const t = data.traits;
    const rows = t.physicalCharacteristics.map(r => `<div class="info-row"><span class="info-label">${r.label}</span><span class="info-value">${r.value}</span></div>`).join("");
    const beh = t.behavior.map(b => `<p class="info-paragraph" style="padding-left:12px;border-left:2px solid var(--border-glow);margin-bottom:10px;">${b}</p>`).join("");
    $("#panel-traits").innerHTML = `
        <div class="info-group"><div class="info-group-title">Physical Characteristics</div>${rows}</div>
        <div class="info-group"><div class="info-group-title">Behavioral Patterns</div>${beh}</div>`;
}

function populateEcology(data) {
    const e = data.ecology;
    const poll = e.pollinators.length ? `<div class="info-group"><div class="info-group-title">${data.type === 'plant' ? 'Pollinators' : 'Key Relationships'}</div><div class="info-tags">${e.pollinators.map(p => `<span class="info-tag">${p}</span>`).join("")}</div></div>` : "";
    const threats = e.threats.length ? `<div class="info-tags" style="margin-top:8px;">${e.threats.map(t => `<span class="info-tag" style="background:rgba(248,113,113,.1);color:#f87171;border-color:rgba(248,113,113,.2);">${t}</span>`).join("")}</div>` : "";
    $("#panel-ecology").innerHTML = `
        <div class="info-group"><div class="info-group-title">Ecosystem Role</div><p class="info-paragraph">${e.ecosystemRole}</p></div>
        <div class="info-group"><div class="info-group-title">Conservation Status</div><p class="info-paragraph">${e.conservationStatus}</p></div>
        ${poll}
        <div class="info-group"><div class="info-group-title">Threats & Challenges</div>${threats}</div>`;
}

function populateUsefulness(data) {
    const cards = data.usefulness.map(u => `<div class="use-card"><div class="use-card-icon">${u.icon}</div><div class="use-card-title">${u.title}</div><div class="use-card-desc">${u.description}</div></div>`).join("");
    $("#panel-usefulness").innerHTML = `
        <div class="info-group"><div class="info-group-title">Human Applications & Value</div></div>
        <div class="usefulness-grid">${cards}</div>`;
}

// Scan again
$("#scan-again-btn").addEventListener("click", resetUpload);

// Hero scan button
const heroScanBtn = $("#hero-scan-btn");
if (heroScanBtn) {
    heroScanBtn.addEventListener("click", (e) => {
        e.preventDefault();
        document.getElementById("scanner").scrollIntoView({ behavior: "smooth" });
    });
}

// Smooth scroll
$$('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
        const target = document.querySelector(this.getAttribute("href"));
        if (target) { e.preventDefault(); target.scrollIntoView({ behavior: "smooth" }); }
    });
});
