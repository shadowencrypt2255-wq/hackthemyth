document.addEventListener('DOMContentLoaded', () => {

    // --- Mobile Navigation ---
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    if (hamburger) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');

            // Toggle animation on hamburger spans
            const spans = hamburger.querySelectorAll('span');
            if (navLinks.classList.contains('active')) {
                spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
                spans[1].style.opacity = '0';
                spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
            } else {
                spans[0].style.transform = 'none';
                spans[1].style.opacity = '1';
                spans[2].style.transform = 'none';
            }
        });
    }

    // --- Close Nav When Link Clicked On Mobile ---
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            if (navLinks.classList.contains('active')) {
                hamburger.click(); // programmatically close
            }
        });
    });

    // --- Registration & Login Modal ---
    const modal = document.getElementById('registration-modal');
    const navRegisterBtn = document.getElementById('nav-register-btn');
    const heroRegisterBtn = document.getElementById('hero-register-btn');
    const closeBtn = document.querySelector('.close-btn');
    const modalTitle = document.getElementById('modal-title');

    // Tabs
    const tabRegister = document.getElementById('tab-register');
    const tabLogin = document.getElementById('tab-login');
    const formRegister = document.getElementById('form-register');
    const formLogin = document.getElementById('form-login');
    const loginStatusBanner = document.getElementById('login-status-banner');
    const loginBtn = document.getElementById('login-btn');

    // Register Toggles
    const radios = document.querySelectorAll('input[name="reg-type"]');
    const teamNameGroup = document.getElementById('team-name-group');
    const member1Fields = document.getElementById('member1-fields');
    const member1Heading = member1Fields.querySelector('h4');
    const member2Fields = document.getElementById('member2-fields');
    const regMessage = document.getElementById('reg-message');
    const loginMessage = document.getElementById('login-message');

    // Registration Type Toggle
    radios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            const isTeam = e.target.value === 'team';

            if (isTeam) {
                teamNameGroup.classList.remove('hidden');
                document.getElementById('reg-team-name').required = true;
                member1Heading.classList.remove('hidden');
                member2Fields.classList.remove('hidden');

                // Make Member 2 fields required
                document.getElementById('reg-name-2').required = true;
                document.getElementById('reg-user-2').required = true;
                document.getElementById('reg-whatsapp-2').required = true;
                document.getElementById('reg-email-2').required = true;
                document.getElementById('reg-pass-2').required = true;
            } else {
                teamNameGroup.classList.add('hidden');
                document.getElementById('reg-team-name').required = false;
                member1Heading.classList.add('hidden');
                member2Fields.classList.add('hidden');

                // Remove required from Member 2
                document.getElementById('reg-name-2').required = false;
                document.getElementById('reg-user-2').required = false;
                document.getElementById('reg-whatsapp-2').required = false;
                document.getElementById('reg-email-2').required = false;
                document.getElementById('reg-pass-2').required = false;
            }
        });
    });

    // Check login status from server
    const checkLoginStatus = async () => {
        try {
            const res = await fetch('/api/status');
            const data = await res.json();
            if (data.login_enabled) {
                loginStatusBanner.style.display = 'none';
                loginBtn.disabled = false;
            } else {
                loginStatusBanner.style.display = 'block';
                loginStatusBanner.textContent = "Login is currently disabled by administrators.";
                loginBtn.disabled = true;
            }
        } catch (err) {
            loginStatusBanner.textContent = "Server connection error.";
            loginBtn.disabled = true;
        }
    };

    // Tab Switching
    tabRegister.addEventListener('click', () => {
        tabRegister.classList.add('active');
        tabLogin.classList.remove('active');
        formRegister.classList.remove('hidden');
        formLogin.classList.add('hidden');
        modalTitle.textContent = "Registration";
    });

    tabLogin.addEventListener('click', () => {
        tabLogin.classList.add('active');
        tabRegister.classList.remove('active');
        formLogin.classList.remove('hidden');
        formRegister.classList.add('hidden');
        modalTitle.textContent = "Team Login";
        checkLoginStatus();
    });

    const openModal = (e) => {
        e.preventDefault();
        modal.style.display = 'block';
        setTimeout(() => { modal.classList.add('show'); }, 10);
    };

    const closeModal = () => {
        modal.classList.remove('show');
        setTimeout(() => { modal.style.display = 'none'; }, 300);
    };

    if (navRegisterBtn) navRegisterBtn.addEventListener('click', openModal);
    if (heroRegisterBtn) heroRegisterBtn.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    // Form Submissions
    formRegister.addEventListener('submit', async (e) => {
        e.preventDefault();
        regMessage.textContent = "Processing...";
        regMessage.style.color = "var(--mythic-gold)";

        const type = document.querySelector('input[name="reg-type"]:checked').value;
        let payload = { type };

        const member1 = {
            name: document.getElementById('reg-name-1').value,
            username: document.getElementById('reg-user-1').value,
            whatsapp: document.getElementById('reg-whatsapp-1').value,
            email: document.getElementById('reg-email-1').value,
            password: document.getElementById('reg-pass-1').value
        };

        if (type === 'individual') {
            payload.user = member1;
        } else {
            payload.team_name = document.getElementById('reg-team-name').value;
            payload.member1 = member1;
            payload.member2 = {
                name: document.getElementById('reg-name-2').value,
                username: document.getElementById('reg-user-2').value,
                whatsapp: document.getElementById('reg-whatsapp-2').value,
                email: document.getElementById('reg-email-2').value,
                password: document.getElementById('reg-pass-2').value
            };
        }

        try {
            const res = await fetch('/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();

            if (res.ok) {
                regMessage.textContent = data.message + " Redirecting to secure payment portal...";
                regMessage.style.color = "var(--primary-green)";
                formRegister.reset();

                // Redirect to payment portal after a short delay
                setTimeout(() => {
                    window.location.href = 'payment.html';
                }, 2000);
            } else {
                regMessage.textContent = data.error || "Registration failed.";
                regMessage.style.color = "var(--spartan-red)";
            }
        } catch (err) {
            regMessage.textContent = "Could not connect to the server.";
            regMessage.style.color = "var(--spartan-red)";
        }
    });

    formLogin.addEventListener('submit', async (e) => {
        e.preventDefault();
        loginMessage.textContent = "Authenticating...";
        loginMessage.style.color = "var(--text-muted)";

        const username = document.getElementById('login-user').value;
        const password = document.getElementById('login-pass').value;

        try {
            const res = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await res.json();

            if (res.ok) {
                loginMessage.textContent = `Welcome, ${data.user.username}!`;
                loginMessage.style.color = "var(--primary-green)";

                // Store user in localStorage
                localStorage.setItem('currentUser', JSON.stringify(data.user));

                setTimeout(() => {
                    closeModal();
                    window.location.href = 'challenges.html';
                }, 1500);
            } else {
                loginMessage.textContent = data.error;
                loginMessage.style.color = "var(--spartan-red)";
            }
        } catch (err) {
            loginMessage.textContent = "Connection error.";
            loginMessage.style.color = "var(--primary-red)";
        }
    });

    // Close modal when clicking outside of it
    window.addEventListener('click', (event) => {
        if (event.target == modal) {
            closeModal();
        }
    });



    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return; // ignore #

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                targetElement.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    // --- tsParticles Animation ---
    if (document.getElementById("tsparticles")) {
        tsParticles.load("tsparticles", {
            fpsLimit: 120,
            background: {
                color: { value: "transparent" },
            },
            interactivity: {
                events: {
                    onHover: { enable: true, mode: "grab" },
                    onClick: { enable: true, mode: "push" },
                },
                modes: {
                    grab: {
                        distance: 200,
                        links: { opacity: 1 }
                    },
                    push: { quantity: 3 },
                },
            },
            particles: {
                color: {
                    value: ["#B3001B", "#ffffff"],
                },
                links: {
                    color: "#ffffff",
                    distance: 180,
                    enable: true,
                    opacity: 0.4,
                    width: 1,
                    consent: false,
                    triangles: {
                        enable: false
                    }
                },
                move: {
                    direction: "none",
                    enable: true,
                    outModes: { default: "out" },
                    random: true,
                    speed: 0.8,
                    straight: false,
                },
                number: {
                    density: { enable: true, area: 800 },
                    value: 80,
                },
                opacity: {
                    value: { min: 0.3, max: 0.8 },
                    animation: {
                        enable: true,
                        speed: 1,
                        sync: false
                    }
                },
                shape: { type: "circle" },
                size: {
                    value: { min: 1, max: 3 },
                    random: true,
                },
            },
            detectRetina: true,
        }).then(() => {
            console.log("tsParticles effectively loaded with Star Map config!");
        }).catch((err) => {
            console.error("tsParticles failed to load:", err);
        });
    }

    // --- Subtle Hover Glow (replaces messy glitch effect) ---
    const glitchElements = document.querySelectorAll('.glitch-text, .logo');
    glitchElements.forEach(el => {
        el.addEventListener('mouseover', () => {
            el.style.textShadow = `0 0 12px rgba(179, 0, 27, 0.8), 0 0 25px rgba(179, 0, 27, 0.4)`;
            el.style.transition = 'text-shadow 0.3s ease';
        });
        el.addEventListener('mouseout', () => {
            el.style.textShadow = '';
        });
    });

    // --- Terminal Typing Animation ---
    function initTyping() {
        const text = "connect --node=Olympus_Core";
        const element = document.getElementById('typingText');
        if (!element) return;

        let i = 0;
        function type() {
            if (i < text.length) {
                element.textContent += text.charAt(i);
                i++;
                setTimeout(type, 100);
            }
        }
        type();
    }

    initTyping();

});
