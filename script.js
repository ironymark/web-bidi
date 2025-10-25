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

    // Example 1: Basic mixed text
    const example1Input = document.getElementById('example1-input');
    const example1Output = document.getElementById('example1-output');

    example1Input.addEventListener('input', () => {
        example1Output.textContent = example1Input.value;
    });

    // Example 2: Directional marks
    const example2Control = document.getElementById('example2-control');
    const example2Output = document.getElementById('example2-output');

    example2Control.addEventListener('change', () => {
        const baseText = 'Call +972-123-4567 الآن';
        const controlChar = example2Control.value;

        if (controlChar) {
            // Add control character after the phone number
            example2Output.textContent = 'Call +972-123-4567' + controlChar + ' الآن';
        } else {
            example2Output.textContent = baseText;
        }
    });

    // Example 3: Bidi isolates
    const example3Input = document.getElementById('example3-input');
    const example3Output = document.getElementById('example3-output');
    const example3Button = document.getElementById('example3-add-isolate');

    example3Input.addEventListener('input', () => {
        example3Output.textContent = example3Input.value;
    });

    example3Button.addEventListener('click', () => {
        const text = example3Input.value;
        const quoteMatch = text.match(/"([^"]*)"/);

        if (quoteMatch) {
            const quotedText = quoteMatch[1];
            const FSI = '\u2066';
            const PDI = '\u2069';
            const newText = text.replace(/"([^"]*)"/, `"${FSI}${quotedText}${PDI}"`);
            example3Input.value = newText;
            example3Output.textContent = newText;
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
});
