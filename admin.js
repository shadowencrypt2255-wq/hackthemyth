document.addEventListener('DOMContentLoaded', () => {

    // Auth State
    let adminCredentials = { username: '', password: '' };

    // Views
    const loginView = document.getElementById('admin-login-view');
    const dashboardView = document.getElementById('admin-dashboard-view');

    // Login
    const adminLoginForm = document.getElementById('admin-login-form');
    if (adminLoginForm) {
        adminLoginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const user = document.getElementById('admin-user').value;
            const pass = document.getElementById('admin-pass').value;
            const msg = document.getElementById('admin-login-msg');

            // Simple test fetch to verify credentials
            try {
                const res = await fetch(`/api/admin/challenges?admin_username=${user}&admin_password=${pass}`);
                if (res.ok) {
                    adminCredentials = { username: user, password: pass };
                    loginView.classList.add('hidden');
                    dashboardView.classList.remove('hidden');
                    document.body.classList.remove('admin-body'); // Remove center alignment

                    // Initial Data Load
                    loadUsers();
                    loadChallenges();
                } else {
                    msg.textContent = "Invalid Credentials";
                    msg.style.color = "var(--spartan-red)";
                }
            } catch (err) {
                msg.textContent = "Connection Error";
            }
        });
    }

    document.getElementById('logout-btn').addEventListener('click', () => {
        adminCredentials = { username: '', password: '' };
        dashboardView.classList.add('hidden');
        loginView.classList.remove('hidden');
        document.body.classList.add('admin-body');
    });

    // Navigation Tabs
    const navTabs = document.querySelectorAll('.nav-tab[data-target]');
    const contentTabs = document.querySelectorAll('.dashboard-tab');

    navTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active classes
            navTabs.forEach(t => t.classList.remove('active'));
            contentTabs.forEach(c => { c.classList.add('hidden'); c.classList.remove('active-tab'); });

            // Add active class to clicked
            tab.classList.add('active');
            const targetId = tab.getAttribute('data-target');
            const targetContent = document.getElementById(targetId);
            targetContent.classList.remove('hidden');
            targetContent.classList.add('active-tab');

            // Refresh data on tab click
            if (targetId === 'tab-users') loadUsers();
            if (targetId === 'tab-challenges') loadChallenges();
        });
    });

    // Refresh Buttons
    document.getElementById('refresh-users-btn').addEventListener('click', () => {
        loadUsers();
    });

    document.getElementById('refresh-chals-btn').addEventListener('click', () => {
        loadChallenges();
    });

    // Load Data: Users
    async function loadUsers() {
        try {
            const res = await fetch(`/api/admin/users?admin_username=${adminCredentials.username}&admin_password=${adminCredentials.password}`);
            const data = await res.json();
            const tbody = document.getElementById('users-table-body');
            tbody.innerHTML = '';

            if (res.ok && data.users) {
                data.users.forEach(u => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td class="hide-print">${u.id}</td>
                        <td class="hide-print"><span style="color: ${u.type === 'team' ? 'var(--mythic-gold)' : 'var(--text-main)'}">${u.type}</span></td>
                        <td>${u.team_name || '-'}</td>
                        <td>${u.name}</td>
                        <td class="hide-print" style="color: var(--primary-green)">${u.username}</td>
                        <td>${u.whatsapp}</td>
                        <td>${u.email}</td>
                        <td class="hide-print"><button class="btn secondary-btn" style="padding: 5px 10px; font-size: 0.8rem; background: var(--spartan-red); color: white;" onclick="deleteUser(${u.id})">Delete</button></td>
                    `;
                    tbody.appendChild(row);
                });
            }
        } catch (err) {
            console.error("Failed to load users");
        }
    }

    window.deleteUser = async function (userId) {
        if (!confirm("Are you sure you want to delete this user?")) return;
        try {
            const res = await fetch('/api/admin/users/delete', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    admin_username: adminCredentials.username,
                    admin_password: adminCredentials.password,
                    user_id: userId
                })
            });
            if (res.ok) {
                loadUsers();
            } else {
                alert("Failed to delete user");
            }
        } catch (e) {
            alert("Error connecting to server");
        }
    };

    document.getElementById('delete-all-users-btn').addEventListener('click', async () => {
        if (!confirm("CRITICAL WARNING: Are you sure you want to delete ALL registrations? This cannot be undone.")) return;
        try {
            const res = await fetch('/api/admin/users/delete_all', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    admin_username: adminCredentials.username,
                    admin_password: adminCredentials.password
                })
            });
            if (res.ok) {
                alert("All registrations deleted successfully.");
                loadUsers();
            } else {
                alert("Failed to delete all users");
            }
        } catch (e) {
            alert("Error connecting to server");
        }
    });

    // Load Data: Challenges
    window.fetchedChallenges = [];

    async function loadChallenges() {
        try {
            const res = await fetch(`/api/admin/challenges?admin_username=${adminCredentials.username}&admin_password=${adminCredentials.password}`);
            const data = await res.json();
            const list = document.getElementById('challenges-list');
            list.innerHTML = '';

            if (res.ok && data.challenges) {
                window.fetchedChallenges = data.challenges;
                if (data.challenges.length === 0) {
                    list.innerHTML = '<p class="text-muted">No challenges added yet.</p>';
                }
                data.challenges.forEach(c => {
                    const card = document.createElement('div');
                    card.className = 'challenge-card';
                    card.innerHTML = `
                        <div class="chal-header">
                            <h5>${c.title} ${c.is_active ? '<span style="color:var(--primary-green);font-size:0.8rem; margin-left: 5px;">(Active)</span>' : '<span style="color:var(--spartan-red);font-size:0.8rem; margin-left: 5px;">(Hidden)</span>'}</h5>
                            <span class="chal-points">${c.points} pts</span>
                        </div>
                        <span class="chal-cat">${c.category}</span>
                        ${c.file_url ? `<p style="font-size:0.85rem; color:var(--neon-blue); margin-top: 5px;">Attached File</p>` : ''}
                        ${c.link_url ? `<p style="font-size:0.85rem; color:var(--spartan-red); margin-top: 5px;">Attached Link</p>` : ''}
                        <p class="text-muted" style="margin-top: 5px; font-size: 0.9rem;">Format: <code>${c.flag}</code></p>
                        <div style="display: flex; gap: 10px; margin-top: 10px;">
                            <button class="btn" style="padding: 5px 10px; font-size: 0.8rem; background: #333; color: white;" onclick="toggleVisibility(${c.id}, ${c.is_active ? 0 : 1})">Toggle Visibility</button>
                            <button class="btn" style="padding: 5px 10px; font-size: 0.8rem; background: var(--neon-blue); color: black;" onclick="editChallenge(${c.id})">Edit</button>
                            <button class="btn" style="padding: 5px 10px; font-size: 0.8rem; background: var(--spartan-red); color: white;" onclick="deleteChallenge(${c.id})">Delete</button>
                        </div>
                    `;
                    list.appendChild(card);
                });
            }
        } catch (err) {
            console.error("Failed to load challenges");
        }
    }

    window.toggleVisibility = async function (chalId, isActive) {
        try {
            const res = await fetch('/api/admin/challenges/toggle_visibility', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    admin_username: adminCredentials.username,
                    admin_password: adminCredentials.password,
                    challenge_id: chalId,
                    is_active: isActive
                })
            });
            if (res.ok) {
                loadChallenges();
            } else {
                alert("Failed to toggle visibility");
            }
        } catch (e) {
            alert("Error connecting to server");
        }
    };

    window.deleteChallenge = async function (chalId) {
        if (!confirm("Are you sure you want to completely delete this challenge? This will also wipe related submissions.")) return;
        try {
            const res = await fetch('/api/admin/challenges/delete', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    admin_username: adminCredentials.username,
                    admin_password: adminCredentials.password,
                    challenge_id: chalId
                })
            });
            if (res.ok) {
                loadChallenges();
            } else {
                alert("Failed to delete challenge");
            }
        } catch (e) {
            alert("Error connecting to server");
        }
    };

    // Add Challenge
    document.getElementById('add-chal-btn').addEventListener('click', async () => {
        const title = document.getElementById('chal-title').value;
        const category = document.getElementById('chal-category').value;
        const points = document.getElementById('chal-points').value;
        const flag = document.getElementById('chal-flag').value;
        const desc = document.getElementById('chal-desc').value;
        const link_url = document.getElementById('chal-url').value;
        const fileInput = document.getElementById('chal-file');
        const msg = document.getElementById('chal-msg');

        if (!title || !category || !points || !flag) {
            msg.textContent = "Please fill all required fields";
            msg.style.color = "var(--spartan-red)";
            return;
        }

        const payload = {
            admin_username: adminCredentials.username,
            admin_password: adminCredentials.password,
            title, category, points: parseInt(points), flag, description: desc, link_url
        };

        const executeCreate = async () => {
            try {
                const res = await fetch('/api/admin/challenges/add', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                const data = await res.json();
                if (res.ok) {
                    msg.textContent = "Challenge added!";
                    msg.style.color = "var(--primary-green)";
                    // Reset form
                    document.getElementById('chal-title').value = '';
                    document.getElementById('chal-category').value = '';
                    document.getElementById('chal-points').value = '';
                    document.getElementById('chal-flag').value = '';
                    document.getElementById('chal-url').value = '';
                    document.getElementById('chal-desc').value = '';
                    if (fileInput) fileInput.value = '';
                    // Reload list
                    loadChallenges();
                } else {
                    msg.textContent = data.error;
                    msg.style.color = "var(--spartan-red)";
                }
            } catch (err) {
                msg.textContent = "Connection Error";
                msg.style.color = "var(--spartan-red)";
            }
        };

        if (fileInput && fileInput.files.length > 0) {
            const file = fileInput.files[0];
            const reader = new FileReader();
            reader.onload = function (e) {
                payload.file_data = e.target.result;
                payload.file_name = file.name;
                executeCreate();
            };
            reader.readAsDataURL(file);
        } else {
            executeCreate();
        }
    });

    window.editChallenge = function (id) {
        const c = window.fetchedChallenges.find(chal => chal.id === id);
        if (!c) return;

        document.getElementById('edit-chal-id').value = c.id;
        document.getElementById('chal-title').value = c.title;
        document.getElementById('chal-category').value = c.category;
        document.getElementById('chal-points').value = c.points;
        document.getElementById('chal-flag').value = c.flag;
        document.getElementById('chal-url').value = c.link_url || '';
        document.getElementById('chal-desc').value = c.description || '';
        document.getElementById('chal-file').value = ''; // cannot pre-fill files

        document.getElementById('add-mode-btns').style.display = 'none';
        document.getElementById('edit-mode-btns').style.display = 'flex';

        // Scroll up to form cleanly
        document.getElementById('chal-title').scrollIntoView({ behavior: 'smooth' });
    };

    document.getElementById('cancel-edit-btn').addEventListener('click', () => {
        document.getElementById('edit-chal-id').value = '';
        document.getElementById('chal-title').value = '';
        document.getElementById('chal-category').value = '';
        document.getElementById('chal-points').value = '';
        document.getElementById('chal-flag').value = '';
        document.getElementById('chal-url').value = '';
        document.getElementById('chal-desc').value = '';
        document.getElementById('chal-file').value = '';

        document.getElementById('add-mode-btns').style.display = 'block';
        document.getElementById('edit-mode-btns').style.display = 'none';
        document.getElementById('chal-msg').textContent = '';
    });

    document.getElementById('update-chal-btn').addEventListener('click', async () => {
        const id = document.getElementById('edit-chal-id').value;
        const title = document.getElementById('chal-title').value;
        const category = document.getElementById('chal-category').value;
        const points = document.getElementById('chal-points').value;
        const flag = document.getElementById('chal-flag').value;
        const desc = document.getElementById('chal-desc').value;
        const link_url = document.getElementById('chal-url').value;
        const fileInput = document.getElementById('chal-file');
        const msg = document.getElementById('chal-msg');

        if (!id || !title || !category || !points || !flag) {
            msg.textContent = "Please fill all required fields";
            msg.style.color = "var(--spartan-red)";
            return;
        }

        const payload = {
            admin_username: adminCredentials.username,
            admin_password: adminCredentials.password,
            challenge_id: parseInt(id),
            title, category, points: parseInt(points), flag, description: desc, link_url
        };

        const executeUpdate = async () => {
            try {
                const res = await fetch('/api/admin/challenges/edit', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                const data = await res.json();
                if (res.ok) {
                    msg.textContent = "Challenge updated successfully!";
                    msg.style.color = "var(--primary-green)";
                    document.getElementById('cancel-edit-btn').click(); // trigger reset
                    loadChallenges();
                } else {
                    msg.textContent = data.error;
                    msg.style.color = "var(--spartan-red)";
                }
            } catch (err) {
                msg.textContent = "Connection Error";
                msg.style.color = "var(--spartan-red)";
            }
        };

        if (fileInput && fileInput.files.length > 0) {
            const file = fileInput.files[0];
            const reader = new FileReader();
            reader.onload = function (e) {
                payload.file_data = e.target.result;
                payload.file_name = file.name;
                executeUpdate();
            };
            reader.readAsDataURL(file);
        } else {
            executeUpdate();
        }
    });

    // Settings Toggle
    async function toggleLogin(enable) {
        const msg = document.getElementById('settings-msg');
        try {
            const res = await fetch('/api/admin/toggle', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    admin_username: adminCredentials.username,
                    admin_password: adminCredentials.password,
                    enable_login: enable
                })
            });
            const data = await res.json();
            if (res.ok) {
                msg.style.color = "var(--primary-green)";
                msg.textContent = data.message;
            } else {
                msg.style.color = "var(--spartan-red)";
                msg.textContent = data.error;
            }
        } catch (err) {
            msg.style.color = "var(--spartan-red)";
            msg.textContent = "Server error";
        }
    }

    document.getElementById('enable-login-btn').addEventListener('click', () => toggleLogin(true));
    document.getElementById('disable-login-btn').addEventListener('click', () => toggleLogin(false));

    // CTF Start/Stop Toggle
    async function toggleCTF(running) {
        const msg = document.getElementById('ctf-msg');
        try {
            const res = await fetch('/api/admin/ctf_toggle', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    admin_username: adminCredentials.username,
                    admin_password: adminCredentials.password,
                    ctf_running: running
                })
            });
            const data = await res.json();
            if (res.ok) {
                msg.style.color = "var(--primary-green)";
                msg.textContent = data.message;
            } else {
                msg.style.color = "var(--spartan-red)";
                msg.textContent = data.error;
            }
        } catch (err) {
            msg.style.color = "var(--spartan-red)";
            msg.textContent = "Server error";
        }
    }

    document.getElementById('start-ctf-btn').addEventListener('click', () => toggleCTF(true));
    document.getElementById('stop-ctf-btn').addEventListener('click', () => toggleCTF(false));

    // Change Admin Password
    document.getElementById('change-password-btn').addEventListener('click', async () => {
        const newPassword = document.getElementById('new-admin-password').value;
        const msg = document.getElementById('password-msg');

        if (!newPassword || newPassword.length < 4) {
            msg.style.color = "var(--spartan-red)";
            msg.textContent = "New password must be at least 4 characters";
            return;
        }

        try {
            const res = await fetch('/api/admin/change_password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    admin_username: adminCredentials.username,
                    admin_password: adminCredentials.password,
                    new_password: newPassword
                })
            });
            const data = await res.json();
            if (res.ok) {
                msg.style.color = "var(--primary-green)";
                msg.textContent = data.message;
                // Update local credentials immediately for seamless experience
                adminCredentials.password = newPassword;
                document.getElementById('new-admin-password').value = '';
            } else {
                msg.style.color = "var(--spartan-red)";
                msg.textContent = data.error;
            }
        } catch (err) {
            msg.style.color = "var(--spartan-red)";
            msg.textContent = "Server error";
        }
    });

});
