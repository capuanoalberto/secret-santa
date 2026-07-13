# 🎅 Secret Santa

Open source web app per organizzare il tuo Secret Santa — zero costi, zero account per i partecipanti.

![Status](https://img.shields.io/badge/status-MVP-green)
![License](https://img.shields.io/badge/license-MIT-blue)

## ✨ Funzionalità

- 🎄 **Crea un evento** in pochi secondi (nessun account richiesto)
- 🔗 **Condividi un link** con i partecipanti
- 🎁 **Wishlist** modificabile in qualsiasi momento, con temi e link prodotti
- 🎲 **Sorteggio casuale** (derangement garantito) o **manuale**
- 🔒 **Anonimato totale** — ogni partecipante vede solo a chi deve fare il regalo
- 💰 **Budget** opzionale con link di ricerca Amazon generati automaticamente
- ❄️ UI natalizia mobile-first

## 🏗️ Stack

| Layer | Tecnologia |
|---|---|
| Frontend | React 18 + Vite + TailwindCSS |
| Backend | Python 3.11 + FastAPI + SQLAlchemy |
| Database | SQLite (dev) → PostgreSQL (prod) |
| Hosting FE | Vercel / Cloudflare Pages (free) |
| Hosting BE | Render.com (free tier) |

## 🚀 Avvio rapido

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload
# API su http://localhost:8000
# Docs su http://localhost:8000/docs
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# App su http://localhost:5173
```

## 📁 Struttura

```
secret-santa/
├── backend/
│   ├── main.py                 # FastAPI entrypoint
│   ├── app/
│   │   ├── models.py           # ORM: Event, Participant, WishlistItem, Assignment
│   │   ├── schemas.py          # Pydantic request/response
│   │   ├── routers/            # events, host, participants, wishlist
│   │   └── services/           # assignment (derangement), link generator
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── pages/              # Home, Join, Me, Host
    │   ├── components/         # Snow, WishlistEditor
    │   └── api/client.ts       # Axios + TypeScript types
    └── package.json
```

## 🔐 Sicurezza

Nessun login tradizionale. L'identità è gestita da **UUID v4** (122 bit di entropia):
- `host_token` — accesso esclusivo alla dashboard organizzatore
- `join_token` — link pubblico per i partecipanti
- `participant_token` — accesso personale del singolo partecipante

## 📄 License

MIT
