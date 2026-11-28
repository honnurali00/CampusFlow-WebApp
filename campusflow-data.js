import { supabase } from "./supabase.js";

export async function requireRole(allowedRoles) {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) { window.location.replace("login.html"); throw new Error("Please sign in."); }
    const { data: profile, error: profileError } = await supabase.from("profiles")
        .select("id, full_name, email, role").eq("id", user.id).single();
    if (profileError || !profile || !allowedRoles.includes(profile.role)) {
        await supabase.auth.signOut(); window.location.replace("login.html");
        throw new Error("You do not have permission to access this page.");
    }
    const welcome = document.getElementById("welcomeTitle");
    if (welcome) welcome.textContent = `Welcome${profile.role === "Student" ? " back" : ""}, ${profile.full_name}! 👋`;
    const name = document.getElementById("userName"); if (name) name.textContent = profile.full_name;
    const avatar = document.getElementById("userAvatar"); if (avatar) avatar.textContent = (profile.full_name || "?").charAt(0).toUpperCase();
    const date = document.getElementById("todayDate");
    if (date) date.textContent = new Date().toLocaleDateString("en-IN", {day:"numeric",month:"short",year:"numeric"});
    document.getElementById("logoutBtn")?.addEventListener("click", async () => {
        await supabase.auth.signOut(); sessionStorage.clear(); window.location.replace("login.html");
    });
    return profile;
}
export async function fetchReports(profile) {
    let q = supabase.from("reports").select("*").order("created_at", {ascending:false});
    if (profile.role === "Student") q = q.eq("user_id", profile.id);
    if (profile.role === "Technician") q = q.eq("assigned_to", profile.full_name);
    const {data,error} = await q; if(error) throw error; return data || [];
}
export function updateStats(reports) {
    const values = {totalCount:reports.length,pendingCount:reports.filter(r=>r.status==="Pending").length,
    progressCount:reports.filter(r=>r.status==="In Progress").length,resolvedCount:reports.filter(r=>r.status==="Resolved").length};
    Object.entries(values).forEach(([id,v])=>{const e=document.getElementById(id);if(e)e.textContent=v;});
}
export function showError(error,id) {
    console.error(error); const el=document.getElementById(id);
    if(el){el.textContent=error.message||"Something went wrong.";el.style.color="#c43f35";}
    else alert(error.message||"Something went wrong.");
}
export function makeReportCard(report) {
    const row=document.createElement("div"); row.className="report-row";
    const details=document.createElement("div"), title=document.createElement("div"), meta=document.createElement("div");
    title.className="report-title"; title.textContent=report.title;
    meta.className="report-meta"; meta.textContent=`${report.classroom} • ${report.category} • ${report.date || new Date(report.created_at).toLocaleDateString("en-IN")}`;
    const desc=document.createElement("div");desc.className="report-meta";desc.textContent=report.description;
    details.append(title,meta,desc);
    const priority=document.createElement("span");priority.className=`priority ${report.priority}`;priority.textContent=report.priority;
    const status=document.createElement("span");status.className=`status ${(report.status||"Pending").replaceAll(" ","-")}`;status.textContent=report.status||"Pending";
    row.append(details,priority,status);return row;
}
