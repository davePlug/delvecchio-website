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

## I post di Instagram

Nella home page, subito dopo l'auto più recente (che sta da sola in cima) e prima dell'elenco completo delle auto (dove quell'auto compare di nuovo), ci sono gli **ultimi tre post** del profilo Instagram. Nemmeno questi si modificano qui: si pubblicano su Instagram, come sempre.

Instagram non offre un elenco pubblico dei post. Per questo li legge un assistente (Claude) una volta al giorno, aprendo il profilo in un normale browser, senza accedere: copia data, testo e foto dei post più recenti, e uno script del sito controlla tutto prima di salvarlo. Le foto vengono copiate nel sito: chi visita il sito non viene mai collegato a Instagram.

Cose da sapere:

- La lettura parte dal computer dove è aperta l'app Claude, non da GitHub. Se il computer è spento, parte alla prossima apertura.
- Se Instagram chiede di accedere o blocca la lettura, l'assistente si ferma e avvisa: il sito continua a mostrare gli ultimi post validi. Non è un servizio ufficiale di Instagram e può smettere di funzionare.
- Per aggiornarli subito chiedi a Claude: *"aggiorna i post di Instagram adesso"*.
- I post mostrano clienti, con nome e foto: serve il vostro consenso a ripeterli sul sito (è nell'elenco qui sotto).
- Il titolo e la frase sopra i post stanno in `content/site.json` (`texts.instagramTitle`, `texts.instagramIntro`).

## Prima di pubblicare: cose che mancano

Il comando di controllo le elenca ogni volta come "attenzione". Oggi sono:

- **Partita IVA** e sede legale (per legge la P.IVA deve stare nella home page).
- Orario di apertura del mattino: AutoScout24 dice 9:00, Subito dice 8:30.
- Indirizzo esatto del profilo Instagram e della pagina Facebook.
- Consenso a mostrare sul sito i post di Instagram, anche quelli in cui compaiono clienti; titolo e frase di quella sezione.
- Consenso a mostrare i nomi delle persone e a ripubblicare dati e foto delle auto.
- Il logo è stato ridisegnato dall'immagine ricevuta: va confermato, oppure sostituito con il file originale del grafico.
- La frase che apre l'elenco delle auto (oggi "Le auto della famiglia Del Vecchio: falle vedere al tuo meccanico.", in `texts.lotTitle`) l'abbiamo scritta noi, a partire dalla vostra promessa del controllo dal meccanico: va confermata, cambiata o tolta.
- Foto vere della sede e delle persone, qualche riga sulla vostra storia.
- Il testo della pagina Privacy va fatto verificare.

## Foto

Metti le foto nella cartella `content/images/`, con nomi semplici e minuscoli (`sede-esterno.jpg`). Le foto dell'iPhone in formato HEIC vanno prima convertite in JPG. Poi chiedi a Claude o ChatGPT di usarle.

Anche il **logo** sta in quella cartella (`logo.svg`): per cambiarlo basta sostituire il file con quello nuovo, tenendo lo stesso nome, oppure chiederlo a Claude o ChatGPT.

## Se GitHub mette in pausa gli aggiornamenti

GitHub sospende gli aggiornamenti programmati dopo 60 giorni senza attività. Se succede: **Actions → Sito → Enable workflow**.

## Per chi lavora sul codice

```bash
npm run verify   # controlli: va eseguito dopo ogni modifica
npm run dev      # anteprima su http://localhost:4321
npm run sync     # aggiorna subito le auto da AutoScout24
npm run sync:instagram   # controlla e salva una nuova lettura del profilo Instagram (vedi AGENTS.md)
```

Serve Node 20 o più recente. Non c'è niente da installare. Le regole per gli assistenti AI sono in [`AGENTS.md`](AGENTS.md); l'aspetto del sito è descritto in `DESIGN.md`.

Una volta sola, su github.com: **Settings → Pages → Source: GitHub Actions**.
