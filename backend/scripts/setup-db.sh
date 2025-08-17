#!/bin/bash

echo ""
echo "========================================"
echo "    Book Store Database Setup"
echo "========================================"
echo ""
echo "This script will set up your database with all required fields."
echo ""
read -p "Press Enter to continue..."

echo ""
echo "🚀 Starting database setup..."
echo ""

npm run db:setup

echo ""
echo "========================================"
echo "    Setup Complete!"
echo "========================================"
echo ""
echo "If successful, you can now:"
echo "- Start your backend: npm run dev"
echo "- Start your frontend: cd ../frontend && npm run dev"
echo ""
echo "Default admin account:"
echo "- Username: admin"
echo "- Password: admin123"
echo ""
read -p "Press Enter to exit..."
