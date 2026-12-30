(function early(sets, half, trouble, sizes = {}, code = {}) {
	let goal = 0, shown = 0, moving = false;
	const ring = self.__ring = {
		at: () => goal,
		to: (k) => {
			goal = Math.max(goal, Math.min(1, k));
			if (!moving) go();
		}
	}, go = () => {
		if (typeof document === "undefined") return;
		const load = document.querySelector("#load em") && document.querySelector("#load");
		if (!load) {
			moving = true;
			setTimeout(() => {
				moving = false;
				if (shown < 1) go();
			}, 60);
			return;
		}
		if (goal - shown < .004) {
			moving = false;
			return;
		}
		moving = true;
		const a = shown, b = goal, ms = b >= 1 ? 180 : Math.max(180, Math.min(620, (b - a) * 1700)), turn = (k) => ({ transform: `rotate(${(k * 360).toFixed(2)}deg)` }), way = a < .5 && b > .5 ? [
			a,
			.5,
			b
		] : [a, b];
		for (const [what, f] of [
			[".r i", (k) => Math.min(k, .5)],
			[".l i", (k) => Math.max(0, k - .5)],
			["em", (k) => k]
		]) {
			const e = load.querySelector(what);
			if (e && e.animate) e.animate(way.map((k) => ({
				...turn(f(k)),
				offset: (k - a) / (b - a)
			})), {
				duration: ms,
				fill: "forwards"
			});
		}
		shown = b;
		setTimeout(go, ms);
	};
	const able = self.__avif = typeof Image === "undefined" ? Promise.resolve(false) : new Promise((ok) => {
		const i = new Image();
		i.onload = () => ok(i.width > 0);
		i.onerror = () => ok(false);
		i.src = "data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAAGGbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAACxpbG9jAAAAAEQAAAIAAQAAAAEAAAHAAAAAKAACAAAAAQAAAa4AAAASAAAAQmlpbmYAAAAAAAIAAAAaaW5mZQIAAAAAAQAAYXYwMUNvbG9yAAAAABppbmZlAgAAAAACAABhdjAxQWxwaGEAAAAAGmlyZWYAAAAAAAAADmF1eGwAAgABAAEAAADDaXBycAAAAJ1pcGNvAAAAFGlzcGUAAAAAAAAAAQAAAAEAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAAA5waXhpAAAAAAEIAAAADGF2MUOBABwAAAAAOGF1eEMAAAAAdXJuOm1wZWc6bXBlZ0I6Y2ljcDpzeXN0ZW1zOmF1eGlsaWFyeTphbHBoYQAAAAAeaXBtYQAAAAAAAAACAAEEAQKDBAACBAEFhgcAAABCbWRhdBIACgQYAAYVMggYACihAAIcgBIACggYAAaICGg0IDIaGUeHhiGHnnnmgAAAkEDJHGCR1RRPL+is8+A=";
	});
	const some = [];
	if (sets.parts && sets.parts.length) {
		let u = Math.random() * sets.parts.reduce((a, w) => a + w, 0), n = 0;
		while (n < sets.parts.length - 1 && (u -= sets.parts[n]) > 0) n++;
		self.__part = n;
		some.push(`rounds/${n}.bin`);
	}
	let have = 0, all = 0;
	const count = (r) => {
		if (!r.ok || !r.body || typeof ReadableStream === "undefined") return r;
		const rd = r.body.getReader();
		return new Response(new ReadableStream({ async start(q) {
			try {
				for (;;) {
					const { done, value } = await rd.read();
					if (done) break;
					have += value.length;
					if (all && have >= all) self.__calm = true;
					if (self.__alive) self.__alive.at = performance.now();
					q.enqueue(value);
				}
				q.close();
			} catch (e) {
				q.error(e);
			}
		} }), {
			status: r.status,
			headers: r.headers
		});
	};
	const f = self.__first = {};
	for (const p of [
		...some,
		...(matchMedia(half).matches ? sets.half : sets.whole).filter((x) => x.endsWith("run_E.webp")),
		...(innerHeight >= innerWidth ? sets.tall : sets.wide).filter((x) => /her_\w+\.webp$/.test(x)),
		...sets.all,
		...matchMedia(half).matches ? sets.half : sets.whole,
		...innerHeight >= innerWidth ? sets.tall : sets.wide
	]) {
		if (f[p]) continue;
		const c = new AbortController();
		all += (sizes[p] || [0])[0];
		f[p] = able.then((yes) => {
			if (yes && sizes[p] && sizes[p][1]) all += sizes[p][1] - sizes[p][0];
			return fetch("./" + (yes && sizes[p] && sizes[p][1] ? p.replace(/\.(?:webp|png)$/, ".a.bin") : p), { signal: c.signal });
		}).then(count);
		f[p].stop = () => c.abort();
		f[p].catch(() => {});
	}
	const him = Object.keys(f).find((p) => p.endsWith("run_E.webp"));
	if (him && typeof document !== "undefined") f[him] = Object.assign(f[him].then((r) => {
		if (r.ok) r.clone().blob().then((x) => {
			const b = x.type.startsWith("image/") ? x : new Blob([x], { type: sizes[him] && sizes[him][1] && x.size === sizes[him][1] ? "image/avif" : "image/webp" }), i = new Image(), put = () => {
				const e = document.querySelector("#load .he");
				if (!e) {
					setTimeout(put, 40);
					return;
				}
				e.firstElementChild.style.backgroundImage = `url(${i.src})`;
				e.classList.add("on");
			};
			i.onload = put;
			i.src = URL.createObjectURL(b);
		}).catch(() => {});
		return r;
	}), { stop: f[him].stop });
	if (him) f[him].catch(() => {});
	const tail = Object.keys(f).find((p) => /her_(?:tall|wide)\.webp$/.test(p)), was = tail && f[tail];
	if (was && typeof document !== "undefined") {
		f[tail] = Object.assign(was.then((r) => {
			if (r.ok) r.clone().blob().then((x) => {
				let n = 0;
				const b = x.type.startsWith("image/") ? x : new Blob([x], { type: sizes[tail] && sizes[tail][1] && x.size === sizes[tail][1] ? "image/avif" : "image/webp" }), i = new Image(), put = () => {
					const e = document.querySelector("#load .tail");
					if (!e) {
						if (n++ < 100) setTimeout(put, 40);
						return;
					}
					e.style.backgroundImage = `url(${i.src})`;
					e.classList.add("on");
					if (tail.includes("wide")) e.classList.add("up");
				};
				i.onload = put;
				i.src = URL.createObjectURL(b);
			}).catch(() => {});
			return r;
		}), { stop: was.stop });
		f[tail].catch(() => {});
	}
	if (typeof document === "undefined") return;
	let off = null, beats = 0;
	const codes = Object.entries(code), sum = codes.reduce((a, x) => a + x[1], 0), tick = setInterval(() => {
		if (all && have >= all) clearInterval(tick);
		const here = performance.getEntriesByType("resource").map((e) => e.name), mine = codes.reduce((a, [n, b]) => a + (here.some((u) => u.endsWith(n)) ? b : 0), 0);
		if (all) ring.to(.7 * (have + mine) / (all + sum));
	}, 120);
	const at = self.__alive = {
		at: performance.now(),
		on: false,
		all: false,
		hurt: false,
		bad: 0
	};
	for (const p in f) f[p].then((r) => {
		at.at = performance.now();
		if (!r.ok) at.bad = r.status;
	}, () => {});
	const watch = setInterval(() => {
		const load = document.querySelector("#load");
		if (load && load.classList.contains("gone")) {
			clearInterval(watch);
			return;
		}
		beats++;
		const quiet = performance.now() - at.at;
		if (beats > (at.hurt ? 2 : 8) && quiet > (at.hurt ? 4e3 : at.all ? 4e4 : at.on ? 1e4 : 3e4)) off ??= trouble({ why: at.all || at.hurt ? "broken" : at.bad ? "server" : "line" });
		else if (off) {
			off();
			off = null;
		}
	}, 1e3);
	addEventListener("click", (e) => {
		const b = e.target && e.target.closest ? e.target.closest("#trouble button") : null;
		if (b && b.onclick) {
			e.stopImmediatePropagation();
			b.onclick(e);
		}
	}, true);
	addEventListener("error", (e) => {
		const t = e.target;
		if (t === self) {
			at.hurt = true;
			return;
		}
		if (!t || t.tagName !== "SCRIPT" || !t.src) return;
		const say = (why) => {
			const go = () => trouble({
				why,
				stay: true
			});
			if (document.querySelector("#load")) go();
			else addEventListener("DOMContentLoaded", go);
		};
		fetch(t.src, {
			method: "HEAD",
			cache: "no-store"
		}).then((r) => say(r.ok ? "line" : r.status < 500 ? "broken" : "server"), () => say("line"));
	}, true);
})({"parts":[0.06217721888420546,0.062711029466591,0.06291674279190178,0.06267258158184125,0.06281812143825055,0.06200296452720021,0.061868125853408305,0.06231028770108745,0.06223759169467555,0.06234802982586679,0.06290858678467752,0.06320398990503408,0.06310585348832891,0.0624073597015426,0.062129518609344306,0.06218199776223942],"all":["assets/layout.json","assets/memory/glyphs.png","assets/memory/title.png","assets/part/mouth.json","assets/surprises/bolt.webp","assets/surprises/frost.webp","assets/surprises/ice.webp"],"half":["assets/lizard208/bite_E.webp","assets/lizard208/bite_W.webp","assets/lizard208/fall_E.webp","assets/lizard208/fall_N.webp","assets/lizard208/fall_S.webp","assets/lizard208/fall_W.webp","assets/lizard208/idle_E.webp","assets/lizard208/run_E.webp","assets/lizard208/run_N.webp","assets/lizard208/run_NE.webp","assets/lizard208/run_NW.webp","assets/lizard208/run_S.webp","assets/lizard208/run_SE.webp","assets/lizard208/run_SW.webp","assets/lizard208/run_W.webp","assets/part256/ice_stub_SE.webp","assets/part256/tail_seg.webp","assets/part256/tail_tip.webp"],"whole":["assets/lizard256/bite_E.webp","assets/lizard256/bite_W.webp","assets/lizard256/fall_E.webp","assets/lizard256/fall_N.webp","assets/lizard256/fall_S.webp","assets/lizard256/fall_W.webp","assets/lizard256/idle_E.webp","assets/lizard256/run_E.webp","assets/lizard256/run_N.webp","assets/lizard256/run_NE.webp","assets/lizard256/run_NW.webp","assets/lizard256/run_S.webp","assets/lizard256/run_SE.webp","assets/lizard256/run_SW.webp","assets/lizard256/run_W.webp","assets/part/ice_stub_SE.webp","assets/part/tail_seg.webp","assets/part/tail_tip.webp"],"tall":["assets/eye_tall.webp","assets/floor_tall.webp","assets/floor_tall_closed.webp","assets/her_tall.webp","assets/lid_tall.webp","assets/relief_tall.webp"],"wide":["assets/floor_wide.webp","assets/floor_wide_closed.webp","assets/her_wide.webp","assets/relief_wide.webp"]},"(max-width:599.98px),(max-height:599.98px)",function trouble({ why = "line", text, button, again = () => location.reload(), stay = false, over = false } = {}) {
	const says = {
		line: ["Connection problem.\nPlease check your internet and try again.", "TRY AGAIN"],
		server: ["The game could not be loaded.\nPlease try again in a moment.", "TRY AGAIN"],
		session: ["This session has ended.\nPlease open the game again.", "RELOAD"],
		broken: ["Something went wrong.\nPlease reload the game.", "RELOAD"],
		blind: ["This browser cannot display the game.\nPlease turn on hardware acceleration or try another browser.", "RELOAD"],
		dark: ["The display was interrupted.\nPlease reload the game to continue.", "RELOAD"]
	}, [words, press] = says[why] ?? says.broken;
	const d = document, load = d.querySelector("#load"), had = d.querySelector("#trouble"), here = !!load && !load.classList.contains("gone");
	if (!here && !over) return () => {};
	const line = here ? load.querySelector(".line") : null;
	let keys = null, veil = null;
	const off = () => {
		const e = d.querySelector("#trouble");
		if (!e || e.dataset.stay) return;
		e.remove();
		veil?.remove();
		if (keys) removeEventListener("keydown", keys, true);
		if (line) line.style.display = "";
	};
	if (had) {
		if (had.dataset.stay || !stay) return off;
		had.remove();
	}
	const put = (tag, css, t) => {
		const e = d.createElement(tag);
		e.textContent = t;
		Object.assign(e.style, css);
		return e;
	}, side = "clamp(13px,4.2vmin,19px)", font = "RB,system-ui,-apple-system,sans-serif";
	const box = put("div", {
		display: "grid",
		justifyItems: "center",
		gap: "1.1em",
		width: "min(90vw,26em)",
		font: `500 ${side}/1.4 ${font}`,
		color: "#f6ece0",
		textAlign: "center",
		textWrap: "balance"
	}, ""), go = put("button", {
		all: "unset",
		boxSizing: "border-box",
		minHeight: "44px",
		padding: "0 1.7em",
		borderRadius: "999px",
		background: "#ff6a1f",
		color: "#1a0a02",
		font: `900 ${side}/1 ${font}`,
		letterSpacing: ".04em",
		cursor: "pointer",
		touchAction: "manipulation"
	}, button ?? press);
	box.id = "trouble";
	box.dataset.why = why;
	box.setAttribute("role", "alert");
	if (stay) box.dataset.stay = "1";
	go.type = "button";
	go.onclick = () => {
		go.style.opacity = ".5";
		again();
	};
	box.append(put("p", {
		margin: "0",
		whiteSpace: "pre-line"
	}, text ?? words), go);
	if (line) line.style.display = "none";
	if (here) load.append(box);
	else {
		veil = put("div", {
			position: "fixed",
			inset: "0",
			zIndex: "2147483000",
			display: "grid",
			placeContent: "center",
			background: "rgba(7,5,4,.9)",
			touchAction: "none"
		}, "");
		veil.append(box);
		d.body.append(veil);
		keys = (e) => {
			e.stopImmediatePropagation();
			if (e.target !== go && (e.code === "Space" || e.code === "Enter")) e.preventDefault();
		};
		addEventListener("keydown", keys, true);
		go.focus({ preventScroll: true });
	}
	if (why === "line" && typeof addEventListener === "function") addEventListener("online", () => {
		if (box.isConnected) again();
	}, { once: true });
	return off;
},{"assets/layout.json":[24041],"assets/memory/glyphs.png":[340717],"assets/memory/title.png":[133555],"assets/part/mouth.json":[41307],"assets/surprises/bolt.webp":[20918],"assets/surprises/frost.webp":[164850],"assets/surprises/ice.webp":[297322],"assets/lizard208/bite_E.webp":[245674],"assets/lizard208/bite_W.webp":[250736],"assets/lizard208/fall_E.webp":[76506],"assets/lizard208/fall_N.webp":[81574],"assets/lizard208/fall_S.webp":[94726],"assets/lizard208/fall_W.webp":[83448],"assets/lizard208/idle_E.webp":[316568],"assets/lizard208/run_E.webp":[106618],"assets/lizard208/run_N.webp":[110378],"assets/lizard208/run_NE.webp":[107664],"assets/lizard208/run_NW.webp":[109878],"assets/lizard208/run_S.webp":[104400],"assets/lizard208/run_SE.webp":[107700],"assets/lizard208/run_SW.webp":[100216],"assets/lizard208/run_W.webp":[102932],"assets/part256/ice_stub_SE.webp":[119676],"assets/part256/tail_seg.webp":[35788],"assets/part256/tail_tip.webp":[33926],"assets/lizard256/bite_E.webp":[286790],"assets/lizard256/bite_W.webp":[290068],"assets/lizard256/fall_E.webp":[84060],"assets/lizard256/fall_N.webp":[85402],"assets/lizard256/fall_S.webp":[101268],"assets/lizard256/fall_W.webp":[88608],"assets/lizard256/idle_E.webp":[331894],"assets/lizard256/run_E.webp":[109840],"assets/lizard256/run_N.webp":[114230],"assets/lizard256/run_NE.webp":[111820],"assets/lizard256/run_NW.webp":[114896],"assets/lizard256/run_S.webp":[105880],"assets/lizard256/run_SE.webp":[110874],"assets/lizard256/run_SW.webp":[103366],"assets/lizard256/run_W.webp":[107862],"assets/part/ice_stub_SE.webp":[436654],"assets/part/tail_seg.webp":[110954],"assets/part/tail_tip.webp":[113010],"assets/eye_tall.webp":[6178],"assets/floor_tall.webp":[576208],"assets/floor_tall_closed.webp":[89340],"assets/her_tall.webp":[24082],"assets/lid_tall.webp":[24910],"assets/relief_tall.webp":[298288],"assets/floor_wide.webp":[714922],"assets/floor_wide_closed.webp":[725252],"assets/her_wide.webp":[26402],"assets/relief_wide.webp":[343508],"rounds/0.bin":[30176],"rounds/1.bin":[29411],"rounds/2.bin":[28251],"rounds/3.bin":[28436],"rounds/4.bin":[28368],"rounds/5.bin":[29912],"rounds/6.bin":[30072],"rounds/7.bin":[31037],"rounds/8.bin":[30728],"rounds/9.bin":[31751],"rounds/10.bin":[31333],"rounds/11.bin":[30910],"rounds/12.bin":[28905],"rounds/13.bin":[28598],"rounds/14.bin":[29433],"rounds/15.bin":[28825]},{"index-BiBPE3o7.js":437384,"rolldown-runtime-BLXQ4ufn.js":448,"engine-bkeRQPy4.js":174620,"index-DB3fOKx4.css":11518})