import { useState, useEffect } from 'react';
import { getNotes, createNote, updateNote, deleteNote } from '../services/api';
import './NotesDashboard.css';

function NotesDashboard({ user, onLogout })
{
    const [notes, setNotes] = useState([]);
    const [selectedId, setSelectedId] = useState(null);
    const [isEditing, setIsEditing] = useState(true);

    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [theme, setTheme] = useState('parchment');
    const [search, setSearch] = useState('');

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [statusMsg, setStatusMsg] = useState('');

    useEffect(() =>
    {
        const loadNotes = async () =>
        {
            try
            {
                const data = await getNotes();
                setNotes(data);
                if (data.length > 0)
                {
                    const first = data[0];
                    setSelectedId(first._id);
                    setTitle(first.title || '');
                    setContent(first.content || '');
                    setTheme(first.theme || 'parchment');
                    setIsEditing(false);
                }
            }
            catch (err)
            {
                setError(err.message);
            }
            finally
            {
                setLoading(false);
            }
        };

        loadNotes();
    }, []);

    const showStatus = (msg) =>
    {
        setStatusMsg(msg);
        setTimeout(() => setStatusMsg(''), 2500);
    };

    const handleNewPage = () =>
    {
        setSelectedId(null);
        setTitle('');
        setContent('');
        setTheme('parchment');
        setIsEditing(true);
        setError('');
    };

    const handleSelectNote = (note) =>
    {
        setSelectedId(note._id);
        setTitle(note.title || '');
        setContent(note.content || '');
        setTheme(note.theme || 'parchment');
        setIsEditing(false);
        setError('');
    };

    const handleSave = async () =>
    {
        if (!title.trim() && !content.trim())
        {
            setError('Write a title or some text before saving.');
            return;
        }

        setSaving(true);
        setError('');

        try
        {
            if (selectedId)
            {
                const updated = await updateNote(selectedId, title, content, theme);
                setNotes(notes.map((n) => (n._id === selectedId ? updated : n)));
                showStatus('Page updated');
            }
            else
            {
                const created = await createNote(title, content, theme);
                setNotes([created, ...notes]);
                setSelectedId(created._id);
                showStatus('Page saved');
            }
            setIsEditing(false);
        }
        catch (err)
        {
            setError(err.message);
        }
        finally
        {
            setSaving(false);
        }
    };

    const handleDelete = async () =>
    {
        if (!selectedId) return;
        const confirmed = window.confirm('Delete this diary page permanently?');
        if (!confirmed) return;

        try
        {
            await deleteNote(selectedId);
            const remaining = notes.filter((n) => n._id !== selectedId);
            setNotes(remaining);

            if (remaining.length > 0)
            {
                handleSelectNote(remaining[0]);
            }
            else
            {
                handleNewPage();
            }
            showStatus('Page deleted');
        }
        catch (err)
        {
            setError(err.message);
        }
    };

    const filteredNotes = notes.filter((n) =>
        (n.title || '').toLowerCase().includes(search.toLowerCase()) ||
        (n.content || '').toLowerCase().includes(search.toLowerCase())
    );

    const todayLabel = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

    return (
        <div className="diary-app">
            {/* Left Sidebar: Table of Contents */}
            <aside className="diary-sidebar">
                <div className="sidebar-brand">
                    <h2>NoteX Diary</h2>
                    <span className="user-pill">{user.username}</span>
                </div>

                <button className="new-page-btn" onClick={handleNewPage}>
                    + New Diary Page
                </button>

                <input
                    type="text"
                    className="sidebar-search"
                    placeholder="Search pages..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <div className="entries-list">
                    {loading ? (
                        <p className="sidebar-empty">Opening your diary...</p>
                    ) : filteredNotes.length === 0 ? (
                        <p className="sidebar-empty">No pages found.</p>
                    ) : (
                        filteredNotes.map((note) => (
                            <div
                                key={note._id}
                                className={`entry-item ${selectedId === note._id ? 'active' : ''}`}
                                onClick={() => handleSelectNote(note)}
                            >
                                <h4>{note.title || 'Untitled Page'}</h4>
                                <p>{note.content || 'Empty page...'}</p>
                            </div>
                        ))
                    )}
                </div>

                <button className="sidebar-logout" onClick={onLogout}>
                    Log out
                </button>
            </aside>

            {/* Right Main Area: Open Diary Page */}
            <main className="diary-desk">
                <div className="page-toolbar">
                    <div className="toolbar-left">
                        <span className="page-date">{todayLabel}</span>
                        {statusMsg && <span className="status-badge">{statusMsg}</span>}
                    </div>

                    <div className="toolbar-right">
                        <select
                            className="theme-select"
                            value={theme}
                            onChange={(e) => setTheme(e.target.value)}
                            disabled={!isEditing}
                        >
                            <option value="parchment">Parchment Paper</option>
                            <option value="light">Crisp White</option>
                            <option value="dark">Midnight Ink</option>
                        </select>

                        {isEditing ? (
                            <button className="btn-primary" onClick={handleSave} disabled={saving}>
                                {saving ? 'Saving...' : 'Save Page'}
                            </button>
                        ) : (
                            <button className="btn-primary" onClick={() => setIsEditing(true)}>
                                Edit Page
                            </button>
                        )}

                        {selectedId && (
                            <button className="btn-danger" onClick={handleDelete}>
                                Delete
                            </button>
                        )}
                    </div>
                </div>

                {error && <p className="desk-error">{error}</p>}

                {/* The Physical Lined Page */}
                <article className={`diary-page page-${theme}`}>
                    <div className="page-margin-line" />

                    <div className="page-content-area">
                        {isEditing ? (
                            <>
                                <input
                                    type="text"
                                    className="page-title-input"
                                    placeholder="Give this page a title..."
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                />
                                <textarea
                                    className="page-body-input"
                                    placeholder="Dear Diary..."
                                    value={content}
                                    onChange={(e) => setContent(e.target.value)}
                                />
                            </>
                        ) : (
                            <>
                                <h1 className="page-title-view">{title || 'Untitled Page'}</h1>
                                <div className="page-body-view">
                                    {content || 'This page is currently empty. Click "Edit Page" to start writing.'}
                                </div>
                            </>
                        )}
                    </div>

                    <div className="page-footer">
                        <span>{wordCount} {wordCount === 1 ? 'word' : 'words'}</span>
                        <span>{isEditing ? 'Writing mode' : 'Reading mode'}</span>
                    </div>
                </article>
            </main>
        </div>
    );
}

export default NotesDashboard;