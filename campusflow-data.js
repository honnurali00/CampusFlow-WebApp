
import { supabase } from "./supabase.js";

// ==========================================
// 1. CHECK LOGIN AND USER ROLE
// ==========================================

export async function requireRole(allowedRoles) {
    const {
        data: { user },
        error
    } = await supabase.auth.getUser();

    if (error || !user) {
        window.location.replace("login.html");
        throw new Error("Please sign in.");
    }

    const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("id, full_name, email, role")
        .eq("id", user.id)
        .single();

    if (
        profileError ||
        !profile ||
        !allowedRoles.includes(profile.role)
    ) {
        await supabase.auth.signOut();
        window.location.replace("login.html");

        throw new Error(
            "You do not have permission to access this page."
        );
    }

    // Welcome message
    const welcome = document.getElementById("welcomeTitle");

    if (welcome) {
        welcome.textContent =
            `Welcome${profile.role === "Student" ? " back" : ""}, ${profile.full_name}! 👋`;
    }

    // User name
    const name = document.getElementById("userName");

    if (name) {
        name.textContent = profile.full_name;
    }

    // Avatar
    const avatar = document.getElementById("userAvatar");

    if (avatar) {
        avatar.textContent =
            (profile.full_name || "?").charAt(0).toUpperCase();
    }

    // Date
    const date = document.getElementById("todayDate");

    if (date) {
        date.textContent = new Date().toLocaleDateString(
            "en-IN",
            {
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        );
    }

    // Logout
    document.getElementById("logoutBtn")?.addEventListener(
        "click",
        async () => {
            await supabase.auth.signOut();
            sessionStorage.clear();
            window.location.replace("login.html");
        }
    );

    return profile;
}


// ==========================================
// 2. FETCH REPORTS
// ==========================================

export async function fetchReports(profile) {

    let query = supabase
        .from("reports")
        .select("*")
        .order("created_at", {
            ascending: false
        });

    // Student sees their own reports
    if (profile.role === "Student") {
        query = query.eq("user_id", profile.id);
    }

    // Technician sees reports assigned to their UUID
    if (profile.role === "Technician") {
        query = query.eq(
            "assigned_technician_id",
            profile.id
        );
    }

    // Faculty and Admin can fetch reports allowed by RLS
    const { data, error } = await query;

    if (error) {
        throw error;
    }

    return data || [];
}


// ==========================================
// 3. UPDATE DASHBOARD STATISTICS
// ==========================================

export function updateStats(reports) {

    const values = {
        totalCount: reports.length,

        pendingCount: reports.filter(
            r => r.status === "Pending"
        ).length,

        progressCount: reports.filter(
            r => r.status === "In Progress"
        ).length,

        resolvedCount: reports.filter(
            r => r.status === "Resolved"
        ).length
    };

    Object.entries(values).forEach(([id, value]) => {

        const element = document.getElementById(id);

        if (element) {
            element.textContent = value;
        }

    });
}


// ==========================================
// 4. DISPLAY ERRORS
// ==========================================

export function showError(error, id) {

    console.error(error);

    const element = document.getElementById(id);

    if (element) {

        element.textContent =
            error.message || "Something went wrong.";

        element.style.color = "#c43f35";

    } else {

        alert(error.message || "Something went wrong.");

    }
}


// ==========================================
// 5. CREATE REPORT CARD
// ==========================================

export function makeReportCard(report) {

    const row = document.createElement("div");

    row.className = "report-row";

    const details = document.createElement("div");

    const title = document.createElement("div");

    const meta = document.createElement("div");

    title.className = "report-title";

    title.textContent = report.title;

    meta.className = "report-meta";

    meta.textContent =
        `${report.location || "No location"} • ${report.category} • ${
            report.date ||
            new Date(report.created_at).toLocaleDateString("en-IN")
        }`;

    const description = document.createElement("div");

    description.className = "report-meta";

    description.textContent = report.description;

    details.append(title, meta, description);

    // Priority
    const priority = document.createElement("span");

    priority.className =
        `priority ${report.priority}`;

    priority.textContent = report.priority;

    // Status
    const status = document.createElement("span");

    status.className =
        `status ${(report.status || "Pending").replaceAll(" ", "-")}`;

    status.textContent =
        report.status || "Pending";

    row.append(details, priority, status);

    return row;
}
