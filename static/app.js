
let currentInspection = null;

const form = document.getElementById("inspectionForm");
const formCard = document.getElementById("formCard");
const runningCard = document.getElementById("runningCard");
const completeCard = document.getElementById("completeCard");
const progressBar = document.getElementById("progressBar");
const sampleText = document.getElementById("sampleText");
const inspectionIdText = document.getElementById("inspectionIdText");

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    const response = await fetch("/api/inspections", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
        alert(data.message || "Unable to create inspection.");
        return;
    }

    currentInspection = data.inspection;
    inspectionIdText.textContent = currentInspection.inspection_id;

    formCard.classList.add("hidden");
    runningCard.classList.remove("hidden");

    // Temporary demo flow. Later this block will be replaced by
    // live ESP32 status/sample updates.
    let sample = 0;
    const total = 20;

    const timer = setInterval(async () => {
        sample++;
        const pct = Math.round(sample / total * 100);
        progressBar.style.width = pct + "%";
        sampleText.textContent = `Collecting sample ${sample} / ${total}`;

        if (sample >= total) {
            clearInterval(timer);
            await finishDemoInspection();
        }
    }, 150);
});

async function finishDemoInspection() {
    const response = await fetch(
        `/api/inspections/${currentInspection.inspection_id}/demo-complete`,
        {method: "POST"}
    );

    const data = await response.json();

    if (!response.ok) {
        alert(data.message || "Inspection failed.");
        return;
    }

    currentInspection = data.inspection;
    runningCard.classList.add("hidden");
    completeCard.classList.remove("hidden");

    document.getElementById("resultText").textContent = currentInspection.result;
    document.getElementById("scoreText").textContent =
        `Emission Score: ${currentInspection.emission_score}/100  •  Confidence: ${currentInspection.confidence}`;
    document.getElementById("completeId").textContent =
        `Inspection ID: ${currentInspection.inspection_id}`;
}

document.getElementById("pdfButton").addEventListener("click", async () => {
    if (!currentInspection) return;

    const message = document.getElementById("pdfMessage");
    message.textContent = "Generating professional PDF report...";

    const response = await fetch(
        `/api/inspections/${currentInspection.inspection_id}/report`,
        {method: "POST"}
    );
    const data = await response.json();

    if (!response.ok) {
        message.textContent = data.message || "Could not generate report.";
        return;
    }

    message.textContent = "Report generated. Download started.";
    window.location.href = data.download_url;
});

document.getElementById("newButton").addEventListener("click", () => {
    window.location.reload();
});
