# Sito di Scuderia Del Vecchio

Il sito mostra l'attività (chi siamo, servizi, orari, contatti) e l'elenco delle auto in vendita, che si aggiorna da solo leggendo la pagina del concessionario su AutoScout24.

Non serve saper programmare: per cambiare qualcosa basta chiederlo a Claude o a ChatGPT.

## Come aggiornare il sito

Quasi tutto quello che si legge sul sito sta in **un solo file**: [`content/site.json`](content/site.json). Orari, servizi, telefono, testi, dati legali.

### 1. Con Claude (Claude Code)

Apri questa cartella in Claude Code e scrivi cosa vuoi, per esempio:

> Il sabato adesso siamo aperti dalle 9 alle 13. Aggiorna il sito e pubblicalo.

Claude modifica il file, controlla che sia tutto a posto e pubblica.

### 2. Con ChatGPT collegato a GitHub (Codex)

Collega ChatGPT a questo repository e chiedi la stessa cosa. ChatGPT propone la modifica: quando la approvi, il sito si aggiorna.

### 3. Con qualunque chatbot, a mano

1. Su github.com apri `content/site.json` e copia tutto il contenuto.
2. Incollalo nel chatbot con la richiesta: *"Questo è il file dei contenuti del mio sito. Cambia l'orario del sabato in 9:00-13:00 e ridammi il file completo."*
3. Su github.com premi la matita (Modifica), sostituisci tutto con il file che ti ha dato il chatbot e premi **Commit changes**.

Dopo un paio di minuti il sito è aggiornato. Se il file ha un errore **il sito online non cambia**: GitHub ti manda un'email e nella pagina **Actions** trovi scritto, in italiano, cosa correggere.

## Le auto

Le auto **non si modificano qui**. Si pubblicano e si tolgono su AutoScout24, come sempre: il sito le copia da solo più volte al giorno (alle 6:17, 10:17, 14:17 e 18:17 circa, un'ora dopo con l'ora legale).

Ogni auto ha un **numero** che resta suo finché è in vendita: i clienti possono dirvelo al telefono ("chiamo per la numero 12").

Per aggiornarle subito: su github.com vai su **Actions → Sito → Run workflow**. Oppure chiedi a Claude: *"aggiorna le auto adesso"*.

Se AutoScout24 non risponde, il sito continua a mostrare l'ultimo elenco valido e GitHub manda un'email di avviso.

## Prima di pubblicare: cose che mancano

Il comando di controllo le elenca ogni volta come "attenzione". Oggi sono:

- **Partita IVA** e sede legale (per legge la P.IVA deve stare nella home page).
- Orario di apertura del mattino: AutoScout24 dice 9:00, Subito dice 8:30.
- Indirizzo esatto del profilo Instagram e della pagina Facebook.
- Consenso a mostrare i nomi delle persone e a ripubblicare dati e foto delle auto.
- Logo, foto vere della sede e delle persone, qualche riga sulla vostra storia.
- Il testo della pagina Privacy va fatto verificare.

## Foto

Metti le foto nella cartella `content/images/`, con nomi semplici e minuscoli (`sede-esterno.jpg`). Le foto dell'iPhone in formato HEIC vanno prima convertite in JPG. Poi chiedi a Claude o ChatGPT di usarle.

## Se GitHub mette in pausa gli aggiornamenti

GitHub sospende gli aggiornamenti programmati dopo 60 giorni senza attività. Se succede: **Actions → Sito → Enable workflow**.

## Per chi lavora sul codice

```bash
npm run verify   # controlli: va eseguito dopo ogni modifica
npm run dev      # anteprima su http://localhost:4321
npm run sync     # aggiorna subito le auto da AutoScout24
```

Serve Node 20 o più recente. Non c'è niente da installare. Le regole per gli assistenti AI sono in [`AGENTS.md`](AGENTS.md); l'aspetto del sito è descritto in `DESIGN.md`.

Una volta sola, su github.com: **Settings → Pages → Source: GitHub Actions**.
