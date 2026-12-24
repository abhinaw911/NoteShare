
import { useEffect, useState } from 'react';
import './App.css';

import Auth from './components/Auth';
import AdminDashboard from './components/AdminDashboard';
import StudentDashboard from './components/StudentDashboard';

function App() {

    // Authentication state
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem('user');

        try {
            return savedUser ? JSON.parse(savedUser) : null;
        } catch {
            return null;
        }
    });

    // Notes and loading states
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);

    // Filter states
    const [selectedSemester, setSelectedSemester] = useState('');
    const [selectedSubject, setSelectedSubject] = useState('');
    const [selectedUnit, setSelectedUnit] = useState('');
    const [searchQuery, setSearchQuery] = useState('');

    // Note submission form states
    const [title, setTitle] = useState('');
    const [semester, setSemester] = useState('');
    const [subject, setSubject] = useState('');
    const [unit, setUnit] = useState('');
    const [description, setDescription] = useState('');
    const [pdf, setPdf] = useState(null);

    // Messages
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    // Fetch approved notes
    useEffect(() => {
        let ignore = false;

        const loadNotes = async () => {
            try {
                const response = await fetch(
                    'http://localhost:5000/api/notes'
                );

                if (!response.ok) {
                    throw new Error('Failed to fetch notes.');
                }

                const data = await response.json();

                if (!ignore) {
                    setNotes(data.notes);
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

    // Get available subjects
    const availableSubjects = [
        ...new Set(
            notes
                .filter(
                    (note) =>
                        !selectedSemester ||
                        Number(note.semester) === Number(selectedSemester)
                )
                .map((note) => note.subject)
        )
    ];

    // Get available units
    const availableUnits = [
        ...new Set(
            notes
                .filter((note) => {
                    const semesterMatches =
                        !selectedSemester ||
                        Number(note.semester) === Number(selectedSemester);

                    const subjectMatches =
                        !selectedSubject ||
                        note.subject === selectedSubject;

                    return semesterMatches && subjectMatches;
                })
                .map((note) => note.unit)
                .filter((unit) => unit !== undefined && unit !== null)
        )
    ].sort((a, b) => Number(a) - Number(b));

    // Search and filter notes
    const filteredNotes = notes.filter((note) => {
        const query = searchQuery.trim().toLowerCase();

        const matchesSearch =
            note.title?.toLowerCase().includes(query) ||
            note.subject?.toLowerCase().includes(query) ||
            note.description?.toLowerCase().includes(query);

        const matchesSemester =
            selectedSemester === '' ||
            String(note.semester) === selectedSemester;

        const matchesSubject =
            selectedSubject === '' ||
            note.subject === selectedSubject;

        const matchesUnit =
            selectedUnit === '' ||
            String(note.unit) === selectedUnit;

        return (
            matchesSearch &&
            matchesSemester &&
            matchesSubject &&
            matchesUnit
        );
    });

    // Submit a new note
    const handleSubmit = async (event) => {
        event.preventDefault();

        setMessage('');
        setError('');

        try {
            const formData = new FormData();

            formData.append('title', title);
            formData.append('semester', semester);
            formData.append('subject', subject);
            formData.append('unit', unit);
            formData.append('description', description);

            if (pdf) {
                formData.append('pdf', pdf);
            }

            const response = await fetch(
                'http://localhost:5000/api/notes',
                {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('token')}`
                    },
                    body: formData
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Failed to submit note.'
                );
            }

            setMessage(data.message);

            // Reset submission form
            setTitle('');
            setSemester('');
            setSubject('');
            setUnit('');
            setDescription('');
            setPdf(null);

            event.target.reset();

            // Refresh approved notes
            const notesResponse = await fetch(
                'http://localhost:5000/api/notes'
            );

            const notesData = await notesResponse.json();

            if (notesResponse.ok) {
                setNotes(notesData.notes);
            }

        } catch (err) {
            setError(err.message);
        }
    };

    // Show authentication page if user is logged out
    if (!user) {
        return <Auth onAuthSuccess={setUser} />;
    }

    return (
        <div className="app">

            {/* =================================
                NAVIGATION BAR
            ================================= */}

            <nav className="navbar">

                <h2 className="logo">NoteShare.</h2>

                <div className="nav-links">

                    <a href="#home">Home</a>

                    <a href="#submit">Submit Notes</a>

                    <a href="#notes">Explore Notes</a>

                    {user.role === 'student' && (
                        <a href="#student-dashboard">
                            My Dashboard
                        </a>
                    )}

                    {user.role === 'admin' && (
                        <a href="#admin">
                            Admin Dashboard
                        </a>
                    )}

                </div>

                <div className="user-actions">

                    <span>Hi, {user.name}</span>

                    <button
                        type="button"
                        onClick={() => {
                            localStorage.removeItem('token');
                            localStorage.removeItem('user');
                            setUser(null);
                        }}
                    >
                        Logout
                    </button>

                </div>

            </nav>


            <main>

                {/* =================================
                    HERO SECTION
                ================================= */}

                <section className="hero" id="home">

                    <p className="tagline">
                        YOUR ACADEMIC COMPANION
                    </p>

                    <h1>
                        Learn Better.
                        <br />
                        <span>Share Knowledge.</span>
                    </h1>

                    <p>
                        A platform where students can share academic notes,
                        discover study resources and learn together.
                    </p>

                    <a href="#notes" className="explore-button">
                        Explore Notes
                    </a>

                </section>


                {/* =================================
                    NOTE SUBMISSION SECTION
                ================================= */}

                <section className="submit-section" id="submit">

                    <div className="section-heading">

                        <p className="tagline">
                            CONTRIBUTE TO THE COMMUNITY
                        </p>

                        <h2>Share Your Notes</h2>

                        <p>
                            Help other students learn by sharing your resources.
                        </p>

                    </div>

                    <form
                        className="note-form"
                        onSubmit={handleSubmit}
                    >

                        <label>Note Title</label>

                        <input
                            type="text"
                            value={title}
                            onChange={(event) => setTitle(event.target.value)}
                            placeholder="e.g. DBMS Unit 1 Notes"
                            required
                        />


                        <label>Semester</label>

                        <select
                            value={semester}
                            onChange={(event) => setSemester(event.target.value)}
                            required
                        >

                            <option value="">Select Semester</option>

                            {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                                <option key={sem} value={sem}>
                                    Semester {sem}
                                </option>
                            ))}

                        </select>


                        <label>Subject</label>

                        <input
                            type="text"
                            value={subject}
                            onChange={(event) => setSubject(event.target.value)}
                            placeholder="e.g. Database Management Systems"
                            required
                        />


                        <label>Unit</label>

                        <input
                            type="number"
                            min="1"
                            value={unit}
                            onChange={(event) => setUnit(event.target.value)}
                            placeholder="Enter unit number"
                            required
                        />


                        <label>Description</label>

                        <textarea
                            value={description}
                            onChange={(event) => setDescription(event.target.value)}
                            placeholder="Briefly describe your notes..."
                            rows="4"
                        />


                        {/* PDF UPLOAD */}

                        <div className="form-group">

                            <label htmlFor="pdf">
                                Upload Notes (PDF)
                            </label>

                            <input
                                id="pdf"
                                type="file"
                                accept=".pdf,application/pdf"
                                onChange={(event) => {
                                    const selectedFile =
                                        event.target.files[0];

                                    if (
                                        selectedFile &&
                                        selectedFile.size > 10 * 1024 * 1024
                                    ) {
                                        setError(
                                            'PDF size must not exceed 10 MB.'
                                        );

                                        event.target.value = '';
                                        setPdf(null);
                                        return;
                                    }

                                    setError('');
                                    setPdf(selectedFile || null);
                                }}
                            />

                            <small>
                                PDF only. Maximum file size: 10 MB.
                            </small>

                            {pdf && (
                                <p className="selected-file">
                                    Selected: {pdf.name}
                                </p>
                            )}

                        </div>


                        <button type="submit">
                            Submit Note
                        </button>


                        {message && (
                            <p className="success-message">
                                {message}
                            </p>
                        )}

                        {error && (
                            <p className="error-message">
                                {error}
                            </p>
                        )}

                    </form>

                </section>


                {/* =================================
                    EXPLORE NOTES SECTION
                ================================= */}

                <section className="notes-section" id="notes">

                    <div className="section-heading">

                        <p className="tagline">
                            STUDY RESOURCES
                        </p>

                        <h2>Explore Notes</h2>

                        <p>
                            Discover notes shared by the student community.
                        </p>

                    </div>


                    {/* SEARCH AND FILTERS */}

                    <div className="filter-container">

                        {/* Search */}

                        <div className="search-container">

                            <input
                                type="text"
                                placeholder="Search notes by title, subject or description..."
                                value={searchQuery}
                                onChange={(event) =>
                                    setSearchQuery(event.target.value)
                                }
                            />

                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => setSearchQuery('')}
                                >
                                    Clear Search
                                </button>
                            )}

                        </div>


                        {/* Semester Filter */}

                        <div className="filter-group">

                            <label>Filter by Semester</label>

                            <select
                                value={selectedSemester}
                                onChange={(event) => {
                                    setSelectedSemester(event.target.value);
                                    setSelectedSubject('');
                                    setSelectedUnit('');
                                }}
                            >

                                <option value="">All Semesters</option>

                                {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                                    <option key={sem} value={sem}>
                                        Semester {sem}
                                    </option>
                                ))}

                            </select>

                        </div>


                        {/* Subject Filter */}

                        <div className="filter-group">

                            <label>Filter by Subject</label>

                            <select
                                value={selectedSubject}
                                onChange={(event) => {
                                    setSelectedSubject(event.target.value);
                                    setSelectedUnit('');
                                }}
                            >

                                <option value="">All Subjects</option>

                                {availableSubjects.map((subjectName) => (
                                    <option
                                        key={subjectName}
                                        value={subjectName}
                                    >
                                        {subjectName}
                                    </option>
                                ))}

                            </select>

                        </div>


                        {/* Unit Filter */}

                        <div className="filter-group">

                            <label>Filter by Unit</label>

                            <select
                                value={selectedUnit}
                                onChange={(event) =>
                                    setSelectedUnit(event.target.value)
                                }
                            >

                                <option value="">All Units</option>

                                {availableUnits.map((unitNumber) => (
                                    <option
                                        key={unitNumber}
                                        value={unitNumber}
                                    >
                                        Unit {unitNumber}
                                    </option>
                                ))}

                            </select>

                        </div>

                    </div>


                    {/* CLEAR FILTERS BUTTON */}

                    <button
                        type="button"
                        className="clear-filters-button"
                        onClick={() => {
                            setSearchQuery('');
                            setSelectedSemester('');
                            setSelectedSubject('');
                            setSelectedUnit('');
                        }}
                    >
                        Clear Filters
                    </button>


                    {/* LOADING AND EMPTY STATES */}

                    {loading && (
                        <p>Loading notes...</p>
                    )}

                    {!loading && !error && filteredNotes.length === 0 && (
                        <p>No notes found for the selected filters.</p>
                    )}

                    {error && (
                        <p className="error-message">{error}</p>
                    )}


                    {/* NOTE CARDS */}

                    <div className="notes-grid">

                        {filteredNotes.map((note) => (

                            <article
                                className="note-card"
                                key={note._id}
                            >

                                <span className="subject-label">
                                    Semester {note.semester} • {note.subject}
                                </span>

                                <h3>{note.title}</h3>

                                <p>Unit {note.unit}</p>

                                <p>
                                    {note.description ||
                                        'No description provided.'}
                                </p>


                                {/* PDF INFORMATION AND PREVIEW */}

                                {note.file?.filename && (

                                    <div className="note-file">

                                        <div className="pdf-file-info">

                                            <span className="pdf-icon">
                                                📄
                                            </span>

                                            <div>

                                                <strong>
                                                    {note.file.originalName ||
                                                        'Study Notes.pdf'}
                                                </strong>

                                                <small>
                                                    {note.file.size
                                                        ? `${(
                                                            note.file.size /
                                                            (1024 * 1024)
                                                        ).toFixed(2)} MB`
                                                        : 'PDF Document'}
                                                </small>

                                            </div>

                                        </div>


                                        <div className="pdf-actions">

                                            <a
                                                href={`http://localhost:5000/${note.file.path}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                Open PDF
                                            </a>

                                            <a
                                                href={`http://localhost:5000/${note.file.path}`}
                                                download={
                                                    note.file.originalName ||
                                                    'notes.pdf'
                                                }
                                            >
                                                Download
                                            </a>

                                        </div>


                                        <details className="pdf-preview">

                                            <summary>
                                                Preview Notes
                                            </summary>

                                            <iframe
                                                src={`http://localhost:5000/${note.file.path}#toolbar=1`}
                                                title={`Preview of ${note.title}`}
                                                width="100%"
                                                height="500px"
                                            />

                                        </details>

                                    </div>

                                )}


                                <span className={`status ${note.status}`}>
                                    {note.status}
                                </span>

                            </article>

                        ))}

                    </div>

                </section>


                {/* =================================
                    STUDENT DASHBOARD
                    Visible only to students
                ================================= */}

                {user.role === 'student' && (

                    <section id="student-dashboard">

                        <StudentDashboard />

                    </section>

                )}


                {/* =================================
                    ADMIN DASHBOARD
                    Visible only to admins
                ================================= */}

                {user.role === 'admin' && (

                    <section id="admin">

                        <AdminDashboard />

                    </section>

                )}

            </main>


            {/* =================================
                FOOTER
            ================================= */}

            <footer>

                <h2>NoteShare.</h2>

                <p>
                    Making academic knowledge accessible to everyone.
                </p>

                <p>
                    © 2026 NoteShare. All rights reserved.
                </p>

            </footer>

        </div>
    );
}

export default App;
