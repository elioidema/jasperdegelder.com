(function () {
    "use strict";

    var DATA_URL = "data/artworks.json";
    var grid = document.getElementById("gallery-grid");
    var optionset = document.getElementById("optionset");
    var gridBtn = optionset.querySelector(".grid_masonry_view");
    var listBtn = optionset.querySelector(".inline_view");

    var currentCategory = "*";
    var currentView = "grid";
    var items = [];
    var layoutQueued = false;

    function getCategoryFromUrl() {
        var params = new URLSearchParams(window.location.search);
        return params.get("category") || "*";
    }

    function updateUrlCategory(category) {
        var url = new URL(window.location.href);
        if (!category || category === "*") {
            url.searchParams.delete("category");
        } else {
            url.searchParams.set("category", category);
        }
        if (url.hash === "#filter") {
            url.hash = "";
        }
        window.history.replaceState(null, "", url.toString());
    }

    function getColumnCount() {
        var w = window.innerWidth;
        if (w <= 568) return 1;
        if (w <= 768) return 2;
        return 5;
    }

    function layoutMasonry() {
        layoutQueued = false;
        if (currentView !== "grid") {
            grid.classList.remove("masonry-ready");
            grid.style.height = "";
            items.forEach(function (el) {
                el.style.left = "";
                el.style.top = "";
            });
            return;
        }

        var cols = getColumnCount();
        var visible = items.filter(function (el) {
            return !el.hidden;
        });

        if (cols === 1) {
            grid.classList.remove("masonry-ready");
            grid.style.height = "";
            visible.forEach(function (el) {
                el.style.left = "";
                el.style.top = "";
            });
            return;
        }

        grid.classList.add("masonry-ready");
        var gridWidth = grid.clientWidth;
        if (!gridWidth) return;

        var colWidth = gridWidth / cols;
        var colHeights = new Array(cols).fill(0);

        visible.forEach(function (el) {
            var minCol = 0;
            for (var i = 1; i < cols; i++) {
                if (colHeights[i] < colHeights[minCol]) {
                    minCol = i;
                }
            }
            var marginBottom = parseFloat(window.getComputedStyle(el).marginBottom) || 0;
            el.style.left = (minCol * colWidth) + "px";
            el.style.top = colHeights[minCol] + "px";
            colHeights[minCol] += el.offsetHeight + marginBottom;
        });

        grid.style.height = Math.max.apply(null, colHeights.concat([0])) + "px";
    }

    function scheduleLayout() {
        if (!layoutQueued) {
            layoutQueued = true;
            window.requestAnimationFrame(layoutMasonry);
        }
    }

    function setActiveFilterTab(category) {
        var links = optionset.querySelectorAll("li a[data-category]");
        var matched = false;
        links.forEach(function (a) {
            var isMatch = a.getAttribute("data-category") === category;
            if (isMatch) matched = true;
            a.parentElement.classList.toggle("selected", isMatch);
        });
        if (!matched) {
            currentCategory = "*";
            var allLink = optionset.querySelector('li a[data-category="*"]');
            if (allLink) {
                allLink.parentElement.classList.add("selected");
            }
        }
    }

    function applyFilter(category, syncUrl) {
        currentCategory = category || "*";
        setActiveFilterTab(currentCategory);

        items.forEach(function (el) {
            var itemCat = el.getAttribute("data-category");
            el.hidden = currentCategory !== "*" && itemCat !== currentCategory;
        });

        if (syncUrl) {
            updateUrlCategory(currentCategory);
        }
        scheduleLayout();
    }

    function setView(view) {
        currentView = view;
        if (view === "inline") {
            gridBtn.classList.remove("active");
            listBtn.classList.add("active");
            grid.classList.remove("now_grid_masonry_view");
            grid.classList.add("now_inline_view");
        } else {
            listBtn.classList.remove("active");
            gridBtn.classList.add("active");
            grid.classList.remove("now_inline_view");
            grid.classList.add("now_grid_masonry_view");
        }
        scheduleLayout();
    }

    function buildFilterTabs(data) {
        var categories = Array.isArray(data.categories) ? data.categories.slice() : [];
        (data.artworks || []).forEach(function (art) {
            if (art.category && categories.indexOf(art.category) === -1) {
                categories.push(art.category);
            }
        });

        categories.forEach(function (cat) {
            var li = document.createElement("li");
            var a = document.createElement("a");
            a.href = "#filter";
            a.setAttribute("data-category", cat);
            a.textContent = cat;
            li.appendChild(a);
            optionset.appendChild(li);
        });

        optionset.addEventListener("click", function (e) {
            var link = e.target.closest("a[data-category]");
            if (!link) return;
            e.preventDefault();
            applyFilter(link.getAttribute("data-category"), true);
        });
    }

    function createArtworkCard(artwork) {
        var detailUrl = "artwork.html?id=" + encodeURIComponent(artwork.id);

        var item = document.createElement("div");
        item.className = "element portfolio_item item";
        item.setAttribute("data-category", artwork.category || "");

        var inner = document.createElement("div");
        inner.className = "innerpadding";

        var imgWrap = document.createElement("div");
        imgWrap.className = "portfolio_item_img featured_item_fadder";

        var imgLink = document.createElement("a");
        imgLink.href = detailUrl;

        var img = document.createElement("img");
        img.decoding = "async";
        img.loading = "lazy";
        img.src = artwork.image;
        img.alt = artwork.title || "";
        img.addEventListener("load", scheduleLayout);
        img.addEventListener("error", scheduleLayout);

        imgLink.appendChild(img);
        imgWrap.appendChild(imgLink);
        inner.appendChild(imgWrap);

        var titleLink = document.createElement("a");
        titleLink.className = "portfolio_item_title";
        titleLink.href = detailUrl;

        var h4 = document.createElement("h4");
        h4.textContent = artwork.title || "";
        titleLink.appendChild(h4);
        inner.appendChild(titleLink);

        if (artwork.category) {
            var catDiv = document.createElement("div");
            catDiv.className = "preview_categ";
            var catLink = document.createElement("a");
            catLink.href = "?category=" + encodeURIComponent(artwork.category);
            catLink.textContent = artwork.category;
            catLink.addEventListener("click", function (e) {
                e.preventDefault();
                applyFilter(artwork.category, true);
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
            catDiv.appendChild(catLink);
            inner.appendChild(catDiv);
        }

        item.appendChild(inner);
        return item;
    }

    function bindViewControls() {
        function bindToggle(el, mode) {
            el.addEventListener("click", function () {
                setView(mode);
            });
            el.addEventListener("keydown", function (e) {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setView(mode);
                }
            });
        }

        bindToggle(gridBtn, "grid");
        bindToggle(listBtn, "inline");

        window.addEventListener("resize", scheduleLayout);
        window.addEventListener("load", scheduleLayout);
    }

    function showError(message) {
        grid.innerHTML = "";
        var p = document.createElement("p");
        p.className = "status-message";
        p.textContent = message;
        grid.appendChild(p);
    }

    bindViewControls();

    fetch(DATA_URL)
        .then(function (resp) {
            if (!resp.ok) {
                throw new Error("Failed to load " + DATA_URL);
            }
            return resp.json();
        })
        .then(function (data) {
            buildFilterTabs(data);

            var frag = document.createDocumentFragment();
            (data.artworks || []).forEach(function (artwork) {
                var card = createArtworkCard(artwork);
                items.push(card);
                frag.appendChild(card);
            });

            var clearDiv = document.createElement("div");
            clearDiv.className = "clear";
            frag.appendChild(clearDiv);

            grid.appendChild(frag);
            applyFilter(getCategoryFromUrl(), false);
        })
        .catch(function () {
            showError("Unable to load artworks.");
        });
})();
