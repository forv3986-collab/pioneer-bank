(() => {
    const moneyPattern = /[+\-\u2212]?\s*\$\s*\d[\d,]*(?:\.\d{1,2})?/g;
    const visibilityStorageKey = "pioneerBalancesVisible";
    const originalText = new WeakMap();
    const maskedText = new WeakMap();
    let balancesHidden = true;
    try {
        balancesHidden = sessionStorage.getItem(visibilityStorageKey) !== "true";
    } catch (error) {
        console.error("Could not restore balance visibility preference:", error);
    }

    function storeVisibility() {
        try {
            sessionStorage.setItem(visibilityStorageKey, String(!balancesHidden));
        } catch (error) {
            console.error("Could not save balance visibility preference:", error);
        }
    }

    function processTextNode(node) {
        if (balancesHidden) {
            const previousMask = maskedText.get(node);
            const source = originalText.has(node) && node.nodeValue === previousMask
                ? originalText.get(node)
                : node.nodeValue;
            const masked = source.replace(moneyPattern, "****");
            if (masked === source) {
                originalText.delete(node);
                maskedText.delete(node);
                return;
            }
            originalText.set(node, source);
            maskedText.set(node, masked);
            if (node.nodeValue !== masked) node.nodeValue = masked;
            return;
        }

        if (originalText.has(node)) {
            if (node.nodeValue === maskedText.get(node)) {
                node.nodeValue = originalText.get(node);
            }
            originalText.delete(node);
            maskedText.delete(node);
        }
    }

    function scan(root) {
        if (root.nodeType === Node.TEXT_NODE) {
            processTextNode(root);
            return;
        }
        if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) return;

        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
            acceptNode(node) {
                const parent = node.parentElement;
                return parent && parent.closest("script, style, noscript, textarea, [data-balance-visibility]")
                    ? NodeFilter.FILTER_REJECT
                    : NodeFilter.FILTER_ACCEPT;
            }
        });
        let node;
        while ((node = walker.nextNode())) processTextNode(node);
    }

    function updateControl(button) {
        const label = balancesHidden ? "Show balances" : "Hide balances";
        button.setAttribute("aria-label", label);
        button.setAttribute("title", label);
        button.setAttribute("aria-pressed", String(!balancesHidden));
        button.innerHTML = balancesHidden
            ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>'
            : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 5.2A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a16 16 0 0 1-3.2 4.1M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10.5 10.5 0 0 0 4-.8"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
    }

    const balanceCard = document.querySelector(".balance-card, .accounts-balance-card, .detail-balance-card");
    if (balanceCard) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "balance-visibility-toggle balance-visibility-toggle--card";
        button.dataset.balanceVisibility = "true";
        button.addEventListener("click", () => {
            balancesHidden = !balancesHidden;
            storeVisibility();
            updateControl(button);
            scan(document.body);
        });
        balanceCard.prepend(button);
        updateControl(button);
    }
    scan(document.body);

    const observer = new MutationObserver(records => {
        for (const record of records) {
            if (record.type === "characterData") {
                processTextNode(record.target);
                continue;
            }
            for (const addedNode of record.addedNodes) scan(addedNode);
        }
    });
    observer.observe(document.body, { childList: true, characterData: true, subtree: true });
})();
