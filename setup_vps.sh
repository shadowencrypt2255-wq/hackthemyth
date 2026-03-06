#!/bin/bash

# --- Hack the Myth CTF: One-Click VPS Installer ---

echo "--- Initializing System Update ---"
sudo apt update && sudo apt upgrade -y

echo "--- Installing Python and Dependencies ---"
sudo apt install -y python3 python3-pip git screen nginx

# Create project directory
mkdir -p ~/ctf_platform

# Note: You should upload your files or clone your Git here
# cd ~/ctf_platform && git clone https://github.com/your-username/repo.git .

echo "--- Setting up Python dependencies ---"
# If using server.py:
# No external dependencies needed for standard lib server.

# --- Setting up Nginx Reverse Proxy (Port 80 -> 8080) ---
echo "--- Configuring Nginx to make CTF public on Port 80 ---"
sudo tee /etc/nginx/sites-available/ctf <<EOF
server {
    listen 80;
    server_name _;

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
EOF

sudo ln -sf /etc/nginx/sites-available/ctf /etc/nginx/sites-enabled/ctf
sudo rm -f /etc/nginx/sites-enabled/default
sudo systemctl restart nginx

# --- Open Ubuntu Firewall ---
sudo ufw allow 80
sudo ufw allow 443
sudo ufw allow 8080
sudo ufw --force enable

echo "-------------------------------------------------------"
echo "✅ SUCCESS: Your VPS is now configured!"
echo "-------------------------------------------------------"
echo "Instructions to start your CTF for the whole month:"
echo "1. Upload your files to ~/ctf_platform/"
echo "2. Run: screen -S ctf"
echo "3. Run: cd ~/ctf_platform && python3 server.py"
echo "4. Press Ctrl+A then Ctrl+D to stop screen from closing."
echo "-------------------------------------------------------"
