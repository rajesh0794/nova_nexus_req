/*
 * Casual-inspection deterrent only.
 * Browser developer tools and page resources remain under the visitor's control;
 * do not place secrets or authorization decisions in frontend code.
 */
(function () {
    "use strict";

    const DEVTOOLS_THRESHOLD = 160;
    let devtoolsDetected = false;

    function blankPage() {
        if (devtoolsDetected) return;
        devtoolsDetected = true;

        const style = document.createElement("style");
        style.id = "devtools-blank-screen";
        style.textContent = [
            "html.devtools-detected, html.devtools-detected body {",
            "  margin: 0 !important;",
            "  min-height: 100vh !important;",
            "  background: #fff !important;",
            "}",
            "html.devtools-detected body > * {",
            "  display: none !important;",
            "}",
            "html.devtools-detected::after {",
            "  content: 'User access blocked. You are not allowed to see this content.';",
            "  position: fixed;",
            "  inset: 0;",
            "  display: grid;",
            "  place-items: center;",
            "  padding: 24px;",
            "  color: #111827;",
            "  background: #fff;",
            "  font: 600 20px/1.5 system-ui, sans-serif;",
            "  text-align: center;",
            "  z-index: 2147483647;",
            "}"
        ].join("\n");
        document.head.appendChild(style);
        document.documentElement.classList.add("devtools-detected");
    }

    function checkForDevtools() {
        const dockedVertically = window.outerWidth - window.innerWidth > DEVTOOLS_THRESHOLD;
        const dockedHorizontally = window.outerHeight - window.innerHeight > DEVTOOLS_THRESHOLD;

        if (dockedVertically || dockedHorizontally) blankPage();
    }

    const protectedShortcut = (event) => {
        const key = event.key.toLowerCase();
        const modifier = event.ctrlKey || event.metaKey;
        const inspectShortcut =
            event.key === "F12" ||
            (modifier && event.shiftKey && ["i", "j", "c"].includes(key)) ||
            (modifier && key === "u");

        if (inspectShortcut) {
            event.preventDefault();
            event.stopPropagation();
        }
    };

    document.addEventListener("keydown", protectedShortcut, true);
    document.addEventListener("contextmenu", (event) => event.preventDefault(), true);

    checkForDevtools();
    window.addEventListener("resize", checkForDevtools);
    window.setInterval(checkForDevtools, 750);
})();
