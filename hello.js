// ==UserScript==
// @name         ClinicCare Auto Copy & Create Note
// @namespace    http://tampermonkey.net/
// @version      1.3
// @description  Works on dynamically loaded pages
// @match        https://ccdoc.azurewebsites.net/*
// @grant        none
// @run-at       document-end
// ==/UserScript==

(function() {
    'use strict';

    let copiedText = '';
    let automationInitialized = false;

    /** Watches SPA page changes */
    const observer = new MutationObserver(() => {
        if (!automationInitialized && document.querySelector('.entry-card')) {
            automationInitialized = true;
            console.log("✔ ClinicCare DOM ready — automation activated.");
            attachHotkey();
        }
    });

    observer.observe(document.documentElement, { childList: true, subtree: true });

    function attachHotkey() {
        document.addEventListener('keydown', function(e) {
            if (e.ctrlKey && e.shiftKey && e.code === 'KeyQ') {
                e.preventDefault();
                runAutomation();
            }
        });
    }

   function copyLatestNote() {
    const cards = document.querySelectorAll('.entry-card');
    if (!cards.length) return false;
    const content = cards[0].querySelector('.content-container');
    if (!content) return false;

    // Get all <p> elements and preserve their innerHTML
    const paras = content.querySelectorAll('p');
    let htmlParts = [];

    paras.forEach((p) => {
        // Keep the entire <p> tag with all its formatting
        htmlParts.push(p.outerHTML);
    });

    copiedText = htmlParts.join('');
    return true;
}

    function clickNewNoteButton() {
        const btn = document.querySelector(`a[href*="create"], a[href*="New"], a[href*="ny"], button`);
        if (!btn) return false;
        btn.click();
        return true;
    }

   function pasteIntoEditor() {
    setTimeout(() => {
        const editor = document.querySelector('[contenteditable="true"], textarea');
        if (!editor) {
            alert("Editor not found.");
            return;
        }
        if (editor.isContentEditable) {
            // Paste the HTML paragraphs directly
            editor.innerHTML = copiedText;
        } else {
            // For textarea, strip to plain text
            const temp = document.createElement('div');
            temp.innerHTML = copiedText;
            editor.value = temp.textContent;
            editor.dispatchEvent(new Event("input", { bubbles: true }));
        }
    }, 800);
}

    function runAutomation() {
        if (!copyLatestNote()) return alert("No note found to copy.");
        if (!clickNewNoteButton()) return alert("Could not open new note page.");
        pasteIntoEditor();
    }

    console.log("ClinicCare script loaded, waiting for DOM");

    document.addEventListener('keydown', function(e) {
    if (e.ctrlKey && e.shiftKey && e.code === 'KeyQ') {
        console.log("Hotkey detected manually");
        runAutomation();
    }
});

})();