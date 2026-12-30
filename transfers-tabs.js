document.querySelectorAll("[data-transfer-tab]").forEach(tab => {
    tab.addEventListener("click", () => {
        const tabs = document.querySelectorAll("[data-transfer-tab]");
        tabs.forEach(item => {
            item.classList.toggle("active", item === tab);
            item.setAttribute("aria-selected", String(item === tab));
        });

        const view = tab.dataset.transferTab;
        const accountsView = document.querySelector("#between-accounts-view");
        const personView = document.querySelector("#person-transfer-view");
        const historyView = document.querySelector("#last-transfer-section");
        const historyPanel = document.querySelector("#transfer-history-panel");

        if (accountsView) accountsView.hidden = view !== "accounts";
        if (personView) personView.hidden = view !== "person";
        if (historyView) historyView.hidden = true;
        if (historyPanel) historyPanel.hidden = view !== "history";

        if (view === "history") {
            if (accountsView) accountsView.hidden = true;
            if (personView) personView.hidden = true;
            if (historyPanel) historyPanel.hidden = false;
        }

        const heading = document.querySelector(".accounts-heading h1");
        const subtitle = document.querySelector(".accounts-heading > span");
        if (heading) {
            heading.textContent =
                view === "person" ? "Saved recipients" :
                view === "history" ? "Transfer history" :
                "Transfers";
        }
        if (subtitle) {
            subtitle.textContent =
                view === "person" ? "Review saved recipients. Transfer submission is not connected to this portal." :
                view === "history" ? "Review your recent transfer activity." :
                "Move money between accounts or send it to someone else.";
        }
    });
});

if (new URLSearchParams(window.location.search).get("tab") === "person") {
    document.querySelector('[data-transfer-tab="person"]')?.click();
}

document.querySelector("#history-new-transfer")?.addEventListener("click", () => {
    document.querySelector('[data-transfer-tab="accounts"]')?.click();
});
