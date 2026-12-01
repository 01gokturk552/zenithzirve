(function () {
    "use strict";
    var Z = window.Zenith;
    var list = document.getElementById("announcementList");
    var updateLabel = document.getElementById("announcementUpdate");
    if (!Z || !list) return;

    var loading = false;

    function render(items) {
        list.textContent = "";
        items.sort(function (a, b) {
            return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
        });
        if (!items.length) {
            list.appendChild(state("Henüz yayınlanmış bir duyuru yok."));
            return;
        }
        items.forEach(function (item) {
            var card = document.createElement("article");
            card.className = "announcement-item";
            var title = document.createElement("h3");
            title.textContent = item.title || "";
            card.appendChild(title);
            if (item.createdAt) {
                var time = document.createElement("time");
                var date = new Date(item.createdAt);
                time.dateTime = item.createdAt;
                time.textContent = isNaN(date.getTime())
                    ? item.createdAt
                    : new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeStyle: "short" }).format(date);
                card.appendChild(time);
            }
            var message = document.createElement("p");
            message.textContent = item.message || "";
            card.appendChild(message);
            list.appendChild(card);
        });
    }

    function state(text, isError) {
        var node = document.createElement("p");
        node.className = "announcement-state" + (isError ? " error" : "");
        node.textContent = text;
        return node;
    }

    function refresh() {
        if (loading || document.hidden) return;
        loading = true;
        Z.Data.getAnnouncements().then(function (items) {
            render(items);
            updateLabel.textContent = "Son güncelleme: " +
                new Intl.DateTimeFormat("tr-TR", { hour: "2-digit", minute: "2-digit" }).format(new Date());
            list.setAttribute("aria-busy", "false");
        }).catch(function () {
            if (!list.children.length || list.querySelector(".announcement-state")) {
                list.textContent = "";
                list.appendChild(state("Duyurular şu anda yüklenemiyor. Lütfen daha sonra tekrar deneyin.", true));
            }
            updateLabel.textContent = "Duyurular güncellenemedi.";
        }).then(function () {
            loading = false;
        });
    }

    refresh();
    window.setInterval(refresh, 20000);
    document.addEventListener("visibilitychange", function () {
        if (!document.hidden) refresh();
    });
})();
