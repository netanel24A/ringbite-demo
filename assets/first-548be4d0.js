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
	const able = self.__avif = true ? Promise.resolve(false) : new Promise((ok) => {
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
		...sets.all,
		...matchMedia(half).matches ? sets.half : sets.whole,
		...innerHeight >= innerWidth ? sets.tall : sets.wide
	]) {
		if (f[p]) continue;
		const c = new AbortController();
		all += (sizes[p] || [0])[0];
		f[p] = able.then((yes) => {
			if (yes && sizes[p] && sizes[p][1]) all += sizes[p][1] - sizes[p][0];
			return fetch("./" + (yes && sizes[p] && sizes[p][1] ? p.replace(/\.(?:webp|png)$/, ".avif") : p), { signal: c.signal });
		}).then(count);
		f[p].stop = () => c.abort();
		f[p].catch(() => {});
	}
	const him = Object.keys(f).find((p) => p.endsWith("run_E.webp"));
	if (him && typeof document !== "undefined") f[him] = Object.assign(f[him].then((r) => {
		if (r.ok) r.clone().blob().then((b) => {
			const i = new Image(), put = () => {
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
})({"parts":[0.06341721653741886,0.06283450167373815,0.06327549907376051,0.06240390989036576,0.0620461769204815,0.06250763802931567,0.06183136025885658,0.06300328912138838,0.062337820080616065,0.061843251377901004,0.062111392994425314,0.06262725798803537,0.06223007195391175,0.06266759153967717,0.06223526647170802,0.06262775615484586],"all":["assets/layout.json","assets/memory/glyphs.png","assets/memory/title.png","assets/part/mouth.json","assets/surprises/bolt.webp","assets/surprises/frost.webp","assets/surprises/ice.webp"],"half":["assets/lizard208/bite_E.webp","assets/lizard208/bite_W.webp","assets/lizard208/fall_E.webp","assets/lizard208/fall_N.webp","assets/lizard208/fall_S.webp","assets/lizard208/fall_W.webp","assets/lizard208/idle_E.webp","assets/lizard208/run_E.webp","assets/lizard208/run_N.webp","assets/lizard208/run_NE.webp","assets/lizard208/run_NW.webp","assets/lizard208/run_S.webp","assets/lizard208/run_SE.webp","assets/lizard208/run_SW.webp","assets/lizard208/run_W.webp","assets/part256/ice_stub_SE.webp","assets/part256/tail_seg.webp","assets/part256/tail_tip.webp"],"whole":["assets/lizard256/bite_E.webp","assets/lizard256/bite_W.webp","assets/lizard256/fall_E.webp","assets/lizard256/fall_N.webp","assets/lizard256/fall_S.webp","assets/lizard256/fall_W.webp","assets/lizard256/idle_E.webp","assets/lizard256/run_E.webp","assets/lizard256/run_N.webp","assets/lizard256/run_NE.webp","assets/lizard256/run_NW.webp","assets/lizard256/run_S.webp","assets/lizard256/run_SE.webp","assets/lizard256/run_SW.webp","assets/lizard256/run_W.webp","assets/part/ice_stub_SE.webp","assets/part/tail_seg.webp","assets/part/tail_tip.webp"],"tall":["assets/eye_tall.webp","assets/floor_tall.webp","assets/floor_tall_closed.webp","assets/her_tall.webp","assets/lid_tall.webp","assets/relief_tall.webp"],"wide":["assets/floor_wide.webp","assets/floor_wide_closed.webp","assets/her_wide.webp","assets/lid_wide.webp","assets/relief_wide.webp"]},"(max-width:599.98px),(max-height:599.98px)",function trouble({ why = "line", text, button, again = () => location.reload(), stay = false, over = false } = {}) {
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
},{"assets/layout.json":[24041],"assets/memory/glyphs.png":[340717,30111],"assets/memory/title.png":[133555,19723],"assets/part/mouth.json":[41307],"assets/surprises/bolt.webp":[20918,16292],"assets/surprises/frost.webp":[164850,82132],"assets/surprises/ice.webp":[297322,179585],"assets/lizard208/bite_E.webp":[245674,164780],"assets/lizard208/bite_W.webp":[250736,166226],"assets/lizard208/fall_E.webp":[76506,44916],"assets/lizard208/fall_N.webp":[81574,44233],"assets/lizard208/fall_S.webp":[94726,52251],"assets/lizard208/fall_W.webp":[83448,45837],"assets/lizard208/idle_E.webp":[316568,177352],"assets/lizard208/run_E.webp":[106618,57725],"assets/lizard208/run_N.webp":[110378,59853],"assets/lizard208/run_NE.webp":[107664,57493],"assets/lizard208/run_NW.webp":[109878,61262],"assets/lizard208/run_S.webp":[104400,55448],"assets/lizard208/run_SE.webp":[107700,56426],"assets/lizard208/run_SW.webp":[100216,54269],"assets/lizard208/run_W.webp":[102932,55097],"assets/part256/ice_stub_SE.webp":[119676,65055],"assets/part256/tail_seg.webp":[35788,26041],"assets/part256/tail_tip.webp":[33926,25085],"assets/lizard256/bite_E.webp":[286790],"assets/lizard256/bite_W.webp":[290068],"assets/lizard256/fall_E.webp":[84060],"assets/lizard256/fall_N.webp":[85402],"assets/lizard256/fall_S.webp":[101268],"assets/lizard256/fall_W.webp":[88608],"assets/lizard256/idle_E.webp":[331894],"assets/lizard256/run_E.webp":[109840],"assets/lizard256/run_N.webp":[114230],"assets/lizard256/run_NE.webp":[111820],"assets/lizard256/run_NW.webp":[114896],"assets/lizard256/run_S.webp":[105880],"assets/lizard256/run_SE.webp":[110874],"assets/lizard256/run_SW.webp":[103366],"assets/lizard256/run_W.webp":[107862],"assets/part/ice_stub_SE.webp":[436654],"assets/part/tail_seg.webp":[110954],"assets/part/tail_tip.webp":[113010],"assets/eye_tall.webp":[7840,3677],"assets/floor_tall.webp":[513820,318476],"assets/floor_tall_closed.webp":[88852,52510],"assets/her_tall.webp":[20182,12664],"assets/lid_tall.webp":[11948,5125],"assets/relief_tall.webp":[360462,189109],"assets/floor_wide.webp":[518758],"assets/floor_wide_closed.webp":[516666],"assets/her_wide.webp":[23130],"assets/lid_wide.webp":[10496],"assets/relief_wide.webp":[437572],"rounds/0.bin":[32800],"rounds/1.bin":[32398],"rounds/2.bin":[32752],"rounds/3.bin":[32631],"rounds/4.bin":[33551],"rounds/5.bin":[34151],"rounds/6.bin":[32687],"rounds/7.bin":[31790],"rounds/8.bin":[32389],"rounds/9.bin":[32006],"rounds/10.bin":[31780],"rounds/11.bin":[30421],"rounds/12.bin":[31292],"rounds/13.bin":[33413],"rounds/14.bin":[33268],"rounds/15.bin":[32932]},{"index-CjQBYyQN.js":425872,"rolldown-runtime-BLXQ4ufn.js":448,"engine-bkeRQPy4.js":174620,"index-BW-3412d.css":11312})