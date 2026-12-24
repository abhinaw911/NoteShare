
import { useEffect, useState } from 'react';
import './StudentDashboard.css';

function StudentDashboard() {
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({
        title: '',
        semester: '',
        subject: '',
        unit: '',
        description: ''
    });

    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [statusFilter, setStatusFilter] = useState('all');

    // Fetch notes uploaded by the logged-in student
    const fetchMyNotes = async () => {
        try {
            const response = await fetch(
                'http://localhost:5000/api/notes/my',
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('token')}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Unable to load your notes.'
                );
            }

            setNotes(data.notes);
            setError('');

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Load notes when dashboard opens
    useEffect(() => {
        let ignore = false;

        fetch(
            'http://localhost:5000/api/notes/my',
            {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            }
        )
            .then(async (response) => {
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || 'Unable to load your notes.'
                    );
                }

                return data;
            })
            .then((data) => {
                if (!ignore) {
                    setNotes(data.notes);
                    setError('');
                }
            })
            .catch((err) => {
                if (!ignore) {
                    setError(err.message);
                }
            })
            .finally(() => {
                if (!ignore) {
                    setLoading(false);
                }
            });

        return () => {
            ignore = true;
        };
    }, []);

    // Populate the edit form
    const startEditing = (note) => {
        setEditingId(note._id);

        setEditForm({
            title: note.title,
            semester: note.semester,
            subject: note.subject,
            unit: note.unit,
            description: note.description || ''
        });

        setMessage('');
        setError('');
    };

    // Handle changes in edit form
    const handleEditChange = (event) => {
        const { name, value } = event.target;

        setEditForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Save edited note
    const saveNote = async (event) => {
        event.preventDefault();

        try {
            setSaving(true);
            setError('');
            setMessage('');

            const response = await fetch(
                `http://localhost:5000/api/notes/${editingId}`,
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${localStorage.getItem('token')}`
                    },
                    body: JSON.stringify({
                        ...editForm,
                        semester: Number(editForm.semester),
                        unit: Number(editForm.unit)
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Unable to update note.'
                );
            }

            setMessage(data.message);
            setEditingId(null);

            await fetchMyNotes();

        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    // Delete a note
    const deleteNote = async (noteId) => {
        const confirmed = window.confirm(
            'Are you sure you want to permanently delete this note?'
        );

        if (!confirmed) return;

        try {
            setDeletingId(noteId);
            setError('');
            setMessage('');

            const response = await fetch(
                `http://localhost:5000/api/notes/${noteId}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('token')}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Unable to delete note.'
                );
            }

            setMessage(
                data.message || 'Note deleted successfully.'
            );

            setNotes((previous) =>
                previous.filter((note) => note._id !== noteId)
            );

        } catch (err) {
            setError(err.message);
        } finally {
            setDeletingId(null);
        }
    };

    // Dashboard statistics
    const pendingCount = notes.filter(
        (note) => note.status === 'pending'
    ).length;

    const approvedCount = notes.filter(
        (note) => note.status === 'approved'
    ).length;

    const rejectedCount = notes.filter(
        (note) => note.status === 'rejected'
    ).length;

    // Filter notes by approval status
    const filteredNotes = notes.filter((note) => {
        return statusFilter === 'all' || note.status === statusFilter;
    });

    if (loading) {
        return (
            <p className="student-loading">
                Loading your dashboard...
            </p>
        );
    }

    return (
        <div className="student-dashboard">

            {/* Dashboard heading */}
            <div className="student-header">
                <div>
                    <p className="student-tag">
                        STUDENT DASHBOARD
                    </p>

                    <h1>My Uploaded Notes</h1>

                    <p>
                        Track and manage your submissions.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => {
                        setLoading(true);
                        fetchMyNotes();
                    }}
                >
                    Refresh
                </button>
            </div>

            {message && (
                <p className="student-success">
                    {message}
                </p>
            )}

            {error && (
                <p className="student-error">
                    {error}
                </p>
            )}

            {/* Statistics */}
            <div className="student-summary">

                <div>
                    <h2>{notes.length}</h2>
                    <p>Total Uploaded</p>
                </div>

                <div>
                    <h2>{pendingCount}</h2>
                    <p>Pending</p>
                </div>

                <div>
                    <h2>{approvedCount}</h2>
                    <p>Approved</p>
                </div>

                <div>
                    <h2>{rejectedCount}</h2>
                    <p>Rejected</p>
                </div>

            </div>

            {/* Student notes */}
            <div className="student-notes">

                {/* Status filter */}
                <div className="student-filters">
                    <label htmlFor="statusFilter">
                        Filter submissions:
                    </label>

                    <select
                        id="statusFilter"
                        value={statusFilter}
                        onChange={(event) => setStatusFilter(event.target.value)}
                    >
                        <option value="all">All Notes</option>
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                    </select>
                </div>

                {filteredNotes.length === 0 ? (

                    <p>
                        {notes.length === 0
                            ? "You haven't uploaded any notes yet."
                            : 'No notes found for this filter.'}
                    </p>

                ) : (

                    filteredNotes.map((note) => (

                        <div
                            className="student-note-card"
                            key={note._id}
                        >

                            <div className="student-note-top">

                                <span
                                    className={`student-status ${note.status}`}
                                >
                                    {note.status}
                                </span>

                                <span>
                                    Semester {note.semester}
                                </span>

                            </div>

                            {/* Edit form */}
                            {editingId === note._id ? (

                                <form
                                    onSubmit={saveNote}
                                    className="student-edit-form"
                                >

                                    <h3>Edit Note</h3>

                                    <label>Title</label>

                                    <input
                                        type="text"
                                        name="title"
                                        value={editForm.title}
                                        onChange={handleEditChange}
                                        required
                                    />

                                    <label>Semester</label>

                                    <input
                                        type="number"
                                        name="semester"
                                        min="1"
                                        max="8"
                                        value={editForm.semester}
                                        onChange={handleEditChange}
                                        required
                                    />

                                    <label>Subject</label>

                                    <input
                                        type="text"
                                        name="subject"
                                        value={editForm.subject}
                                        onChange={handleEditChange}
                                        required
                                    />

                                    <label>Unit</label>

                                    <input
                                        type="number"
                                        name="unit"
                                        min="1"
                                        value={editForm.unit}
                                        onChange={handleEditChange}
                                        required
                                    />

                                    <label>Description</label>

                                    <textarea
                                        name="description"
                                        value={editForm.description}
                                        onChange={handleEditChange}
                                    />

                                    <button
                                        type="submit"
                                        disabled={saving}
                                    >
                                        {saving
                                            ? 'Saving...'
                                            : 'Save Changes'}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setEditingId(null)}
                                        disabled={saving}
                                    >
                                        Cancel
                                    </button>

                                </form>

                            ) : (

                                <>

                                    {/* Note details */}
                                    <h2>{note.title}</h2>

                                    <p>
                                        <strong>Subject:</strong>{' '}
                                        {note.subject}
                                    </p>

                                    <p>
                                        <strong>Unit:</strong>{' '}
                                        {note.unit}
                                    </p>

                                    <p>
                                        <strong>Description:</strong>{' '}
                                        {note.description || 'No description'}
                                    </p>

                                    {/* PDF */}
                                    {note.file?.filename && (

                                        <div className="student-pdf">

                                            <p>
                                                <strong>PDF:</strong>{' '}
                                                {note.file.originalName}
                                            </p>

                                            <a
                                                href={`http://localhost:5000/${note.file.path}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                View PDF
                                            </a>

                                        </div>

                                    )}

                                    <p className="student-date">
                                        Submitted:{' '}
                                        {new Date(
                                            note.createdAt
                                        ).toLocaleDateString()}
                                    </p>

                                    {/* Actions */}
                                    <div className="student-actions">

                                        {note.status !== 'approved' && (

                                            <button
                                                type="button"
                                                onClick={() => startEditing(note)}
                                            >
                                                Edit
                                            </button>

                                        )}

                                        <button
                                            type="button"
                                            disabled={deletingId === note._id}
                                            onClick={() => deleteNote(note._id)}
                                        >
                                            {deletingId === note._id
                                                ? 'Deleting...'
                                                : 'Delete'}
                                        </button>

                                    </div>

                                </>

                            )}

                        </div>

                    ))

                )}

            </div>

        </div>
    );
}

export default StudentDashboard;
