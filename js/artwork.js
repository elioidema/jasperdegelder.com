(function () {
    "use strict";

    var DATA_URL = "data/artworks.json";
    var container = document.getElementById("artwork-detail");

    function getArtworkId() {
        var params = new URLSearchParams(window.location.search);
        return params.get("id") || "";
    }

    function showNotFound(message) {
        container.innerHTML = "";
        var col = document.createElement("div");
        col.className = "span12";
        var p = document.createElement("p");
        p.className = "status-message";
        p.textContent = message + " ";
        var back = document.createElement("a");
        back.href = "index.html";
        back.textContent = "Return to gallery";
        p.appendChild(back);
        col.appendChild(p);
        container.appendChild(col);
    }

    function renderArtwork(artwork) {
        document.title = "Jasper de Gelder \u00bb " + (artwork.title || "");
        container.innerHTML = "";

        var left = document.createElement("div");
        left.className = "span8";
        var img = document.createElement("img");
        img.src = artwork.image;
        img.alt = artwork.title || "";
        left.appendChild(img);

        var right = document.createElement("div");
        right.className = "span4";

        var h1 = document.createElement("h1");
        h1.className = "entry-title blogpost_title";
        h1.textContent = artwork.title || "";
        right.appendChild(h1);

        var article = document.createElement("article");
        if (artwork.medium) {
            var pMedium = document.createElement("p");
            pMedium.textContent = artwork.medium;
            article.appendChild(pMedium);
        }
        if (artwork.dimensions) {
            var pDim = document.createElement("p");
            pDim.textContent = artwork.dimensions;
            article.appendChild(pDim);
        }
        right.appendChild(article);

        container.appendChild(left);
        container.appendChild(right);
    }

    var id = getArtworkId();
    if (!id) {
        showNotFound("Artwork not specified.");
        return;
    }

    fetch(DATA_URL)
        .then(function (resp) {
            if (!resp.ok) {
                throw new Error("Failed to load " + DATA_URL);
            }
            return resp.json();
        })
        .then(function (data) {
            var artwork = (data.artworks || []).find(function (item) {
                return item.id === id;
            });
            if (!artwork) {
                showNotFound("Artwork not found.");
                return;
            }
            renderArtwork(artwork);
        })
        .catch(function () {
            showNotFound("Unable to load artwork details.");
        });
})();
