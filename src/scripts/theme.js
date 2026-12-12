const themeButton = document.querySelector("#theme-toggle");
const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let selectedTheme = readTheme();

function readTheme(fallback = "light") {
    try {
        return localStorage.getItem("theme") === "dark" ? "dark" : "light";
    } catch {
        return fallback;
    }
}

function applyTheme(theme) {
    root.dataset.theme = theme;
    const label = theme === "dark" ? "Use light theme" : "Use dark theme";
    themeButton.setAttribute("aria-label", label);
    themeButton.title = label;
}

applyTheme(selectedTheme);

themeButton.addEventListener("click", function () {
    root.toggleAttribute("data-theme-motion", !reduceMotion.matches);
    selectedTheme = selectedTheme === "light" ? "dark" : "light";
    applyTheme(selectedTheme);

    try {
        localStorage.setItem("theme", selectedTheme);
    } catch {
        // The current page still uses the selected theme.
    }
});

themeButton.hidden = false;

window.addEventListener("pageshow", event => {
    if (!event.persisted) return;
    root.removeAttribute("data-theme-motion");
    selectedTheme = readTheme(selectedTheme);
    applyTheme(selectedTheme);
});

window.addEventListener("pagereveal", event => {
    const activation = window.navigation?.activation;
    if (!activation?.from || activation.navigationType === "reload" || reduceMotion.matches) return;

    // If the browser skips an interrupted navigation fade, animate only the new content.
    function fadeIn() {
        if (document.visibilityState !== "visible" || reduceMotion.matches) return;
        document.querySelector("main")?.animate([{ opacity: 0.65 }, { opacity: 1 }], {
            duration: 150,
            easing: "ease-out"
        });
    }

    if (event.viewTransition) event.viewTransition.ready.catch(fadeIn);
    else fadeIn();
});
