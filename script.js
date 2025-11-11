// Tab switching functionality
document.addEventListener('DOMContentLoaded', function() {
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.getAttribute('data-tab');

            // Remove active class from all tabs
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));

            // Add active class to clicked tab
            button.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
        });
    });

    // Bidi character mapping
    const bidiChars = {
        '\u200E': 'LRM',
        '\u200F': 'RLM',
        '\u202A': 'LRE',
        '\u202B': 'RLE',
        '\u202D': 'LRO',
        '\u202E': 'RLO',
        '\u202C': 'PDF',
        '\u2066': 'LRI',
        '\u2067': 'RLI',
        '\u2068': 'FSI',
        '\u2069': 'PDI',
        '\u061C': 'ALM'
    };

    // Function to get plain text from bidi editor
    function getBidiEditorText(element) {
        let text = '';
        element.childNodes.forEach(node => {
            if (node.nodeType === Node.TEXT_NODE) {
                text += node.textContent;
            } else if (node.classList && node.classList.contains('bidi-char')) {
                text += node.getAttribute('data-char');
            }
        });
        return text;
    }

    // Function to render bidi editor content with visible control characters
    function renderBidiEditor(element, text) {
        element.innerHTML = '';

        for (let i = 0; i < text.length; i++) {
            const char = text[i];

            if (bidiChars[char]) {
                // Create visible bidi character span
                const span = document.createElement('span');
                span.className = 'bidi-char';
                span.setAttribute('data-char', char);
                span.textContent = bidiChars[char];
                span.contentEditable = 'false';
                element.appendChild(span);
            } else {
                // Regular text node
                element.appendChild(document.createTextNode(char));
            }
        }
    }

    // Function to save cursor position
    function saveCursorPosition(element) {
        const selection = window.getSelection();
        if (selection.rangeCount === 0) return null;

        const range = selection.getRangeAt(0);
        let position = 0;
        let node = element.firstChild;
        let found = false;

        while (node) {
            if (node === range.startContainer) {
                position += range.startOffset;
                found = true;
                break;
            }

            if (node.nodeType === Node.TEXT_NODE) {
                position += node.textContent.length;
            } else if (node.classList && node.classList.contains('bidi-char')) {
                position += 1;
            }

            node = node.nextSibling;
        }

        return found ? position : null;
    }

    // Function to restore cursor position
    function restoreCursorPosition(element, position) {
        if (position === null) return;

        const selection = window.getSelection();
        const range = document.createRange();
        let currentPos = 0;
        let node = element.firstChild;
        let found = false;

        while (node && !found) {
            if (node.nodeType === Node.TEXT_NODE) {
                const nodeLength = node.textContent.length;
                if (currentPos + nodeLength >= position) {
                    range.setStart(node, position - currentPos);
                    range.collapse(true);
                    found = true;
                }
                currentPos += nodeLength;
            } else if (node.classList && node.classList.contains('bidi-char')) {
                if (currentPos + 1 >= position) {
                    // Position after the bidi char
                    if (node.nextSibling) {
                        range.setStartBefore(node.nextSibling);
                    } else {
                        range.setStartAfter(node);
                    }
                    range.collapse(true);
                    found = true;
                }
                currentPos += 1;
            }

            node = node.nextSibling;
        }

        if (found) {
            selection.removeAllRanges();
            selection.addRange(range);
        }
    }

    // Setup bidi editor
    function setupBidiEditor(editor, output) {
        // Initialize with rendered content
        const initialText = getBidiEditorText(editor);
        renderBidiEditor(editor, initialText);
        if (output) output.textContent = initialText;

        // Handle input events
        editor.addEventListener('input', () => {
            const cursorPos = saveCursorPosition(editor);
            const text = getBidiEditorText(editor);
            renderBidiEditor(editor, text);
            restoreCursorPosition(editor, cursorPos);
            if (output) output.textContent = text;
        });

        // Handle paste events - paste plain text only
        editor.addEventListener('paste', (e) => {
            e.preventDefault();
            const text = e.clipboardData.getData('text/plain');
            document.execCommand('insertText', false, text);
        });
    }

    // Example 1: Basic mixed text
    const example1Input = document.getElementById('example1-input');
    const example1Output = document.getElementById('example1-output');
    const example1Direction = document.getElementById('example1-direction');
    setupBidiEditor(example1Input, example1Output);

    // Handle direction change for example 1
    example1Direction.addEventListener('change', () => {
        const dir = example1Direction.value;
        if (dir === 'natural') {
            example1Output.setAttribute('dir', 'auto');
            example1Output.style.direction = '';
        } else {
            example1Output.setAttribute('dir', dir);
        }
    });

    // Example 2: Directional marks
    const example2Control = document.getElementById('example2-control');
    const example2Output = document.getElementById('example2-output');
    const example2Direction = document.getElementById('example2-direction');

    example2Control.addEventListener('change', () => {
        const baseText = 'اتصل +972-123-4567 الآن';
        const controlChar = example2Control.value;

        if (controlChar) {
            // Add control character after the phone number
            example2Output.textContent = 'اتصل ' + controlChar + '+972-123-4567 الآن';
        } else {
            example2Output.textContent = baseText;
        }
    });

    // Handle direction change for example 2
    example2Direction.addEventListener('change', () => {
        const dir = example2Direction.value;
        if (dir === 'natural') {
            example2Output.setAttribute('dir', 'auto');
            example2Output.style.direction = '';
        } else {
            example2Output.setAttribute('dir', dir);
        }
    });

    // Example 3: Bidi isolates
    const example3Input = document.getElementById('example3-input');
    const example3Output = document.getElementById('example3-output');
    const example3Button = document.getElementById('example3-add-isolate');
    const example3Direction = document.getElementById('example3-direction');
    setupBidiEditor(example3Input, example3Output);

    example3Button.addEventListener('click', () => {
        const text = getBidiEditorText(example3Input);
        const quoteMatch = text.match(/"([^"]*)"/);

        if (quoteMatch) {
            const quotedText = quoteMatch[1];
            const FSI = '\u2068';
            const PDI = '\u2069';
            const newText = text.replace(/"([^"]*)"/, `"${FSI}${quotedText}${PDI}"`);
            renderBidiEditor(example3Input, newText);
            example3Output.textContent = newText;
        }
    });

    // Handle direction change for example 3
    example3Direction.addEventListener('change', () => {
        const dir = example3Direction.value;
        if (dir === 'natural') {
            example2Output.setAttribute('dir', "auto");
            example3Output.style.direction = '';
        } else {
            example3Output.setAttribute('dir', dir);
        }
    });

    // Example 4: dir attribute
    const example4Input = document.getElementById('example4-input');
    const example4Dir = document.getElementById('example4-dir');
    const example4Output = document.getElementById('example4-output');

    example4Input.addEventListener('input', () => {
        example4Output.textContent = example4Input.value;
    });

    example4Dir.addEventListener('change', () => {
        example4Output.setAttribute('dir', example4Dir.value);
    });

    // Example 5: <bdi> element
    const example5Input = document.getElementById('example5-input');
    const example5UseBdi = document.getElementById('example5-use-bdi');
    const example5Output = document.getElementById('example5-output');

    function updateExample5() {
        const username = example5Input.value;
        if (example5UseBdi.checked) {
            example5Output.innerHTML = `User <bdi>${username}</bdi> posted 5 comments.`;
        } else {
            example5Output.textContent = `User ${username} posted 5 comments.`;
        }
    }

    example5Input.addEventListener('input', updateExample5);
    example5UseBdi.addEventListener('change', updateExample5);

    // Example 6: CSS properties
    const example6Input = document.getElementById('example6-input');
    const example6Direction = document.getElementById('example6-direction');
    const example6UnicodeBidi = document.getElementById('example6-unicode-bidi');
    const example6Output = document.getElementById('example6-output');

    example6Input.addEventListener('input', () => {
        example6Output.textContent = example6Input.value;
    });

    function updateExample6Styles() {
        example6Output.style.direction = example6Direction.value;
        example6Output.style.unicodeBidi = example6UnicodeBidi.value;
    }

    example6Direction.addEventListener('change', updateExample6Styles);
    example6UnicodeBidi.addEventListener('change', updateExample6Styles);

    // Example 7: Form input with dir="auto"
    const example7Input = document.getElementById('example7-input');
    const example7Auto = document.getElementById('example7-auto');
    const example7Output = document.getElementById('example7-output');

    example7Input.addEventListener('input', () => {
        const text = example7Input.value || 'Type something above...';
        example7Output.textContent = text;
    });

    example7Auto.addEventListener('change', () => {
        if (example7Auto.checked) {
            example7Input.setAttribute('dir', 'auto');
            example7Output.setAttribute('dir', 'auto');
        } else {
            example7Input.removeAttribute('dir');
            example7Output.removeAttribute('dir');
        }
    });

    // Example 8: User list
    const example8Input = document.getElementById('example8-input');
    const example8Add = document.getElementById('example8-add');
    const example8Isolate = document.getElementById('example8-isolate');
    const example8Output = document.getElementById('example8-output');

    example8Add.addEventListener('click', () => {
        const name = example8Input.value.trim();
        if (name) {
            const li = document.createElement('li');

            if (example8Isolate.checked) {
                const bdi = document.createElement('bdi');
                bdi.textContent = name;
                li.appendChild(bdi);
                li.appendChild(document.createTextNode(' - joined today'));
            } else {
                li.textContent = `${name} - joined today`;
            }

            example8Output.appendChild(li);
            example8Input.value = '';
        }
    });

    example8Input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            example8Add.click();
        }
    });

    example8Isolate.addEventListener('change', () => {
        // Update existing items
        const items = example8Output.querySelectorAll('li');
        items.forEach(li => {
            const text = li.textContent.replace(' - joined today', '');
            li.innerHTML = '';

            if (example8Isolate.checked) {
                const bdi = document.createElement('bdi');
                bdi.textContent = text;
                li.appendChild(bdi);
                li.appendChild(document.createTextNode(' - joined today'));
            } else {
                li.textContent = `${text} - joined today`;
            }
        });
    });

    // Example 9: Full RTL interface
    const example9Direction = document.getElementById('example9-direction');
    const example9Output = document.getElementById('example9-output');
    const interfaceHeader = example9Output.querySelector('.interface-header .title');
    const menuItems = example9Output.querySelectorAll('.menu-item');
    const mainContent = example9Output.querySelector('.main-content');

    const translations = {
        ltr: {
            title: 'My Application',
            home: '🏠 Home',
            settings: '⚙️ Settings',
            messages: '📧 Messages',
            heading: 'Welcome',
            content: 'This is a demo interface that adapts to text direction.'
        },
        rtl: {
            title: 'تطبيقي',
            home: '🏠 الرئيسية',
            settings: '⚙️ الإعدادات',
            messages: '📧 الرسائل',
            heading: 'مرحباً',
            content: 'هذه واجهة تجريبية تتكيف مع اتجاه النص.'
        }
    };

    example9Direction.addEventListener('change', () => {
        const dir = example9Direction.value;
        example9Output.setAttribute('dir', dir);

        const text = translations[dir];
        interfaceHeader.textContent = text.title;
        menuItems[0].textContent = text.home;
        menuItems[1].textContent = text.settings;
        menuItems[2].textContent = text.messages;
        mainContent.querySelector('h3').textContent = text.heading;
        mainContent.querySelector('p').textContent = text.content;
    });

    // Character Palette Functionality
    const charPalette = document.getElementById('char-palette');
    const paletteToggle = document.getElementById('palette-toggle');
    const charButtons = document.querySelectorAll('.char-btn');

    // Track currently focused textarea or input
    let focusedElement = null;

    // Track focus on all textareas, text inputs, and bidi editors
    document.addEventListener('focusin', (e) => {
        if (e.target.tagName === 'TEXTAREA' ||
            (e.target.tagName === 'INPUT' && e.target.type === 'text') ||
            (e.target.classList && e.target.classList.contains('bidi-editor'))) {
            focusedElement = e.target;
        }
    });

    // Toggle palette minimize/maximize
    paletteToggle.addEventListener('click', () => {
        charPalette.classList.toggle('minimized');
        paletteToggle.textContent = charPalette.classList.contains('minimized') ? '+' : '−';
        paletteToggle.title = charPalette.classList.contains('minimized') ? 'Maximize' : 'Minimize';
    });

    // Character button click handler
    charButtons.forEach(button => {
        button.addEventListener('click', async () => {
            const char = button.getAttribute('data-char');

            if (focusedElement) {
                // Check if it's a bidi editor
                if (focusedElement.classList && focusedElement.classList.contains('bidi-editor')) {
                    // Insert into bidi editor
                    const selection = window.getSelection();
                    if (selection.rangeCount > 0) {
                        const range = selection.getRangeAt(0);
                        range.deleteContents();
                        const textNode = document.createTextNode(char);
                        range.insertNode(textNode);
                        range.setStartAfter(textNode);
                        range.collapse(true);
                        selection.removeAllRanges();
                        selection.addRange(range);
                    }

                    // Trigger input event to re-render
                    focusedElement.dispatchEvent(new Event('input', { bubbles: true }));
                    focusedElement.focus();

                    // Visual feedback
                    button.style.backgroundColor = '#4CAF50';
                    button.style.borderColor = '#4CAF50';
                    setTimeout(() => {
                        button.style.backgroundColor = '';
                        button.style.borderColor = '';
                    }, 200);
                }
                else if (focusedElement.tagName === 'TEXTAREA' ||
                    (focusedElement.tagName === 'INPUT' && focusedElement.type === 'text')) {

                    // Insert at caret position in regular textarea/input
                    const start = focusedElement.selectionStart;
                    const end = focusedElement.selectionEnd;
                    const text = focusedElement.value;

                    // Insert character at cursor position
                    focusedElement.value = text.substring(0, start) + char + text.substring(end);

                    // Move cursor after inserted character
                    const newPosition = start + char.length;
                    focusedElement.selectionStart = newPosition;
                    focusedElement.selectionEnd = newPosition;

                    // Trigger input event to update any connected outputs
                    focusedElement.dispatchEvent(new Event('input', { bubbles: true }));

                    // Refocus the element
                    focusedElement.focus();

                    // Visual feedback
                    button.style.backgroundColor = '#4CAF50';
                    button.style.borderColor = '#4CAF50';
                    setTimeout(() => {
                        button.style.backgroundColor = '';
                        button.style.borderColor = '';
                    }, 200);
                }
            } else {
                // No focused element - copy to clipboard
                try {
                    await navigator.clipboard.writeText(char);

                    // Visual feedback for clipboard copy
                    button.style.backgroundColor = '#FF9800';
                    button.style.borderColor = '#FF9800';
                    button.style.color = 'white';

                    // Show temporary tooltip
                    const tooltip = document.createElement('div');
                    tooltip.textContent = 'Copied!';
                    tooltip.style.position = 'fixed';
                    tooltip.style.bottom = '80px';
                    tooltip.style.right = '40px';
                    tooltip.style.background = '#333';
                    tooltip.style.color = 'white';
                    tooltip.style.padding = '8px 16px';
                    tooltip.style.borderRadius = '6px';
                    tooltip.style.zIndex = '1001';
                    tooltip.style.animation = 'fadeIn 0.3s ease-in';
                    document.body.appendChild(tooltip);

                    setTimeout(() => {
                        tooltip.remove();
                        button.style.backgroundColor = '';
                        button.style.borderColor = '';
                        button.style.color = '';
                    }, 1000);
                } catch (err) {
                    console.error('Failed to copy to clipboard:', err);
                }
            }
        });
    });

    // Make palette draggable
    let isDragging = false;
    let currentX;
    let currentY;
    let initialX;
    let initialY;
    let xOffset = 0;
    let yOffset = 0;

    const paletteHeader = document.querySelector('.palette-header');

    paletteHeader.addEventListener('mousedown', dragStart);
    document.addEventListener('mousemove', drag);
    document.addEventListener('mouseup', dragEnd);

    function dragStart(e) {
        if (e.target === paletteToggle) return;

        e.preventDefault(); // Prevent text selection
        initialX = e.clientX - xOffset;
        initialY = e.clientY - yOffset;
        isDragging = true;
        charPalette.style.cursor = 'grabbing';
        paletteHeader.style.cursor = 'grabbing';

        // Disable text selection on body while dragging
        document.body.style.userSelect = 'none';
        document.body.style.webkitUserSelect = 'none';
    }

    function drag(e) {
        if (isDragging) {
            e.preventDefault();
            currentX = e.clientX - initialX;
            currentY = e.clientY - initialY;
            xOffset = currentX;
            yOffset = currentY;

            charPalette.style.transform = `translate(${currentX}px, ${currentY}px)`;
        }
    }

    function dragEnd(e) {
        if (isDragging) {
            initialX = currentX;
            initialY = currentY;
            isDragging = false;
            charPalette.style.cursor = '';
            paletteHeader.style.cursor = 'move';

            // Re-enable text selection
            document.body.style.userSelect = '';
            document.body.style.webkitUserSelect = '';
        }
    }
});
