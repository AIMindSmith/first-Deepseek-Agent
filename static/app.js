// Chat state and history
const chatHistory = [];
const chatMessages = document.getElementById('chat-messages');
const welcomeState = document.getElementById('welcome-state');
const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const clearBtn = document.getElementById('clear-btn');

// Auto-resize input textarea as user types
userInput.addEventListener('input', () => {
    userInput.style.height = 'auto';
    userInput.style.height = userInput.scrollHeight + 'px';
});

// Submit prompt on Enter key without Shift key
userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        chatForm.requestSubmit();
    }
});

// Pre-fill a suggestion prompt into input and focus
function prefillPrompt(text) {
    userInput.value = text;
    userInput.style.height = 'auto';
    userInput.style.height = userInput.scrollHeight + 'px';
    userInput.focus();
}

// Clear Chat button handler
clearBtn.addEventListener('click', () => {
    chatHistory.length = 0;
    chatMessages.innerHTML = '';
    chatMessages.appendChild(welcomeState);
    welcomeState.style.display = 'flex';
});

// Form submit handler
chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const prompt = userInput.value.trim();
    if (!prompt) return;

    // Reset input
    userInput.value = '';
    userInput.style.height = 'auto';

    // Hide welcome panel on first message
    if (welcomeState && welcomeState.style.display !== 'none') {
        welcomeState.style.display = 'none';
    }

    // Render user message bubble
    appendMessageBubble('user', prompt);
    chatHistory.push({ role: 'user', content: prompt });

    // Render assistant placeholder with typing loading indicator
    const assistantBubble = appendMessageBubble('assistant', '<div class="typing-dots"><span></span><span></span><span></span></div>');
    
    // Disable submit while generating
    sendBtn.disabled = true;
    userInput.disabled = true;

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ messages: chatHistory })
        });

        if (!response.ok) {
            throw new Error('API server returned an error.');
        }

        // Get Stream Reader
        const reader = response.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let assistantText = '';
        let buffer = '';
        let done = false;

        // Stream reader loop
        while (!done) {
            const { value, done: readerDone } = await reader.read();
            done = readerDone;
            
            if (value) {
                // Decode and buffer stream chunk
                buffer += decoder.decode(value, { stream: !done });
                
                // SSE streams are separated by double newlines
                const parts = buffer.split('\n\n');
                
                // Preserve the last segment if it is incomplete
                buffer = parts.pop();
                
                for (const part of parts) {
                    const lines = part.split('\n');
                    for (const line of lines) {
                        if (line.startsWith('data: ')) {
                            try {
                                const parsed = JSON.parse(line.substring(6));
                                if (parsed.error) {
                                    throw new Error(parsed.error);
                                } else if (parsed.content) {
                                    assistantText += parsed.content;
                                    assistantBubble.innerHTML = formatMarkdown(assistantText);
                                    scrollToBottom();
                                }
                            } catch (err) {
                                console.error('Failed to parse SSE JSON', err);
                            }
                        }
                    }
                }
            }
        }

        // Parse any leftover buffered chunk at the end
        if (buffer) {
            const lines = buffer.split('\n');
            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    try {
                        const parsed = JSON.parse(line.substring(6));
                        if (parsed.content) {
                            assistantText += parsed.content;
                            assistantBubble.innerHTML = formatMarkdown(assistantText);
                        }
                    } catch (e) {}
                }
            }
        }

        // Add assistant response to history
        chatHistory.push({ role: 'assistant', content: assistantText });

    } catch (error) {
        console.error(error);
        assistantBubble.innerHTML = `<span style="color: #ef4444;">System Error: Failed to receive response from the agent. ${error.message}</span>`;
    } finally {
        sendBtn.disabled = false;
        userInput.disabled = false;
        userInput.focus();
        scrollToBottom();
    }
});

// Appends a new message bubble element to the scroll view
function appendMessageBubble(sender, content) {
    const row = document.createElement('div');
    row.className = `message-row ${sender}`;

    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';
    bubble.innerHTML = content;

    row.appendChild(bubble);
    chatMessages.appendChild(row);
    scrollToBottom();
    return bubble;
}

// Smooth scroll to the bottom of the message log
function scrollToBottom() {
    chatMessages.scrollTo({
        top: chatMessages.scrollHeight,
        behavior: 'smooth'
    });
}

// Custom Markdown to Safe HTML parser function
function formatMarkdown(text) {
    const codeBlocks = [];
    const inlineCodes = [];

    // 1. Capture and replace triple backtick block code blocks
    let html = text.replace(/```([\s\S]*?)```/g, (match, code) => {
        const id = `__CODE_BLOCK_${codeBlocks.length}__`;
        const escaped = code
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
        codeBlocks.push(`<pre><code>${escaped.trim()}</code></pre>`);
        return id;
    });

    // 2. Capture and replace single backtick inline code blocks
    html = html.replace(/`([^`]+)`/g, (match, code) => {
        const id = `__INLINE_CODE_${inlineCodes.length}__`;
        inlineCodes.push(`<code>${code}</code>`);
        return id;
    });

    // 3. Translate bold syntax **bold**
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

    // 4. Build standard bullet list tags
    const lines = html.split('\n');
    let inList = false;
    const processedLines = [];

    for (let i = 0; i < lines.length; i++) {
        let line = lines[i];
        if (line.trim().startsWith('* ') || line.trim().startsWith('- ')) {
            if (!inList) {
                processedLines.push('<ul>');
                inList = true;
            }
            const listContent = line.replace(/^\s*[\*\-]\s+/, '');
            processedLines.push(`<li>${listContent}</li>`);
        } else {
            if (inList) {
                processedLines.push('</ul>');
                inList = false;
            }
            processedLines.push(line);
        }
    }
    if (inList) {
        processedLines.push('</ul>');
    }
    html = processedLines.join('\n');

    // 5. Line break conversion for clean typography layout
    html = html.split('\n').map(line => {
        const trimmed = line.trim();
        if (trimmed.startsWith('<') || trimmed.startsWith('__CODE_BLOCK_') || trimmed === '') {
            return line;
        }
        return line + '<br>';
    }).join('\n');

    // 6. Restore captured inline code blocks
    inlineCodes.forEach((val, idx) => {
        html = html.replace(`__INLINE_CODE_${idx}__`, val);
    });

    // 7. Restore captured multiline code blocks
    codeBlocks.forEach((val, idx) => {
        html = html.replace(`__CODE_BLOCK_${idx}__`, val);
    });

    return html;
}
