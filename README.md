# Spotifly — strona

Publiczna, statyczna strona Spotifly (vanilla HTML/CSS/JS, bez frameworka i bez builda).
Deploy: GitHub Pages z gałęzi `main`, folder główny (`/`).

## Uruchomienie lokalnie

```powershell
cd C:\dev\SpotiflyDev.github.io
python -m http.server 8080
# http://localhost:8080
```

## Struktura

- `index.html` — strona główna (sloty do uzupełnienia, patrz niżej)
- `releases.html` — lista wydań pobierana z `GET https://spotifly-api.spotifly.workers.dev/api/app/releases`
- `assets/css/style.css` — ciemny motyw (tło `#0F1317`, akcent `#00D658`), brak przełącznika motywu
- `assets/js/app.js` — rok w stopce + renderowanie listy wydań (same `textContent`, bez `innerHTML` z API)
- `assets/img/logo.png` — logo, `assets/img/favicon.png` — favicon
- `assets/img/screens/` — miejsce na screeny

## Jak uzupełnić sekcję „about"

1. Otwórz `index.html`.
2. W `<head>` wpisz opis w `content=""` dla `<meta name="description">` i `<meta property="og:description">`
   (obie oznaczone komentarzem `TU WPISZE OPIS`).
3. W sekcji `<section id="about" data-owner="user">` wpisz treść zamiast akapitu
   `<p class="slot-note">TU WPISZE OPIS</p>` (akapit usuń).

## Jak dodać screeny

1. Wrzuć pliki (PNG lub WebP, najlepiej szerokość ≤ 1080 px) do `assets/img/screens/`.
2. W `index.html` znajdź `<div class="screens-grid" data-owner="user">` i usuń
   `<p class="slot-note">TU WPISZE SCREENY</p>`.
3. Skopiuj przykład z komentarza nad `.screens-grid` i wklej go do środka dla każdego screena:

```html
<figure>
	<img src="assets/img/screens/NAZWA.png" alt="Opis screena" loading="lazy" />
	<figcaption>Podpis</figcaption>
</figure>
```

## Releases — skąd biorą się dane

Strona czyta publiczny endpoint `GET /api/app/releases` (max 20 najnowszych wydań, każdy z wariantami
FOSS / GMS / IZZY). Dane dodaje się w panelu administratora API (zakładka **Wydania**), a pliki APK
preparuje skrypt `scripts/publish-apk.ps1` w repozytorium `spotifly-api` (kopiuje APK do `public/dl/`
i wypisuje JSON do wklejenia w panelu). Strona nie używa żadnych kluczy ani analytics.
