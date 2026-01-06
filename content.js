// NotebookLM Commander - Robust Content Script

console.log("NotebookLM Commander: Content script ready.");

/**
 * 1. REACT INPUT BYPASS
 * This sets the value specifically on the native prototype to bypass React's
 * internal state tracking, then dispatches the necessary events to force an update.
 */
function setNativeValue(element, value) {
    // Determine the correct prototype (TextArea or Input)
    const proto = Object.getPrototypeOf(element);

    // Try to get the descriptor from the immediate prototype (HTMLTextAreaElement.prototype)
    let descriptor = Object.getOwnPropertyDescriptor(proto, 'value');

    // If not found (rare but possible in some polyfills/envs), try the instance itself just in case
    if (!descriptor) {
        descriptor = Object.getOwnPropertyDescriptor(element, 'value');
    }

    // Fallback: specifically force HTMLTextAreaElement if still generic
    if (!descriptor && element instanceof HTMLTextAreaElement) {
        descriptor = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value');
    }

    if (descriptor && descriptor.set) {
        descriptor.set.call(element, value);
    } else {
        // Absolute fallback if everything fails: just set it directly
        // (This might not trigger React, but better than crashing)
        element.value = value;
        console.warn("NotebookLM Commander: Could not bypass React setter, used direct assignment.");
    }

    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
}

/**
 * 2. SMART DOM DISCOVERY
 * Strategies to find the input and button without relying on brittle class names.
 */

// Function to check if an element looks like the main prompt textarea
function findInputBox() {
    const textareas = Array.from(document.querySelectorAll('textarea'));

    // Filter for visible textareas only
    const visibleTextareas = textareas.filter(el => {
        return el.offsetParent !== null && !el.disabled;
    });

    // Try to find the specific "Ask" input first
    const match = visibleTextareas.find(ta => {
        const p = (ta.placeholder || '').toLowerCase();
        const a = (ta.getAttribute('aria-label') || '').toLowerCase();
        return p.includes('ask') || a.includes('ask') || a.includes('prompt');
    });

    if (match) return match;

    // Fallback: Use the last visible textarea (often the chat input is at the bottom)
    return visibleTextareas.length > 0 ? visibleTextareas[visibleTextareas.length - 1] : null;
}

function findSendButton(inputElement) {
    // Strategy: Traverse up from input to find a container, then search for a button
    // The button usually has an icon (SVG) or specific aria-label.

    // 1. Look for sibling button or cousin button
    let context = inputElement.parentElement;
    let attempts = 0;

    while (context && attempts < 5) {
        // Look for buttons
        const buttons = Array.from(context.querySelectorAll('button'));

        // Filter likely candidates
        const sendBtn = buttons.find(btn => {
            const aria = (btn.getAttribute('aria-label') || '').toLowerCase();
            const hasSvg = btn.querySelector('svg') !== null;
            const isVisible = btn.offsetParent !== null;

            // Strict checks
            if (!isVisible) return false;

            // Priority Check: Aria Label
            if (aria.includes('send') || aria.includes('submit')) return true;

            // Secondary Check: SVG Path for "Send" icon
            if (hasSvg && buttons.length < 5) {
                const svgPath = btn.querySelector('path');
                if (svgPath) {
                    const d = svgPath.getAttribute('d');
                    if (d && (d.startsWith('M2.01 21') || d.includes('2.01 21'))) return true;
                }
                return true;
            }
            return false;
        });

        if (sendBtn) return sendBtn;

        context = context.parentElement;
        attempts++;
    }

    return null;
}

/**
 * 3. OBSERVER LOGIC
 * Wait for elements to appear if they aren't ready yet.
 */
function waitForElement(findFn, timeout = 3000) {
    return new Promise((resolve, reject) => {
        const existing = findFn();
        if (existing) return resolve(existing);

        const observer = new MutationObserver(() => {
            const el = findFn();
            if (el) {
                observer.disconnect();
                resolve(el);
            }
        });

        observer.observe(document.body, { childList: true, subtree: true });

        setTimeout(() => {
            observer.disconnect();
            reject(new Error("Timeout waiting for element"));
        }, timeout);
    });
}

/**
 * 5. INFOGRAPHIC DIALOG HANDLER
 * Detects if the "Sesuaikan Infografik" modal is open and automates it.
 */
