const themeButton = document.querySelector("#theme-toggle");
let selectedTheme = "light";

try {
    if (localStorage.getItem("theme") === "dark") {
        selectedTheme = "dark";
    }
} catch {
    selectedTheme = "light";
}

function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const label = theme === "dark" ? "Use light theme" : "Use dark theme";
    themeButton.setAttribute("aria-label", label);
    themeButton.title = label;
}

applyTheme(selectedTheme);

themeButton.addEventListener("click", function () {
    const nextTheme = selectedTheme === "light" ? "dark" : "light";
    selectedTheme = nextTheme;

    const update = () => {
        if (selectedTheme === nextTheme) applyTheme(nextTheme);
    };
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (typeof document.startViewTransition === "function" && !reduceMotion) {
        const fade = document.startViewTransition(update);
        // The theme still updates if the browser skips the animation.
        fade.ready.catch(() => {});
    } else {
        update();
    }

    try {
        localStorage.setItem("theme", nextTheme);
    } catch {
        return;
    }
});

themeButton.hidden = false;
