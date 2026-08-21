/*
 * Strict Security Layer — prevents source inspection
 * Blocks DevTools, right-click, keyboard shortcuts, text selection, drag
 */
import { useEffect } from 'react';

export default function SecurityDeterrent() {
  useEffect(() => {
    let blocked = false;

    /* ────────────────────────────────────────────
       BLANK PAGE when DevTools detected
    ──────────────────────────────────────────── */
    function blankPage() {
      if (blocked) return;
      blocked = true;
      document.documentElement.classList.add('devtools-detected');

      // Remove ALL content from the page
      while (document.body.firstChild) {
        document.body.removeChild(document.body.firstChild);
      }

      // Inject blank screen
      const style = document.createElement('style');
      style.id = '__sec-blank';
      style.textContent = `
        html.devtools-detected, html.devtools-detected body {
          margin: 0 !important;
          padding: 0 !important;
          min-height: 100vh !important;
          background: #fff !important;
          overflow: hidden !important;
        }
        html.devtools-detected body > * { display: none !important; }
        html.devtools-detected::after {
          content: 'Access Restricted';
          position: fixed;
          inset: 0;
          display: grid;
          place-items: center;
          color: #111;
          background: #fff;
          font: 600 24px/1.5 system-ui, -apple-system, sans-serif;
          text-align: center;
          z-index: 2147483647;
        }
      `;
      document.head.appendChild(style);
    }

    /* ────────────────────────────────────────────
       DEVTOOLS DETECTION — multiple methods
    ──────────────────────────────────────────── */
    function checkDevtools() {
      // Method 1: window size difference
      const vw = window.outerWidth - window.innerWidth;
      const vh = window.outerHeight - window.innerHeight;
      if (vw > 120 || vh > 120) { blankPage(); return; }

      // Method 2: debugger statement timing
      const start = performance.now();
      debugger;
      const end = performance.now();
      if (end - start > 30) { blankPage(); return; }
    }

    /* ────────────────────────────────────────────
       BLOCK ALL KEYBOARD SHORTCUTS
    ──────────────────────────────────────────── */
    function blockKeys(e) {
      const key = e.key?.toLowerCase();
      const mod = e.ctrlKey || e.metaKey;

      // F12
      if (key === 'f12') { e.preventDefault(); e.stopPropagation(); return false; }

      // Ctrl+Shift+I / Ctrl+Shift+J / Ctrl+Shift+C (DevTools)
      if (mod && e.shiftKey && ['i', 'j', 'c'].includes(key)) {
        e.preventDefault(); e.stopPropagation(); return false;
      }

      // Ctrl+U (View Source)
      if (mod && key === 'u') { e.preventDefault(); e.stopPropagation(); return false; }

      // Ctrl+S (Save As)
      if (mod && key === 's') { e.preventDefault(); e.stopPropagation(); return false; }

      // Ctrl+P (Print)
      if (mod && key === 'p') { e.preventDefault(); e.stopPropagation(); return false; }

      // Ctrl+Shift+G (Chrome DevTools)
      if (mod && e.shiftKey && key === 'g') {
        e.preventDefault(); e.stopPropagation(); return false;
      }

      // Ctrl+F5 / Ctrl+Shift+R (Hard refresh)
      if (mod && (key === 'f5' || (e.shiftKey && key === 'r'))) {
        // allow refresh but note it
      }

      // Cmd+Option+I (Mac DevTools)
      if (e.altKey && mod && key === 'i') {
        e.preventDefault(); e.stopPropagation(); return false;
      }

      // Cmd+Option+U (Mac View Source)
      if (e.altKey && mod && key === 'u') {
        e.preventDefault(); e.stopPropagation(); return false;
      }

      // Escape key (sometimes closes DevTools panels)
      // Don't block escape as it's used for normal interactions
    }

    /* ────────────────────────────────────────────
       BLOCK RIGHT CLICK
    ──────────────────────────────────────────── */
    function blockContext(e) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }

    /* ────────────────────────────────────────────
       BLOCK TEXT SELECTION (keep inputs working)
    ──────────────────────────────────────────── */
    function blockSelect(e) {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      e.preventDefault();
    }

    /* ────────────────────────────────────────────
       BLOCK IMAGE DRAG
    ──────────────────────────────────────────── */
    function blockDrag(e) {
      e.preventDefault();
      return false;
    }

    /* ────────────────────────────────────────────
       BLOCK VIEW-SOURCE PROTOCOL
    ──────────────────────────────────────────── */
    function blockViewSource() {
      if (window.location.protocol === 'view-source:') {
        window.location.href = 'about:blank';
      }
    }

    /* ────────────────────────────────────────────
       OBSCURE DOCUMENT BODY for DevTools Elements
    ──────────────────────────────────────────── */
    function addDevtoolsNoise() {
      // Add misleading comments in DOM
      const comments = [
        '<!-- -->', '<!-- -->', '<!-- -->', '<!-- -->', '<!-- -->',
        '<!-- -->', '<!-- -->', '<!-- -->', '<!-- -->', '<!-- -->',
        '<!-- -->', '<!-- -->', '<!-- -->', '<!-- -->', '<!-- -->',
      ];
      comments.forEach(() => {
        document.body.insertAdjacentHTML('afterbegin', '<span style="display:none"></span>');
      });
    }

    /* ────────────────────────────────────────────
       PREVENT WINDOW DEVTOOLS OBJECT tampering
    ──────────────────────────────────────────── */
    function lockDevtoolsGlobals() {
      // Override toString to hide function sources
      const originalToString = Function.prototype.toString;
      Function.prototype.toString = function() {
        if (this === Function.prototype.toString) return 'function toString() { [native code] }';
        return originalToString.call(this);
      };
    }

    /* ────────────────────────────────────────────
       INSTALL ALL PROTECTIONS
    ──────────────────────────────────────────── */
    blockViewSource();
    addDevtoolsNoise();
    lockDevtoolsGlobals();

    // Keyboard
    document.addEventListener('keydown', blockKeys, true);
    document.addEventListener('keypress', blockKeys, true);

    // Right-click
    document.addEventListener('contextmenu', blockContext, true);

    // Text selection
    document.addEventListener('selectstart', blockSelect, true);

    // Image drag
    document.addEventListener('dragstart', blockDrag, true);

    // Copy prevention (optional — uncomment to block)
    // document.addEventListener('copy', blockContext, true);
    // document.addEventListener('cut', blockContext, true);

    // DevTools detection
    checkDevtools();
    const devtoolsInterval = setInterval(checkDevtools, 400);

    // Additional: override console methods to be no-ops in production
    if (import.meta.env?.PROD) {
      console.log = () => {};
      console.warn = () => {};
      console.error = () => {};
      console.info = () => {};
      console.debug = () => {};
      console.table = () => {};
      console.trace = () => {};
      console.dir = () => {};
      console.group = () => {};
      console.groupEnd = () => {};
      console.clear = () => {};
      console.time = () => {};
      console.timeEnd = () => {};
      console.profile = () => {};
      console.profileEnd = () => {};
      console.count = () => {};
      console.assert = () => {};
    }

    /* ────────────────────────────────────────────
       CLEANUP on unmount
    ──────────────────────────────────────────── */
    return () => {
      document.removeEventListener('keydown', blockKeys, true);
      document.removeEventListener('keypress', blockKeys, true);
      document.removeEventListener('contextmenu', blockContext, true);
      document.removeEventListener('selectstart', blockSelect, true);
      document.removeEventListener('dragstart', blockDrag, true);
      clearInterval(devtoolsInterval);
    };
  }, []);

  return null;
}
