# RoktoSetu Server

REST API for the RoktoSetu blood donation platform.

## Live URL
https://roktoshetu-server.onrender.com

## Client
- Live: https://roktoshetu-sigma.vercel.app
- Repository: https://github.com/adnanzeros/roktoshetu

## Purpose
To provide secure APIs for donors, donation requests, funding and the chatbot.

## Key features
- JWT verification and role based access
- Donation request CRUD, status updates and pagination
- Donor search and user management
- Stripe checkout for funding
- AI chatbot using Gemini
- Contact messages and rate limiting
- Modular folder structure

## npm packages
express, cors, dotenv, mongodb, jose, stripe

## Environment variables
MONGODB_URI, CLIENT_URL, STRIPE_SECRET_KEY, GEMINI_API_KEY, GEMINI_MODEL

## Run locally
npm install
npm run dev
