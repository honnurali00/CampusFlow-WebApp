
import { supabase } from "./supabase.js";
import {
    requireRole,
    fetchReports,
    updateStats,
    makeReportCard,
    showError
} from "./campusflow-data.js";

let profile, reports = [];

const list = document.getElementById("reportsList");
const form = document.getElementById("issueForm");

async function refresh() {
    reports = await fetchReports(profile);
    updateStats(reports);

    list.replaceChildren();

    if (!reports.length) {
        list.innerHTML = `
            <div class="empty-state">
                <span>📭</span>
                <h3>No reports yet</h3>
                <p>Your submitted reports will appear here.</p>
            </div>`;
        return;
    }

    reports.forEach(r => list.append(makeReportCard(r)));
}

(async () => {
    try {
        profile = await requireRole(["Student"]);
        await refresh();
    } catch (e) {
        showError(e, "formMessage");
    }
})();

form.addEventListener("submit", async e => {
    e.preventDefault();

    const msg = document.getElementById("formMessage");
    msg.textContent = "Submitting...";

    if (!profile) {
        msg.textContent = "Session expired. Please log in again.";
        return;
    }

    const report = {
        user_id: profile.id,
        title: document.getElementById("issueTitle").value.trim(),
        category: document.getElementById("issueCategory").value,

        // Database column is location, not classroom
        location: document.getElementById("classroom").value.trim(),

        priority: document.getElementById("priority").value,
        description: document.getElementById("issueDescription").value.trim(),
        status: "Pending"
    };

    try {
        const { error } = await supabase
            .from("reports")
            .insert(report);

        if (error) throw error;

        form.reset();
        msg.style.color = "#31834d";
        msg.textContent = "✓ Report submitted successfully.";

        await refresh();

    } catch (err) {
        showError(err, "formMessage");
    }
});

document.querySelectorAll(".nav-link").forEach(a =>
    a.addEventListener("click", () => {
        document.querySelectorAll(".nav-link").forEach(x =>
            x.classList.remove("active")
        );
        a.classList.add("active");
    })
);
