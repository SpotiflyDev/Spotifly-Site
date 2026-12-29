/* Spotifly site: rok w stopce + strona Releases. Vanilla JS, bez builda, bez zaleznosci. */
"use strict";

const RELEASES_API = "https://spotifly-api.spotifly.workers.dev/api/app/releases";
const VISIBLE_RELEASES = 3;
const FLAVORS = [
	{ id: "foss", label: "FOSS" },
	{ id: "gms", label: "GMS" },
	{ id: "izzy", label: "IZZY" },
];

const dateFormatter = new Intl.DateTimeFormat("pl-PL", {
	day: "2-digit",
	month: "2-digit",
	year: "numeric",
});

function el(tag, className, text) {
	const node = document.createElement(tag);
	if (className) {
		node.className = className;
	}
	if (text !== undefined) {
		node.textContent = text;
	}
	return node;
}

/** dd.mm.yyyy w lokalnej strefie; "—" dla braku lub blednej wartosci. */
function formatDate(timestamp) {
	if (typeof timestamp !== "number" || !Number.isFinite(timestamp) || timestamp <= 0) {
		return "—";
	}
	const date = new Date(timestamp);
	return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
}

function formatSize(bytes) {
	if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes <= 0) {
		return "—";
	}
	if (bytes < 1024 * 1024) {
		return `${Math.round(bytes / 1024)} KB`;
	}
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function plural(count, one, few, many) {
	const abs = Math.abs(count);
	if (abs === 1) {
		return one;
	}
	const lastTwo = abs % 100;
	if (lastTwo >= 12 && lastTwo <= 14) {
		return many;
	}
	const last = abs % 10;
	return last >= 2 && last <= 4 ? few : many;
}

function setYear() {
	for (const node of document.querySelectorAll("[data-year]")) {
		node.textContent = String(new Date().getFullYear());
	}
}

/* --- Releases --------------------------------------------------------------------------- */

function isAsset(value) {
	return (
		value !== null &&
		typeof value === "object" &&
		typeof value.flavor === "string" &&
		typeof value.url === "string" &&
		value.url !== ""
	);
}

/** Przycisk pobierania dla jednego flavora; brak builda -> wyszarzony przycisk z tooltipem. */
function renderDownload(asset, flavor) {
	const item = el("li", asset ? "download" : "download download-missing");
	if (!asset) {
		const missing = el("span", "btn btn-disabled", flavor.label);
		missing.title = "brak builda";
		missing.setAttribute("aria-disabled", "true");
		item.append(missing);
		return item;
	}

	const link = el("a", "btn", `${flavor.label} · ${formatSize(asset.size_bytes)}`);
	link.href = asset.url;
	link.setAttribute("download", "");
	link.rel = "noopener noreferrer";
	link.referrerPolicy = "no-referrer";
	if (typeof asset.sha256 === "string" && asset.sha256 !== "") {
		link.title = `SHA-256: ${asset.sha256}`;
	}
	item.append(link);

	if (typeof asset.sha256 === "string" && asset.sha256 !== "") {
		const details = document.createElement("details");
		details.className = "sha";
		const summary = document.createElement("summary");
		summary.textContent = "sha256";
		const code = el("code", undefined, asset.sha256);
		details.append(summary, code);
		item.append(details);
	}
	return item;
}

/** Karta jednego wydania. Dane z API trafiaja wylacznie przez textContent (bez innerHTML). */
function renderRelease(release, index) {
	const item = el("li", "release");
	item.dataset.versionCode = String(release.version_code);
	const card = el("article", "release-card");

	const head = el("header", "release-head");
	const name = typeof release.version_name === "string" && release.version_name !== ""
		? release.version_name
		: `versionCode ${release.version_code}`;
	const title = el("h2", "release-name", name);
	if (index === 0) {
		title.append(el("span", "badge", "Najnowsza"));
	}
	const meta = el("p", "release-meta", `Wydano ${formatDate(release.published_at)} · versionCode ${release.version_code}`);
	head.append(title, meta);
	card.append(head);

	if (typeof release.notes === "string" && release.notes.trim() !== "") {
		card.append(el("div", "release-notes", release.notes));
	}

	const downloads = el("ul", "downloads");
	const assets = Array.isArray(release.assets) ? release.assets.filter(isAsset) : [];
	for (const flavor of FLAVORS) {
		downloads.append(
			renderDownload(assets.find((asset) => asset.flavor === flavor.id), flavor),
		);
	}
	card.append(downloads);
	item.append(card);
	return item;
}

async function loadReleases() {
	const list = document.getElementById("releases-list");
	if (!list) {
		return;
	}
	const status = document.getElementById("releases-status");
	const errorBox = document.getElementById("releases-error");
	const errorMessage = document.getElementById("releases-error-message");
	const count = document.getElementById("release-count");
	const toggle = document.getElementById("releases-toggle");
	const empty = document.getElementById("releases-empty");

	list.replaceChildren();
	status.hidden = false;
	errorBox.hidden = true;
	empty.hidden = true;
	toggle.hidden = true;

	try {
		const response = await fetch(RELEASES_API, {
			headers: { accept: "application/json" },
		});
		if (!response.ok) {
			throw new Error(`API odpowiada kodem HTTP ${response.status}.`);
		}
		const data = await response.json();
		if (!data || !Array.isArray(data.releases)) {
			throw new Error("API zwróciło odpowiedź w nieoczekiwanym formacie.");
		}

		status.hidden = true;
		count.textContent = `${data.releases.length} ${plural(data.releases.length, "wydanie", "wydania", "wydań")}`;
		empty.hidden = data.releases.length > 0;

		const older = [];
		data.releases.forEach((release, index) => {
			if (release === null || typeof release !== "object") {
				return;
			}
			const item = renderRelease(release, index);
			if (index >= VISIBLE_RELEASES) {
				item.hidden = true;
				older.push(item);
			}
			list.append(item);
		});

		if (older.length > 0) {
			let expanded = false;
			const label = () => (expanded ? "Ukryj starsze wersje" : `Pokaż starsze wersje (${older.length})`);
			toggle.textContent = label();
			toggle.hidden = false;
			toggle.onclick = () => {
				expanded = !expanded;
				for (const item of older) {
					item.hidden = !expanded;
				}
				toggle.textContent = label();
			};
		}
	} catch (error) {
		status.hidden = true;
		const reason = error instanceof Error ? error.message : String(error);
		errorMessage.textContent = `Szczegóły: ${reason}`;
		errorBox.hidden = false;
	}
}

document.addEventListener("DOMContentLoaded", () => {
	setYear();
	const retry = document.getElementById("releases-retry");
	if (retry) {
		retry.addEventListener("click", () => {
			void loadReleases();
		});
	}
	void loadReleases();
});
