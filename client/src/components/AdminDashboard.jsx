
import { useEffect, useState } from 'react';
import './AdminDashboard.css';

function AdminDashboard() {
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [updatingId, setUpdatingId] = useState(null);

    // Fetch all notes for the admin
    const fetchNotes = async () => {
        try {
            const response = await fetch(
                'http://localhost:5000/api/notes/admin/all',
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('token')}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Unable to load notes.'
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

    // Load notes when the dashboard opens
    useEffect(() => {
    let ignore = false;

    const loadNotes = async () => {
        try {
            const response = await fetch(
                'http://localhost:5000/api/notes/admin/all',
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('token')}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to load notes.');
            }

            if (!ignore) {
                setNotes(data.notes);
                setError('');
            }

        } catch (err) {
            if (!ignore) {
                setError(err.message);
            }
        } finally {
            if (!ignore) {
                setLoading(false);
            }
        }
    };

    loadNotes();

    return () => {
        ignore = true;
    };
}, []);

    // Approve or reject a note
    const updateStatus = async (noteId, action) => {
        try {
            setUpdatingId(noteId);
            setMessage('');
            setError('');

            const response = await fetch(
                `http://localhost:5000/api/notes/admin/${noteId}/${action}`,
                {
                    method: 'PATCH',
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('token')}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Unable to update note.'
                );
            }

            setMessage(data.message);

            // Update the note immediately in the dashboard
            setNotes((previousNotes) =>
                previousNotes.map((note) =>
                    note._id === noteId
                        ? { ...note, status: action === 'approve' ? 'approved' : 'rejected' }
                        : note
                )
            );

        } catch (err) {
            setError(err.message);
        } finally {
            setUpdatingId(null);
        }
    };

    const pendingCount = notes.filter(
        (note) => note.status === 'pending'
    ).length;

    const approvedCount = notes.filter(
        (note) => note.status === 'approved'
    ).length;

    const rejectedCount = notes.filter(
        (note) => note.status === 'rejected'
    ).length;

    if (loading) {
        return (
            <p className="admin-loading">
                Loading submissions...
            </p>
        );
    }

    return (
        <div className="admin-dashboard">

            {/* Dashboard Header */}
            <div className="admin-header">
                <div>
                    <p className="admin-tag">ADMIN PANEL</p>
                    <h1>Note Approval Dashboard</h1>
                    <p>
                        Review student submissions before publishing.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => {
                        setLoading(true);
                        fetchNotes();
                    }}
                >
                    Refresh
                </button>
            </div>

            {/* Messages */}
            {message && (
                <p className="admin-success">{message}</p>
            )}

            {error && (
                <p className="admin-error">{error}</p>
            )}

            {/* Dashboard Statistics */}
            <div className="admin-summary">

                <div>
                    <h2>{notes.length}</h2>
                    <p>Total Submissions</p>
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

            {/* Submitted Notes */}
            <div className="admin-notes">

                {notes.length === 0 ? (
                    <p>No submissions found.</p>
                ) : (
                    notes.map((note) => (

                        <div
                            className="admin-note-card"
                            key={note._id}
                        >

                            <div className="admin-note-top">

                                <span
                                    className={`status-badge ${note.status}`}
                                >
                                    {note.status}
                                </span>

                                <span>
                                    Semester {note.semester}
                                </span>

                            </div>

                            <h2>{note.title}</h2>

                            <p>
                                <strong>Subject:</strong> {note.subject}
                            </p>

                            <p>
                                <strong>Unit:</strong> {note.unit}
                            </p>

                            <p>
                                <strong>Description:</strong>{' '}
                                {note.description || 'No description'}
                            </p>

                            {note.file?.filename && (
    <div className="admin-pdf-preview">
        <p>
            <strong>Attached document:</strong>{' '}
            {note.file.originalName}
        </p>

        <a
            href={`http://localhost:5000/${note.file.path}`}
            target="_blank"
            rel="noopener noreferrer"
        >
            Open submitted PDF
        </a>

        <details>
            <summary>Review PDF</summary>

            <iframe
                src={`http://localhost:5000/${note.file.path}#toolbar=1`}
                title={`Review ${note.title}`}
                width="100%"
                height="400px"
            />
        </details>
    </div>
)}

                            <p>
                                <strong>Uploaded by:</strong>{' '}
                                {note.uploadedBy?.name || 'Unknown uploader'}
                            </p>

                            {!note.uploadedBy && (
                                <p className="admin-error">
                                    Uploader identity is unavailable. Review this submission carefully.
                                </p>
                            )}

                            {/* Approval Actions */}
                            {note.status === 'pending' && (

                                <div className="admin-actions">

                                    <button
                                        type="button"
                                        className="approve-button"
                                        disabled={updatingId === note._id}
                                        onClick={() =>
                                            updateStatus(note._id, 'approve')
                                        }
                                    >
                                        {updatingId === note._id
                                            ? 'Please wait...'
                                            : 'Approve'}
                                    </button>

                                    <button
                                        type="button"
                                        className="reject-button"
                                        disabled={updatingId === note._id}
                                        onClick={() =>
                                            updateStatus(note._id, 'reject')
                                        }
                                    >
                                        {updatingId === note._id
                                            ? 'Please wait...'
                                            : 'Reject'}
                                    </button>

                                </div>

                            )}

                        </div>

                    ))
                )}

            </div>

        </div>
    );
}

export default AdminDashboard;
