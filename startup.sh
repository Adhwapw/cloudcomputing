#!/bin/bash

# Update system
sudo apt-get update

# Install Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 globally
sudo npm install -g pm2

# Navigate to app directory
cd /home/jwt-app

# Install backend dependencies
cd "Back End"
npm install

# Build backend
npm run build 2>/dev/null || echo "No build script, skipping..."

# Start backend with PM2
pm2 start dist/src/index.js --name jwt-backend || pm2 start src/index.ts --name jwt-backend --interpreter ts-node

# Setup PM2 to start on boot
pm2 startup systemd -u $(whoami) --hp /home/$(whoami)
pm2 save

echo "Backend deployed successfully!"