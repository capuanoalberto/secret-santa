# 🎅 Secret Santa

App open-source per organizzare uno scambio di regali in modo semplice e privato.

![Status](https://img.shields.io/badge/status-MVP-green)
![License](https://img.shields.io/badge/license-MIT-blue)

## ✨ Panoramica

- Creazione rapida di eventi e condivisione via link
- Idee regalo con categorie e descrizione, per non far tirare a indovinare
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

## 👤 Accesso

L'**email è la chiave dell'account** e vale su tutti gli eventi. L'accesso avviene
in due passaggi:

1. si inserisce solo l'email;
2. se non è mai stata vista, si sceglie il nome da mostrare — **una volta sola**.

Chi torna con la stessa email rientra senza altri passaggi e **il nome resta quello
scelto**. In precedenza l'identità era la coppia *(evento, email)* e ogni join
riscriveva il nome con quello appena digitato, rinominando il profilo in silenzio.

Il `participant_token` resta in `localStorage` (`participant_token`,
`participant_email`, `participant_name`, `participant_event_join_token`) per
riprendere la sessione dallo stesso browser.

L'email non è verificata: il segreto vero è il link personale, non l'indirizzo.

## 🎁 Idee regalo

Un elemento della lista non è un titolo ma un'**idea**: delle categorie e il racconto
di cosa si vorrebbe.

| Campo | Regola |
|---|---|
| `categories` | almeno 1, massimo 5, fino a 30 caratteri l'una |
| `description` | almeno 50 caratteri, misurati dopo lo strip |

Il minimo di 50 caratteri esiste perché la lista serva davvero a chi compra: voci
come "libro" o "niente" non aiutano nessuno. L'interfaccia mostra un contatore e
tiene il pulsante disabilitato finché la soglia non è raggiunta, così il vincolo non
arriva a sorpresa dopo l'invio.

### Categorie

L'elenco è **aperto**: le 10 voci in `services/categories.py` sono suggerimenti, non
un vincolo. Chi vuole scrive la propria. Il server le normalizza, altrimenti "Libri",
"libri" e " Libri " diventerebbero tre etichette distinte:

- spazi compattati, confronto senza distinzione di maiuscole, duplicati eliminati;
- chi scrive "libri" ottiene la forma canonica "📚 Libri", emoji compresa;
- l'ordine di scelta viene conservato (colonna `position`).

`GET /api/me/{participant_token}/categories` restituisce le categorie già usate
nell'evento, dalla più frequente: mostrarle mentre si scrive fa convergere le persone
su etichette comuni invece di generare sinonimi.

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
    services/
      assignment.py     logica di sorteggio (derangement)
      categories.py     normalizzazione delle categorie
frontend/src/
  api/client.ts         client axios tipizzato
  pages/                Home, Join, Me, Host, NotFound
  components/
    Icon, Button, IconButton, Field, Card, Badge      mattoni dell'interfaccia
    ConfirmDialog, Toast, CopyField, EmptyState       schemi ricorrenti
    Page, PageHeader, SiteHeader, StatusScreen        impaginazione
    Backdrop, Snow                                    decorazioni
    WishlistEditor, WishlistItemCard, CategoryPicker  idee regalo
  hooks/                useAsyncData, useCopyToClipboard
  lib/                  storage (chiavi localStorage), errors, format, categories
dev.sh                  avvio locale di tutto lo stack
```

## 🗂️ Endpoints principali

- `POST /api/events` — crea evento
- `GET /api/events/{join_token}` — informazioni evento pubbliche
- `POST /api/me/join/{join_token}` — accesso: `{ email }` → `needs_name`, oppure `{ email, display_name }` → `participant_token`
- `GET /api/me/{participant_token}/categories` — categorie già usate nell'evento
- `GET /api/me/{participant_token}` — dati partecipante
- `GET /api/host/{host_token}` — dashboard organizzatore

## ⚙️ Note operative

- Se il frontend mostra "Dashboard non trovata", prova a riaprire la pagina dopo aver creato l'evento o verifica che il backend sia in esecuzione su `http://127.0.0.1:8000`.
- Lo schema nasce completo da `create_all`. Il meccanismo di migrazione leggera in `database.py` resta pronto per le colonne aggiunte a caldo, ma la sua lista è vuota.
- In produzione, con frontend e backend su host diversi, imposta `VITE_API_URL`
  (comprensivo di `/api`) al momento della build del frontend; in sviluppo basta
  il proxy di Vite. Il backend accetta più origini in `FRONTEND_URL` separate da virgola.

## 📄 License

MIT
