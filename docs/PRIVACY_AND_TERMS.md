# Privacy Policy & Terms of Use Template

> **Configuration Notice**: This document is a structured template for Kineta deployments. Replace `[OPERATOR_NAME]` and `[CONTACT_EMAIL]` and obtain legal review before launching a commercial service.

## 1. Data Handling & Ownership
- **Local-First Mode**: All workouts, activity logs, goals, nutrition notes, and profile preferences are stored exclusively in your browser's IndexedDB database (`kineta-fitness-db`). Kineta does not transmit local data to external analytics or third-party servers.
- **Data Export & Deletion**: Users can export all stored records in JSON format or clear all local data at any time from **Profile -> Data Ownership**.
- **Optional Cloud Sync**: When deployed with Supabase by `[OPERATOR_NAME]`, account credentials and fitness records are stored in PostgreSQL protected by Row Level Security.

## 2. Health & Fitness Disclaimer
- Kineta provides structured exercise demonstrations, workout timers, MET-based energy approximations, and nutrition logging tools for educational and personal organization purposes only.
- Nothing in Kineta constitutes medical advice, diagnosis, or medically prescribed rehabilitation. Consult a qualified healthcare professional before starting an intense training regimen.

## 3. Contact
For privacy or account deletion inquiries on hosted deployments, contact `[CONTACT_EMAIL]`.