function findInfographicDialog() {
    const dialogs = Array.from(document.querySelectorAll('div[role="dialog"]'));
    return dialogs.find(d => d.textContent.includes('Sesuaikan Infografik') || d.textContent.includes('Customize Infographic'));
}

async function handleInfographicDialog(dialog, promptText) {
    console.log("Infographic dialog detected. Configuring...");

    // Helper to find button by text inside dialog
    const findBtn = (text) => {
        const buttons = Array.from(dialog.querySelectorAll('button, div[role="button"]'));
        return buttons.find(b => b.textContent.trim().toLowerCase() === text.toLowerCase());
    };

    // 1. Set Orientation: "Potret"
    const portraitBtn = findBtn('Potret') || findBtn('Portrait');
    if (portraitBtn) {
        portraitBtn.click();
        console.log("Set Orientation: Portrait");
        await new Promise(r => setTimeout(r, 200));
    } else {
        console.warn("Portrait button not found");
    }

    // 2. Set Detail: "Standar"
    const standardBtn = findBtn('Standar') || findBtn('Standard');
    if (standardBtn) {
        standardBtn.click();
        console.log("Set Detail: Standard");
        await new Promise(r => setTimeout(r, 200));
    } else {
        console.warn("Standard button not found");
    }

    // 3. Fill Description
    // The textarea in the dialog
    const textArea = dialog.querySelector('textarea');
    if (textArea) {
        setNativeValue(textArea, promptText);
        await new Promise(r => setTimeout(r, 200));
    }

    // 4. Click "Buat" (Create)
    const createBtn = findBtn('Buat') || findBtn('Create');
    if (createBtn) {
        // Check disabled
        if (createBtn.disabled) {
            if (textArea) textArea.dispatchEvent(new Event('input', { bubbles: true }));
            await new Promise(r => setTimeout(r, 200));
        }

        if (!createBtn.disabled) {
            createBtn.click();
            return { status: "success", message: "Infographic created with Potret/Standar" };
        }
    }

    return { status: "error", message: "Could not click Create button" };
}

/**
 * 6. EXECUTION FLOW (UPDATED)
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "sendPrompt") {

        (async () => {
            try {
                // STRATEGY A: Check for Infographic Dialog FIRST
                const infoDialog = findInfographicDialog();
                if (infoDialog) {
                    const result = await handleInfographicDialog(infoDialog, request.text);
                    sendResponse(result);
                    return;
                }

                // STRATEGY B: Standard Chat Input (Fallback)
                // 1. Find Input (Wait up to 3s if needed)
                const inputEl = await waitForElement(findInputBox, 3000);

                // 2. Focus and Inject
                inputEl.focus();
                setNativeValue(inputEl, request.text);

                // 3. Small delay for React state propagation to enable button
                await new Promise(r => setTimeout(r, 100)); // Delay requested by user

                // 4. Find Send Button
                const sendBtn = findSendButton(inputEl);

                // 5. Attempt to Enable/Click Button or Fallback
                let clickSuccess = false;

                if (sendBtn) {
                    // Check if disabled - retry injection if so
                    if (sendBtn.disabled) {
                        // Re-dispatch input event to wake up React
                        inputEl.dispatchEvent(new Event('input', { bubbles: true }));
                        await new Promise(r => setTimeout(r, 200)); // Wait a bit more
                    }

                    if (!sendBtn.disabled) {
                        sendBtn.click();
                        clickSuccess = true;
                        sendResponse({ status: "success" });
                    } else {
                        console.warn("Send button found but remains disabled.");
                    }
                }

                // 6. Fallback: Enter key
                // Executed if button not found OR button remains disabled
                if (!clickSuccess) {
                    console.log("Fallback: Simulating Enter key...");

                    const events = [
                        new KeyboardEvent('keydown', { bubbles: true, cancelable: true, keyCode: 13, key: 'Enter', code: 'Enter' }),
                        new KeyboardEvent('keypress', { bubbles: true, cancelable: true, keyCode: 13, key: 'Enter', code: 'Enter' }),
                        new KeyboardEvent('keyup', { bubbles: true, cancelable: true, keyCode: 13, key: 'Enter', code: 'Enter' })
                    ];

                    events.forEach(evt => inputEl.dispatchEvent(evt));

                    sendResponse({ status: "success", message: "Sent via Enter key fallback" });
                }

            } catch (err) {
                console.error("Exec Error:", err);
                sendResponse({ status: "error", message: err.message });
            }
        })();

        return true; // Keep channel open for async response
    }
});
