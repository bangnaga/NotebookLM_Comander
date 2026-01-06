document.addEventListener('DOMContentLoaded', () => {
    const sendBtn = document.getElementById('sendBtn');
    const promptInput = document.getElementById('promptInput');
    const statusDiv = document.getElementById('status');

    // --- NEW: Handle Shortcut Buttons ---
    const actionBtns = document.querySelectorAll('.action-btn');
    actionBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const prompt = btn.getAttribute('data-prompt');
            if (prompt) {
                // Optional: visualize it in the box
                promptInput.value = prompt;
                sendPrompt(prompt);
            }
        });
    });

    sendBtn.addEventListener('click', () => {
        const prompt = promptInput.value.trim();
        if (!prompt) {
            updateStatus("Please enter a prompt.", "error");
            return;
        }
        sendPrompt(prompt);
    });

    async function sendPrompt(promptText) {
        updateStatus(`Sending: "${promptText.substring(0, 20)}..."`, "");

        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

            if (!tab || !tab.url) {
                updateStatus("Cannot access tab.", "error");
                return;
            }

            if (!tab.url.includes("notebooklm.google.com")) {
                updateStatus("Error: Not on NotebookLM!", "error");
                return;
            }

            try {
                const response = await chrome.tabs.sendMessage(tab.id, {
                    action: "sendPrompt",
                    text: promptText
                });

                if (response && response.status === "success") {
                    updateStatus("Sent successfully!", "success");
                } else if (response && response.status === "error") {
                    updateStatus(`Error: ${response.message}`, "error");
                } else {
                    console.log("Unknown response:", response);
                    updateStatus("Failed (unknown response). Check console.", "error");
                }
            } catch (msgError) {
                updateStatus("Connection failed. Please REFRESH the NotebookLM page.", "error");
                console.error(msgError);
            }
        } catch (err) {
            updateStatus(`Error: ${err.message}`, "error");
            console.error(err);
        }
    }

    function updateStatus(message, type) {
        statusDiv.textContent = message;
        statusDiv.className = type;
    }
});
