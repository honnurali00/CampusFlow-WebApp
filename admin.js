
import { supabase } from "./supabase.js";
import {
    requireRole,
    fetchReports,
    updateStats,
    showError
} from "./campusflow-data.js";

let profile, reports = [], users = [];

const root = document.getElementById("adminReports");
const usersRoot = document.getElementById("usersList");

const statusFilter = document.getElementById("statusFilter");
const priorityFilter = document.getElementById("priorityFilter");

// Refresh reports
async function refresh() {
    reports = await fetchReports(profile);
    updateStats(reports);

    document.getElementById("assignedCount").textContent =
        reports.filter(r => r.assigned_technician_id).length;

    renderReports();
}

// Render reports
function renderReports() {
    root.replaceChildren();

    const rows = reports.filter(r =>
        (statusFilter.value === "All" || r.status === statusFilter.value) &&
        (priorityFilter.value === "All" || r.priority === priorityFilter.value)
    );

    if (!rows.length) {
        root.innerHTML =
            '<div class="empty-state"><span>📭</span><h3>No reports found</h3></div>';
        return;
    }

    rows.forEach(r => {
        const card = document.createElement("article");
        card.style.cssText = "padding:20px 0;border-bottom:1px solid #eee";

        const h = document.createElement("h3");
        h.textContent = r.title;

        const desc = document.createElement("p");
        desc.textContent =
            `${r.description} | ${r.location || "No location"} | ${r.category} | ${r.priority}`;

        const owner = document.createElement("p");
        owner.className = "report-meta";

        const assignedTechnician = users.find(
            u => u.id === r.assigned_technician_id
        );

        owner.textContent =
            `Reported by: ${r.user_id} • Assigned: ${
                assignedTechnician?.full_name || "Not assigned"
            }`;

        // Technician name input
        const assign = document.createElement("input");
        assign.placeholder = "Technician full name";
        assign.value = assignedTechnician?.full_name || "";

        // Save assignment
        const ab = document.createElement("button");
        ab.className = "submit-btn";
        ab.type = "button";
        ab.textContent = "Save Assignment";

        ab.addEventListener("click", async () => {
            try {
                const technicianName = assign.value.trim();

                if (!technicianName) {
                    alert("Please enter a technician name.");
                    return;
                }

                // Find technician UUID
                const technician = users.find(
                    u => u.role === "Technician" &&
                    u.full_name?.toLowerCase() === technicianName.toLowerCase()
                );

                if (!technician) {
                    alert("Invalid technician name. Please enter a registered technician name.");
                    return;
                }

                // Save UUID, not technician name
                const { error } = await supabase
                    .from("reports")
                    .update({
                        assigned_technician_id: technician.id
                    })
                    .eq("id", r.id);

                if (error) throw error;

                alert("Technician assigned successfully!");
                await refresh();

            } catch (e) {
                showError(e);
            }
        });

        // Status selection
        const sel = document.createElement("select");

        ["Pending", "In Progress", "Resolved"].forEach(s => {
            const o = document.createElement("option");
            o.value = s;
            o.textContent = s;
            o.selected = s === r.status;
            sel.append(o);
        });

        // Update status
        const sb = document.createElement("button");
        sb.className = "submit-btn";
        sb.type = "button";
        sb.textContent = "Update Status";

        sb.addEventListener("click", async () => {
            try {
                const { error } = await supabase
                    .from("reports")
                    .update({ status: sel.value })
                    .eq("id", r.id);

                if (error) throw error;

                alert("Status updated successfully!");
                await refresh();

            } catch (e) {
                showError(e);
            }
        });

        // Delete report
        const del = document.createElement("button");
        del.type = "button";
        del.textContent = "Delete Report";

        del.addEventListener("click", async () => {
            if (!confirm("Delete this report permanently?")) return;

            try {
                const { error } = await supabase
                    .from("reports")
                    .delete()
                    .eq("id", r.id);

                if (error) throw error;

                await refresh();

            } catch (e) {
                showError(e);
            }
        });

        card.append(h, desc, owner, assign, ab, sel, sb, del);
        root.append(card);
    });
}

// Load registered users and technician UUIDs
async function loadUsers() {
    const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email, role")
        .order("full_name");

    if (error) throw error;

    users = data || [];

    document.getElementById("userCount").textContent = users.length;

    usersRoot.replaceChildren();

    users.forEach(u => {
        const row = document.createElement("div");
        row.className = "report-row";

        const d = document.createElement("div");
        const n = document.createElement("strong");
        const em = document.createElement("div");

        n.textContent = u.full_name;
        em.textContent = u.email;

        d.append(n, em);

        const role = document.createElement("span");
        role.textContent = u.role;

        row.append(d, role);
        usersRoot.append(row);
    });

    if (!users.length) {
        usersRoot.textContent = "No registered users yet.";
    }
}

// Initialize Admin dashboard
(async () => {
    try {
        profile = await requireRole(["Admin"]);

        await loadUsers();
        await refresh();

    } catch (e) {
        showError(e);
    }
})();

// Filters
statusFilter.addEventListener("change", renderReports);
priorityFilter.addEventListener("change", renderReports);

// Navigation
document.querySelectorAll(".nav-link").forEach(a =>
    a.addEventListener("click", () => {
        document.querySelectorAll(".nav-link").forEach(x =>
            x.classList.remove("active")
        );

        a.classList.add("active");
    })
);
