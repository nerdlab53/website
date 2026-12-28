// Blogs index: quiet topic filter tabs + optional quick-read modal overlay.
(function () {
    var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-blog-filter]"));
    var items = Array.prototype.slice.call(document.querySelectorAll("[data-topic]"));

    tabs.forEach(function (tab) {
        tab.addEventListener("click", function () {
            var topic = tab.getAttribute("data-blog-filter");
            tabs.forEach(function (t) {
                var active = t === tab;
                t.classList.toggle("active", active);
                t.setAttribute("aria-pressed", String(active));
            });
            items.forEach(function (el) {
                var match = topic === "all" || el.getAttribute("data-topic") === topic;
                el.classList.toggle("is-hidden", !match);
            });
        });
    });

    // Quick-read modal
    var reader = document.getElementById("reader");
    if (!reader) return;
    var frame = document.getElementById("reader-frame");
    var titleEl = document.getElementById("reader-title");
    var openLink = document.getElementById("reader-open");
    var closeBtn = document.getElementById("reader-close");
    var lastTrigger = null;

    var triggers = Array.prototype.slice.call(document.querySelectorAll("[data-post]"));
    var bySlug = {};
    triggers.forEach(function (el) {
        var slug = el.getAttribute("data-slug");
        if (slug) bySlug[slug] = el;
    });

    function syncThemeToFrame() {
        try {
            var t = document.documentElement.getAttribute("data-theme") || "dark";
            if (frame.contentDocument && frame.contentDocument.documentElement) {
                frame.contentDocument.documentElement.setAttribute("data-theme", t);
            }
        } catch (e) {}
    }

    frame.addEventListener("load", function () {
        reader.classList.remove("loading");
        syncThemeToFrame();
    });

    function open(url, title, slug, pushHash) {
        reader.classList.add("open", "loading");
        titleEl.textContent = title || "";
        if (openLink) openLink.setAttribute("href", url);
        frame.src = url;
        document.body.style.overflow = "hidden";
        if (pushHash && slug) {
            var h = "#" + slug;
            if (location.hash !== h) history.pushState({ reader: slug }, "", h);
        }
        if (closeBtn) closeBtn.focus();
    }

    function close(fromPop) {
        if (!reader.classList.contains("open")) return;
        reader.classList.remove("open", "loading");
        frame.src = "about:blank";
        document.body.style.overflow = "";
        if (!fromPop && location.hash) {
            history.pushState({}, "", location.pathname + location.search);
        }
        if (lastTrigger && typeof lastTrigger.focus === "function") {
            lastTrigger.focus();
            lastTrigger = null;
        }
    }

    triggers.forEach(function (el) {
        el.addEventListener("click", function (e) {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            lastTrigger = el;
            open(el.getAttribute("data-post"), el.getAttribute("data-title"), el.getAttribute("data-slug"), true);
        });
    });

    closeBtn.addEventListener("click", function () { close(false); });
    reader.querySelector(".reader-backdrop").addEventListener("click", function () { close(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(false); });

    function handleHash() {
        var slug = (location.hash || "").replace(/^#/, "");
        if (slug && bySlug[slug]) {
            var el = bySlug[slug];
            open(el.getAttribute("data-post"), el.getAttribute("data-title"), slug, false);
        } else {
            close(true);
        }
    }

    window.addEventListener("popstate", handleHash);
    if (location.hash) handleHash();
})();
