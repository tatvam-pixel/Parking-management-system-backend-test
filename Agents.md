# Parking Slot Management System (academic, beginner-readable code)

Monorepo: backend/ (Node + Express, ES Modules, Mongoose, MongoDB Atlas), frontend/ (React + Vite, Tailwind).
Windows PowerShell. Keep it simple. No auth, payments, TypeScript, or extra dependencies beyond: express, mongoose, cors, dotenv, nodemon (backend); react, vite, tailwindcss (frontend).

## Backend layout
backend/src/{config/db.js, models, controllers, routes, middleware, app.js, server.js}
- app.js builds the app (cors, json, routes, error handlers); server.js connects the DB then listens on process.env.PORT.
- Env: MONGODB_URI, PORT, CLIENT_URL (CORS origin; allow localhost:5173 too). Provide .env.example. Never commit .env.

## Models
ParkingSlot: slotNumber (String, unique, required), status (Available|Occupied, default Available), vehicleNumber, vehicleType (Car|Bike|Truck), timestamps.
ParkingRecord: vehicleNumber, vehicleType, slot (ref ParkingSlot), entryTime (default now), exitTime, status (Active|Completed).

## Endpoints (all JSON, prefix /api)
GET /health | GET,POST /slots | GET,PUT,DELETE /slots/:id | POST /parking/entry {slotId, vehicleNumber, vehicleType} | POST /parking/exit/:id (:id = slot id) | GET /parking/records | GET /stats (total, available, occupied)

## Rules
- Entry: slot must exist and be Available, else 409. Claim it atomically with findOneAndUpdate({_id, status:'Available'}), then create an Active record. If record creation fails, roll the slot back.
- Exit: slot must be Occupied. Set the active record's exitTime and status Completed, then set the slot Available and clear vehicle fields.
- Cannot delete an Occupied slot (409). Duplicate slotNumber -> 409. Missing fields/invalid enum -> 400. Invalid ObjectId -> 400 (middleware). Not found -> 404. Unexpected -> 500 via central error middleware.
- Normalize vehicleNumber to uppercase and trim.
- Response shape: { success: true, data } or { success: false, message }.

## Frontend
Single-page app in frontend/ with 5 tabs (top navigation, useState, no router):
1. Dashboard: stat cards from GET /api/stats
2. Slots: slot grid (green Available, red Occupied) from GET /api/slots; add (POST), edit (PUT), delete (DELETE) a slot
3. Vehicle Entry: form (dropdown of Available slots, vehicleNumber, vehicleType Car/Bike/Truck) -> POST /api/parking/entry
4. Vehicle Exit: list of Occupied slots with an Exit button -> POST /api/parking/exit/:slotId
5. History: table from GET /api/parking/records (vehicle, type, slot, entry, exit, status)
- Each tab shows a small badge naming the endpoint(s) it calls, e.g. "GET /api/stats".
- Header shows an API status badge from GET /api/health.
- White background, cobalt blue accents, responsive, clean SaaS style.
- API base from import.meta.env.VITE_API_URL (local: http://localhost:5001). No hardcoded or mocked data.
- Refetch the relevant data after every mutation. Show loading, empty and error states, plus success/error messages. Show API error messages from the backend's { success:false, message } responses.
- Beginner-readable code: one component per tab in src/components, a small src/api.js client.
- Only dependencies: react, react-dom, vite, tailwindcss. Don't modify backend/.

## Workflow
Do only the requested stage. After code changes, run the app or tests and report the results truthfully. Don't claim something works unless you ran it.