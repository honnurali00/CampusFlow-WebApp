
import { supabase } from "./supabase.js";

const pages = {
    Student: "student-dashboard.html",
    Faculty: "faculty-dashboard.html",
    Technician: "technician-dashboard.html",
    Admin: "admin-dashboard.html"
};

// LOGIN
const login = document.getElementById("loginForm");

if (login) {
    login.addEventListener("submit", async (e) => {
        e.preventDefault();

        const msg = document.getElementById("loginMessage");
        msg.textContent = "Signing in...";

        try {
            const email = document.getElementById("loginEmail").value.trim();
            const password = document.getElementById("loginPassword").value;
            const selected = document.getElementById("loginRole").value;

            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password
            });

            if (error) throw error;

            const { data: profile, error: profileError } = await supabase
                .from("profiles")
                .select("id, full_name, role")
                .eq("id", data.user.id)
                .single();

            if (profileError) throw profileError;

            if (!pages[profile.role]) {
                throw new Error("Invalid account role.");
            }

            if (selected !== profile.role) {
                throw new Error(
                    `This account belongs to ${profile.role}. Please select that role.`
                );
            }

            sessionStorage.setItem("campusflowName", profile.full_name);
            sessionStorage.setItem("campusflowRole", profile.role);
            sessionStorage.setItem("campusflowUserId", profile.id);

            location.replace(pages[profile.role]);

        } catch (err) {
            console.error(err);
            msg.textContent = err.message || "Login failed.";
            await supabase.auth.signOut();
        }
    });
}

// STUDENT REGISTRATION
const register = document.getElementById("registerForm");

if (register) {
    register.addEventListener("submit", async (e) => {
        e.preventDefault();

        const msg = document.getElementById("registerMessage");

        const full_name = document.getElementById("registerName").value.trim();
        const email = document.getElementById("registerEmail").value.trim();
        const password = document.getElementById("registerPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        if (password !== confirmPassword) {
            msg.textContent = "Passwords do not match.";
            return;
        }

        msg.textContent = "Creating student account...";

        try {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        full_name: full_name
                    }
                }
            });

            if (error) throw error;

            if (!data.session) {
                msg.style.color = "#31834d";
                msg.textContent =
                    "Account created! Please verify your email, then log in.";
            } else {
                msg.style.color = "#31834d";
                msg.textContent = "Account created successfully! You can log in.";
            }

            register.reset();

        } catch (err) {
            console.error(err);
            msg.textContent = err.message || "Registration failed.";
        }
    });
}

// SHOW / HIDE PASSWORD
document.querySelectorAll(".password-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
        const input = document.getElementById(btn.dataset.target);

        if (!input) return;

        input.type = input.type === "password" ? "text" : "password";
        btn.textContent = input.type === "password" ? "SHOW" : "HIDE";
    });
});
