// Shared site runtime: theme persistence + iframe sync, copy-to-clipboard,
// Poké Ball hover cycling, and article scroll progress bar. Zero dependencies.
(function () {
    // --- Theme toggle ---
    var btn = document.getElementById("theme-toggle");
    var meta = document.querySelector('meta[name="theme-color"]');

    function cur() {
        return document.documentElement.getAttribute("data-theme") || "dark";
    }

    function syncIframe(t) {
        var frame = document.getElementById("reader-frame");
        if (!frame) return;
        try {
            if (frame.contentDocument && frame.contentDocument.documentElement) {
                frame.contentDocument.documentElement.setAttribute("data-theme", t);
            }
        } catch (e) {}
    }

    function apply(t, persist) {
        document.documentElement.setAttribute("data-theme", t);
        if (persist) {
            try { localStorage.setItem("site-theme", t); } catch (e) {}
        }
        var isLight = t === "light";
        if (meta) meta.setAttribute("content", isLight ? "#eae6dd" : "#0e0e10");
        if (btn) {
            btn.textContent = isLight ? "dark" : "light";
            btn.setAttribute("aria-pressed", String(isLight));
            btn.setAttribute("title", isLight ? "Switch to dark theme" : "Switch to light theme");
            btn.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
        }
        syncIframe(t);
    }

    apply(cur(), false);
    if (btn) {
        btn.addEventListener("click", function () {
            apply(cur() === "light" ? "dark" : "light", true);
        });
    }

    window.addEventListener("storage", function (e) {
        if (e.key === "site-theme" && e.newValue) apply(e.newValue, false);
    });

    // --- Click-to-copy ([data-copy]) ---
    document.querySelectorAll("[data-copy]").forEach(function (el) {
        el.addEventListener("click", function () {
            var val = el.getAttribute("data-copy");
            if (!val) return;
            var orig = el.textContent;
            function done() {
                el.classList.add("copied");
                el.textContent = "copied";
                clearTimeout(el._t);
                el._t = setTimeout(function () {
                    el.classList.remove("copied");
                    el.textContent = orig;
                }, 1400);
            }
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(val).then(done, function () {});
            } else {
                var ta = document.createElement("textarea");
                ta.value = val;
                ta.style.position = "fixed";
                ta.style.opacity = "0";
                document.body.appendChild(ta);
                ta.select();
                try { document.execCommand("copy"); done(); } catch (e) {}
                document.body.removeChild(ta);
            }
        });
    });

    // --- Poké Ball hover cycle ---
    var pkmn = document.querySelector(".pkmn-toggle");
    if (pkmn) {
        var balls = ["ball-poke", "ball-great", "ball-mega", "ball-ultra"];
        var idx = 0;
        pkmn.addEventListener("mouseenter", function () {
            pkmn.classList.remove(balls[idx]);
            idx = (idx + 1) % balls.length;
            pkmn.classList.add(balls[idx]);
        });
    }

    // --- Top hairline scroll progress bar on long articles ---
    var bar = document.getElementById("reading-progress-top");
    if (bar) {
        function tick() {
            var doc = document.documentElement;
            var max = doc.scrollHeight - doc.clientHeight;
            var pct = max > 0 ? Math.min(100, Math.max(0, ((window.scrollY || doc.scrollTop) / max) * 100)) : 0;
            bar.style.width = pct.toFixed(2) + "%";
        }
        window.addEventListener("scroll", tick, { passive: true });
        window.addEventListener("resize", tick, { passive: true });
        tick();
    }
})();
