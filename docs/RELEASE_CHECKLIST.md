# VeloRide Release Checklist

- [x] Favicon added (`frontend/public/favicon.svg`)
- [x] No third-party or AI branding in application-controlled UI
- [x] Privacy Policy published (`/privacy`)
- [x] Terms and Conditions published (`/terms`)
- [x] Environment variables template provided (`.env.example`) and `.env` gitignored
- [x] Database schema & Flyway migrations verified (`V1__init_schema.sql`, `V2__seed_defaults.sql`)
- [x] Authentication, RBAC, booking lifecycle, PIN verification, and fare calculation tested
- [x] Map integration verified with Satellite/Road toggle and Geolocation error states
- [x] Responsive design verified across desktop and mobile layouts
- [ ] Custom domain connected (requires production DNS/hosting setup)
- [ ] HTTPS verified (requires production TLS termination)
- [ ] Live Razorpay credentials configured (currently runs in explicitly labelled simulation mode)
- [ ] Local MySQL `DB_PASSWORD` configured in `.env` for non-test runtime
