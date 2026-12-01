(function () {
    "use strict";
    var Z = window.Zenith;
    var $ = Z.$;
    if (!Z.Auth.isAuthed("admin")) { location.replace("admin-login.html"); return; }

    var form = $("#announcementForm");
    var titleInput = $("#announcementTitle");
    var messageInput = $("#announcementMessage");
    var list = $("#adminAnnouncementList");
    var submitButton = $("#publishAnnouncement");
    var count = $("#announcementCount");

    $("#logoutBtn").addEventListener("click", function () {
        Z.Auth.logout();
        location.replace("admin-login.html");
    });

    if (!Z.hasApi()) {
        $("#modeBanner").hidden = false;
        $("#modeBanner").textContent =
            "Demo modu: duyurular yalnızca bu tarayıcıda görünür. Tüm ziyaretçilere yayınlamak için Apps Script backend bağlantısı gerekir.";
    }

    function formatDate(value) {
        var date = new Date(value);
        return isNaN(date.getTime())
            ? String(value || "")
            : new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeStyle: "short" }).format(date);
    }

    function loadAnnouncements() {
        list.setAttribute("aria-busy", "true");
        list.textContent = "";
        list.appendChild(Z.elem("div", { class: "empty-state", text: "Duyurular yükleniyor…" }));
        return Z.Data.getAnnouncements().then(function (items) {
            list.textContent = "";
            items.sort(function (a, b) {
                return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
            });
            if (!items.length) {
                list.appendChild(Z.elem("div", {
                    class: "empty-state", text: "Henüz yayınlanmış bir duyuru yok."
                }));
                return;
            }
            items.forEach(function (item) {
                var card = Z.elem("article", { class: "editor-card announcement-admin-card" }, [
                    Z.elem("div", { class: "editor-card-head" }, [
                        Z.elem("span", { class: "title", text: item.title }),
                        Z.elem("button", {
                            class: "pbtn pbtn-danger pbtn-sm",
                            type: "button",
                            text: "Sil",
                            onclick: function () { removeAnnouncement(item); }
                        })
                    ]),
                    Z.elem("time", { class: "announcement-admin-date", text: formatDate(item.createdAt) }),
                    Z.elem("p", { class: "announcement-admin-message", text: item.message })
                ]);
                list.appendChild(card);
            });
            list.setAttribute("aria-busy", "false");
        }).catch(function (err) {
            list.textContent = "";
            list.appendChild(Z.elem("div", {
                class: "empty-state", text: "Duyurular yüklenemedi: " + err.message
            }));
            list.setAttribute("aria-busy", "false");
        });
    }

    function removeAnnouncement(item) {
        if (!confirm("“" + item.title + "” duyurusu silinsin mi?")) return;
        Z.Data.deleteAnnouncement(item.id).then(function () {
            Z.showStatus($("#globalStatus"), "ok", "Duyuru silindi.");
            return loadAnnouncements();
        }).catch(function (err) {
            Z.showStatus($("#globalStatus"), "err", "Duyuru silinemedi: " + err.message);
        });
    }

    messageInput.addEventListener("input", function () {
        count.textContent = messageInput.value.length + " / 3000 karakter";
    });

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        var title = titleInput.value.trim();
        var message = messageInput.value.trim();
        if (!title || !message) {
            Z.showStatus($("#globalStatus"), "err", "Başlık ve duyuru metni boş olamaz.");
            return;
        }
        submitButton.disabled = true;
        submitButton.textContent = "Yayınlanıyor…";
        Z.Data.createAnnouncement(title, message).then(function () {
            form.reset();
            count.textContent = "0 / 3000 karakter";
            Z.showStatus($("#globalStatus"), "ok", "Duyuru yayınlandı.");
            return loadAnnouncements();
        }).catch(function (err) {
            Z.showStatus($("#globalStatus"), "err", "Duyuru yayınlanamadı: " + err.message);
        }).then(function () {
            submitButton.disabled = false;
            submitButton.textContent = "Duyuruyu Yayınla";
        });
    });

    $("#reloadAnnouncements").addEventListener("click", loadAnnouncements);
    loadAnnouncements();
})();
