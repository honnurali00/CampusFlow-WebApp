
// ===== PAGE LOADER =====

window.addEventListener("load", function () {
    const loader = document.getElementById("loader");

    setTimeout(() => {
        if (loader) loader.classList.add("hide");
    }, 700);
});


// ===== MOBILE NAVIGATION =====

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) menuToggle.addEventListener("click", function () {
    navLinks.classList.toggle("open");
});

document.querySelectorAll(".nav-links a").forEach(link => {
    link.addEventListener("click", function () {
        navLinks.classList.remove("open");
    });
});


// ===== SCROLL REVEAL ANIMATION =====

const revealElements = document.querySelectorAll(".reveal");

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.12
});

revealElements.forEach(element => {
    revealObserver.observe(element);
});


// ===== ANIMATED STATISTICS =====

let countersStarted = false;

function startCounters() {
    if (countersStarted) return;

    const dashboard = document.querySelector(".dashboard-card");

    if (!dashboard) return;

    const dashboardPosition = dashboard.getBoundingClientRect().top;

    if (dashboardPosition < window.innerHeight * 0.85) {
        countersStarted = true;

        document.querySelectorAll(".counter").forEach(counter => {
            const target = Number(counter.dataset.target);
            const duration = 1500;
            const startTime = performance.now();

            function updateCounter(currentTime) {
                const progress = Math.min(
                    (currentTime - startTime) / duration,
                    1
                );

                const easedProgress = 1 - Math.pow(1 - progress, 3);

                counter.textContent = Math.floor(
                    easedProgress * target
                );

                if (progress < 1) {
                    requestAnimationFrame(updateCounter);
                } else {
                    counter.textContent = target;
                }
            }

            requestAnimationFrame(updateCounter);
        });
    }
}


// ===== CURSOR GLOW =====

const cursorGlow = document.getElementById("cursorGlow");

document.addEventListener("mousemove", function (event) {
    if (window.innerWidth > 760) {
        if (cursorGlow) { cursorGlow.style.left = event.clientX + "px"; cursorGlow.style.top = event.clientY + "px"; }
    }
});


// ===== BACK TO TOP BUTTON =====

const backToTop = document.getElementById("backToTop");

window.addEventListener("scroll", function () {
    if (window.scrollY > 450) {
        if (backToTop) backToTop.classList.add("show");
    } else {
        if (backToTop) backToTop.classList.remove("show");
    }

    startCounters();
});

if (backToTop) backToTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
});


// ===== CARD MOUSE MOVEMENT =====

const featureCards = document.querySelectorAll(".feature-card");

featureCards.forEach(card => {
    card.addEventListener("mousemove", function (event) {
        if (window.innerWidth <= 760) return;

        const rect = card.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = (centerY - y) / 18;
        const rotateY = (x - centerX) / 18;

        card.style.transform =
            `translateY(-8px) perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    card.addEventListener("mouseleave", function () {
        card.style.transform = "";
    });
});


// ===== START INITIAL ANIMATIONS =====

window.addEventListener("load", function () {
    startCounters();
});
