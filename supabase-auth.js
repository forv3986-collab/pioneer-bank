(() => {
    function showDatabaseSetupError(message) {
        const main = document.querySelector(".portal-main");
        if (!main) return;
        const status = main.querySelector(".database-status, .transfer-status, [role='alert']") || document.createElement("p");
        status.classList.add("database-status");
        status.setAttribute("role", "alert");
        status.textContent = message;
        if (!status.parentElement) main.prepend(status);
    }

    function initializeMobileNavigation() {
        const sidebar = document.querySelector(".portal-sidebar");
        const brand = sidebar?.querySelector(".brand");
        const nav = sidebar?.querySelector(".side-nav");
        if (!sidebar || !brand || !nav) return;

        nav.id = "portal-mobile-navigation";
        const button = document.createElement("button");
        button.className = "mobile-menu-toggle";
        button.type = "button";
        button.setAttribute("aria-controls", nav.id);
        button.setAttribute("aria-expanded", "false");
        button.setAttribute("aria-label", "Open navigation menu");

        const icon = document.createElement("span");
        icon.className = "mobile-menu-icon";
        icon.setAttribute("aria-hidden", "true");
        for (let index = 0; index < 3; index += 1) {
            icon.append(document.createElement("span"));
        }
        const label = document.createElement("span");
        label.textContent = "Menu";
        button.append(icon, label);
        sidebar.insertBefore(button, nav);

        function setOpen(open) {
            sidebar.classList.toggle("mobile-menu-open", open);
            button.setAttribute("aria-expanded", String(open));
            button.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
            label.textContent = open ? "Close" : "Menu";
        }

        button.addEventListener("click", () => {
            setOpen(button.getAttribute("aria-expanded") !== "true");
        });
        nav.addEventListener("click", event => {
            if (event.target.closest("a")) setOpen(false);
        });
        document.addEventListener("keydown", event => {
            if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
                setOpen(false);
                button.focus();
            }
        });
        window.addEventListener("resize", () => {
            if (window.innerWidth > 760) setOpen(false);
        });
    }

    function initializeHeaderSignOut() {
        const headerUser = document.querySelector(".portal-header .header-user");
        const profileButton = headerUser?.querySelector(".profile");
        if (!headerUser || !profileButton) return;

        profileButton.querySelector("b")?.remove();
        const profileName = document.createElement("span");
        profileName.className = "profile";
        while (profileButton.firstChild) profileName.append(profileButton.firstChild);
        profileButton.replaceWith(profileName);

        const signOutButton = document.createElement("button");
        signOutButton.className = "profile-signout";
        signOutButton.type = "button";
        signOutButton.setAttribute("aria-label", "Sign out");
        signOutButton.title = "Sign out";
        signOutButton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 17l5-5-5-5M15 12H3M12 3h7v18h-7"/></svg>';

        const status = document.createElement("p");
        status.className = "profile-signout-status";
        status.setAttribute("role", "alert");
        status.hidden = true;

        headerUser.append(signOutButton, status);

        signOutButton.addEventListener("click", async () => {
            status.hidden = true;
            signOutButton.disabled = true;
            try {
                sessionStorage.removeItem("pioneerBalancesVisible");
                if (!window.PioneerSupabase) {
                    throw new Error("The banking connection is unavailable.");
                }
                const { error } = await window.PioneerSupabase.auth.signOut();
                if (error) throw error;
                window.location.href = "login.html";
            } catch (error) {
                console.error("Could not sign out:", error);
                status.textContent = `Could not sign out: ${error instanceof Error ? error.message : String(error)}`;
                status.hidden = false;
                signOutButton.disabled = false;
            }
        });
    }

    initializeMobileNavigation();
    initializeHeaderSignOut();

    if (!window.supabase) {
        console.error("Supabase client library failed to load.");
        showDatabaseSetupError("Banking data could not load. Open this site through localhost or its deployed URL (not file://), and allow cdn.jsdelivr.net.");
        return;
    }

    const config = window.PIONEER_SUPABASE_CONFIG;
    if (!config?.url || !config?.publishableKey) {
        console.error("Supabase configuration is missing.");
        showDatabaseSetupError("Banking data could not load because Supabase is not configured.");
        return;
    }
    const supabase = window.supabase.createClient(config.url, config.publishableKey);

    async function redirectIfAuthenticated() {
        const { data } = await supabase.auth.getSession();
        if (data.session && document.body.dataset.authPage === "login") {
            window.location.href = "dashboard.html";
        }
    }

    redirectIfAuthenticated();

    const loginForm = document.querySelector(".login-panel");
    if (loginForm) {
        loginForm.addEventListener("submit", async event => {
            event.preventEventDefault?.();
            event.preventDefault();

            const username = document.querySelector("#username")?.value.trim();
            const password = document.querySelector("#password")?.value;
            const submit = loginForm.querySelector(".login-submit");
            const existingStatus = loginForm.querySelector(".auth-status");
            if (existingStatus) existingStatus.remove();

            const status = document.createElement("p");
            status.className = "auth-status";
            status.setAttribute("role", "alert");
            loginForm.append(status);

            if (!username || !username.includes("@")) {
                status.textContent = "Enter the email address used for your account.";
                return;
            }

            submit.disabled = true;
            const { error } = await supabase.auth.signInWithPassword({
                email: username,
                password
            });
            submit.disabled = false;

            if (error) {
                status.textContent = error.message;
                return;
            }

            window.location.href = "dashboard.html";
        });
    }

    const forgotForm = document.querySelector(".forgot-panel");
    if (forgotForm) {
        forgotForm.addEventListener("submit", async event => {
            event.preventDefault();
            const email = document.querySelector("#forgot-email")?.value.trim();
            const submit = forgotForm.querySelector(".reset-password");
            const existingStatus = forgotForm.querySelector(".auth-status");
            if (existingStatus) existingStatus.remove();

            const status = document.createElement("p");
            status.className = "auth-status";
            status.setAttribute("role", "status");
            forgotForm.append(status);

            submit.disabled = true;
            const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: `${window.location.origin}${window.location.pathname.replace(/[^/]*$/, "login.html")}`
            });
            submit.disabled = false;

            status.textContent = error
                ? error.message
                : "If an account exists for that email, password reset instructions have been sent.";
        });
    }

    window.PioneerSupabase = supabase;
})();
