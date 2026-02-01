document.addEventListener('DOMContentLoaded', function() {
    // Variables
    const createNoteBtn = document.getElementById('create-note');
    const noteList = document.getElementById('note-list');
    const noteTitle = document.getElementById('note-title');
    const editor = document.getElementById('editor');
    const toolbar = document.getElementById('toolbar');
    const searchInput = document.getElementById('search-input');
    const saveMessage = document.getElementById('save-message');
    
    let notes = JSON.parse(localStorage.getItem('notes')) || [];
    let currentNoteId = null;
    let saveTimeout = null;

    // Initialize app
    function init() {
        renderNoteList();
        setupEventListeners();
        
        // Load the first note if available
        if (notes.length > 0) {
            loadNote(notes[0].id);
        } else {
            createNewNote();
        }
    }

    // Create a new note
    function createNewNote() {
        const newNote = {
            id: Date.now(),
            title: 'Untitled Note',
            content: '',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        notes.unshift(newNote);
        saveNotes();
        renderNoteList();
        loadNote(newNote.id);
    }

    // Render the list of notes
    function renderNoteList(searchTerm = '') {
        noteList.innerHTML = '';
        
        const filteredNotes = searchTerm 
            ? notes.filter(note => 
                note.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                note.content.toLowerCase().includes(searchTerm.toLowerCase()))
            : notes;
        
        filteredNotes.forEach(note => {
            const li = document.createElement('li');
            li.className = `note-item ${note.id === currentNoteId ? 'active' : ''}`;
            li.dataset.id = note.id;
            
            const contentPreview = note.content.replace(/<[^>]*>/g, '').substring(0, 30);
            
            li.innerHTML = `
                <div>${note.title}</div>
                <div class="note-info">
                    ${formatDate(note.updatedAt)} | ${contentPreview}${contentPreview.length >= 30 ? '...' : ''}
                </div>
            `;
            
            li.addEventListener('click', () => loadNote(note.id));
            noteList.appendChild(li);
        });
    }

    // Format date to a readable string
    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    }

    // Load a note into the editor
    function loadNote(id) {
        currentNoteId = Number(id);
        const note = notes.find(note => note.id === currentNoteId);
        
        if (note) {
            noteTitle.value = note.title;
            editor.innerHTML = note.content;
            
            // Update active note in the list
            document.querySelectorAll('.note-item').forEach(item => {
                item.classList.toggle('active', Number(item.dataset.id) === currentNoteId);
            });
        }
    }

    // Save the current note
    function saveCurrentNote() {
        if (currentNoteId === null) return;
        
        const noteIndex = notes.findIndex(note => note.id === currentNoteId);
        if (noteIndex !== -1) {
            notes[noteIndex].title = noteTitle.value || 'Untitled Note';
            notes[noteIndex].content = editor.innerHTML;
            notes[noteIndex].updatedAt = new Date().toISOString();
            
            // Move this note to the top of the list if it's not already
            if (noteIndex !== 0) {
                const note = notes.splice(noteIndex, 1)[0];
                notes.unshift(note);
            }
            
            saveNotes();
            renderNoteList(searchInput.value);
            
            // Show saved message
            saveMessage.textContent = 'Saved!';
            setTimeout(() => {
                saveMessage.textContent = '';
            }, 2000);
        }
    }

    // Save notes to localStorage
    function saveNotes() {
        localStorage.setItem('notes', JSON.stringify(notes));
    }

    // Delete the current note
    function deleteCurrentNote() {
        if (currentNoteId === null) return;
        
        if (confirm('Are you sure you want to delete this note?')) {
            notes = notes.filter(note => note.id !== currentNoteId);
            saveNotes();
            
            if (notes.length > 0) {
                loadNote(notes[0].id);
            } else {
                createNewNote();
            }
            
            renderNoteList(searchInput.value);
        }
    }

    // Handle formatting commands
    function execCommand(command, value = null) {
        document.execCommand(command, false, value);
        editor.focus();
    }

    // Setup all event listeners
    function setupEventListeners() {
        // Create new note
        createNoteBtn.addEventListener('click', createNewNote);
        
        // Format text when toolbar buttons are clicked
        toolbar.addEventListener('click', (e) => {
            if (e.target.tagName === 'BUTTON') {
                const command = e.target.dataset.command;
                
                if (command === 'createLink') {
                    const url = prompt('Enter the link URL:');
                    if (url) execCommand(command, url);
                } else {
                    execCommand(command);
                }
            }
        });
        
        // Save note when content changes
        const saveNote = () => {
            clearTimeout(saveTimeout);
            saveTimeout = setTimeout(saveCurrentNote, 1000);
        };
        
        editor.addEventListener('input', saveNote);
        noteTitle.addEventListener('input', saveNote);
        
        // Search notes
        searchInput.addEventListener('input', () => {
            renderNoteList(searchInput.value);
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + S to save
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault();
                saveCurrentNote();
            }
            
            // Ctrl/Cmd + Delete to delete
            if ((e.ctrlKey || e.metaKey) && e.key === 'Delete') {
                e.preventDefault();
                deleteCurrentNote();
            }
            
            // Ctrl/Cmd + N for new note
            if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
                e.preventDefault();
                createNewNote();
            }
        });
    }

    // Initialize the app
    init();
});