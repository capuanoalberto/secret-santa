# 🎅 Secret Santa

App open-source per organizzare uno scambio di regali in modo semplice e privato.

![Status](https://img.shields.io/badge/status-MVP-green)
![License](https://img.shields.io/badge/license-MIT-blue)

## ✨ Panoramica

- Creazione rapida di eventi e condivisione via link
- Wishlist personale (titolo, descrizione e temi)
- Sorteggio casuale o manuale e rivelazione anonima delle assegnazioni
- Notifiche e autenticazione leggera via email (MVP)

## 🏗️ Stack

| Layer | Tecnologia |
|---|---|
| Frontend | React 18 + Vite + TailwindCSS |
| Backend | Python 3.12 + FastAPI + SQLAlchemy |
| Database | SQLite (dev) → PostgreSQL (prod) |

## 🚀 Avvio rapido

Un solo comando dalla root del progetto: crea il virtualenv, installa le dipendenze
Python e npm, genera `backend/.env` se manca e avvia backend e frontend insieme.

```bash
./dev.sh
```

- Interfaccia: `http://localhost:5173`
- API: `http://127.0.0.1:8000/api` · Docs: `http://127.0.0.1:8000/docs`
- `Ctrl+C` ferma entrambi i server.

Lo script è idempotente: reinstalla le dipendenze solo quando `requirements.txt`
o `package.json` cambiano.

### Altri comandi

```bash
./dev.sh setup      # installa/aggiorna solo le dipendenze
./dev.sh backend    # avvia solo il backend
./dev.sh frontend   # avvia solo il frontend
./dev.sh clean      # rimuove venv, node_modules, dist e il DB locale
./dev.sh --help     # riepilogo
```

Se le porte predefinite sono occupate:

```bash
BACKEND_PORT=8001 FRONTEND_PORT=5174 ./dev.sh
```

### Avvio manuale

<details>
<summary>Senza <code>dev.sh</code>, in due terminali</summary>

```bash
cd backend
python3 -m venv venv
./venv/bin/pip install -r requirements.txt
cp .env.example .env
./venv/bin/python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

```bash
cd frontend
npm install
npm run dev
```

Il frontend fa da proxy verso `http://localhost:8000` per le richieste a `/api`.

</details>

## 🔧 Novità implementate

- Login/registrazione partecipanti via **email**: al join si fornisce `name` + `email`. Se l'email è già presente per lo stesso evento viene riutilizzato il token.
- Persistenza sessione: il `participant_token` viene salvato in `localStorage` (chiavi: `participant_token`, `participant_email`, `participant_name`, `participant_event_join_token`). Questo permette il recupero della sessione dallo stesso browser.
- Wishlist: rimossi i link ai prodotti; ogni elemento ora contiene `title`, `description` ("Cosa ti piace?") e `theme` (tema del regalo).
- Data evento: ora si usa il datepicker nativo (`type="date"`) con `min` impostato a oggi per evitare date passate.
- Migrazione DB: una routine leggera aggiunge automaticamente la colonna `email` alla tabella `participants` sui DB SQLite esistenti all'avvio.

## 🎨 Design

- **Palette** verde bosco / crema / oro / rosso bacca, definita in `tailwind.config.ts`
  come scale semantiche (`pine`, `cream`, `gold`, `berry`, `ink`).
- **Tipografia**: `Fraunces` per i titoli, `Inter` per testo e moduli. Nessun font
  decorativo dentro campi e bottoni, dove la leggibilità conta di più.
- **Icone**: set SVG interno (`components/Icon.tsx`), tratto uniforme 24×24. Le emoji
  restano solo come decoro — nella rivelazione del destinatario e nei temi wishlist —
  perché come icone di interfaccia cambiano forma tra sistemi operativi.
- **Accessibilità**: anello di focus unico e visibile, errori dei moduli collegati ai
  campi con `aria-describedby`, dialoghi con `role="alertdialog"` e chiusura con `Esc`,
  animazioni disattivate con `prefers-reduced-motion`.

## 🗂️ Struttura

```
backend/
  main.py               app FastAPI, CORS, montaggio dei router
  app/
    database.py         engine, sessione e migrazione leggera dello schema
    models.py           modelli SQLAlchemy
    schemas.py          modelli Pydantic e conversioni ORM → risposta
    dependencies.py     risoluzione di evento/partecipante dai token
    routers/            events, host, participants, wishlist
    services/           logica di sorteggio (derangement)
frontend/src/
  api/client.ts         client axios tipizzato
  pages/                Home, Join, Me, Host, NotFound
  components/
    Icon, Button, IconButton, Field, Card, Badge      mattoni dell'interfaccia
    ConfirmDialog, Toast, CopyField, EmptyState       schemi ricorrenti
    Page, PageHeader, SiteHeader, StatusScreen        impaginazione
    Backdrop, Snow                                    decorazioni
    WishlistEditor, WishlistItemCard                  wishlist
  hooks/                useAsyncData, useCopyToClipboard
  lib/                  storage (chiavi localStorage), errors, format
dev.sh                  avvio locale di tutto lo stack
```

## 🗂️ Endpoints principali

- `POST /api/events` — crea evento
- `GET /api/events/{join_token}` — informazioni evento pubbliche
- `POST /api/me/join/{join_token}` — join: `{ name, email }` → ritorna `participant_token`
- `GET /api/me/{participant_token}` — dati partecipante
- `GET /api/host/{host_token}` — dashboard organizzatore

## ⚙️ Note operative

- Se il frontend mostra "Dashboard non trovata", prova a riaprire la pagina dopo aver creato l'evento o verifica che il backend sia in esecuzione su `http://127.0.0.1:8000`.
- Se usi un database esistente in `secret_santa.db`, al primo avvio del backend verrà applicata la migrazione leggera per aggiungere `participants.email`.
- In produzione, con frontend e backend su host diversi, imposta `VITE_API_URL`
  (comprensivo di `/api`) al momento della build del frontend; in sviluppo basta
  il proxy di Vite. Il backend accetta più origini in `FRONTEND_URL` separate da virgola.

## 📄 License

MIT
