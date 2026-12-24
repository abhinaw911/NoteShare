
import express from 'express';
import Note from '../models/Note.js';
import protect from '../middleware/authMiddleware.js';
import adminOnly from '../middleware/adminMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const deleteNoteFile = async (filePath) => {
    if (!filePath) return;

    const uploadsDirectory = path.resolve(__dirname, '../uploads');
    const absolutePath = path.resolve(__dirname, '..', filePath);

    // Prevent deletion outside the uploads directory
    if (!absolutePath.startsWith(uploadsDirectory + path.sep)) {
        throw new Error('Invalid upload file path.');
    }

    await fs.unlink(absolutePath).catch((error) => {
        if (error.code !== 'ENOENT') {
            throw error;
        }
    });
};
const router = express.Router();

// Create a note with an optional PDF attachment
router.post(
    '/',
    protect,
    upload.single('pdf'),
    async (req, res) => {
        try {
            const {
                title,
                semester,
                subject,
                unit,
                description
            } = req.body;

            // Validate required fields
            if (!title || !semester || !subject || !unit) {
                return res.status(400).json({
                    success: false,
                    message: 'Title, semester, subject and unit are required.'
                });
            }

            // Prepare note data
            const noteData = {
                title,
                semester: Number(semester),
                subject,
                unit: Number(unit),
                description: description || '',
                uploadedBy: req.user.id
            };

            // Attach PDF information if a file was uploaded
            if (req.file) {
                noteData.file = {
                    filename: req.file.filename,
                    originalName: req.file.originalname,
                    path: `uploads/${req.file.filename}`,
                    mimetype: req.file.mimetype,
                    size: req.file.size
                };
            }

            const newNote = await Note.create(noteData);

            res.status(201).json({
                success: true,
                message: 'Note submitted successfully! Waiting for admin approval.',
                note: newNote
            });

        } catch (error) {
            // Remove uploaded file if database creation fails
            if (req.file) {
                const fs = await import('fs/promises');
                const path = await import('path');
                const { fileURLToPath } = await import('url');

                const currentDir = path.dirname(
                    fileURLToPath(import.meta.url)
                );

                await fs.unlink(
                    path.join(currentDir, '..', req.file.path)
                ).catch(() => {});
            }

            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }
);


// Get notes
router.get('/', async (req, res) => {
    try {
        const notes = await Note.find({ status: 'approved' })
            .populate('uploadedBy', 'name email')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: notes.length,
            notes
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Get notes uploaded by the logged-in student
router.get('/my', protect, async (req, res) => {
    try {
        const notes = await Note.find({
            uploadedBy: req.user.id
        })
            .populate('uploadedBy', 'name email')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: notes.length,
            notes
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Admin: Get all notes, including pending and rejected
router.get('/admin/all', protect, adminOnly, async (req, res) => {
    try {
        const notes = await Note.find()
            .populate('uploadedBy', 'name email')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: notes.length,
            notes
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// Update an existing note

// Student: Update their own pending or rejected note
router.patch('/:id', protect, async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);

        if (!note) {
            return res.status(404).json({
                success: false,
                message: 'Note not found.'
            });
        }

        if (note.uploadedBy?.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'You cannot edit another student’s note.'
            });
        }

        if (note.status === 'approved') {
            return res.status(403).json({
                success: false,
                message: 'Approved notes cannot be edited.'
            });
        }

        const allowedFields = [
            'title',
            'semester',
            'subject',
            'unit',
            'description'
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                note[field] = req.body[field];
            }
        });

        // Re-submit for admin approval after editing
        note.status = 'pending';

        await note.save();

        res.status(200).json({
            success: true,
            message: 'Note updated successfully and sent for approval!',
            note
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});


// Delete an existing note

router.delete('/:id', protect, async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);

        if (!note) {
            return res.status(404).json({
                success: false,
                message: 'Note not found.'
            });
        }

        if (note.uploadedBy?.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'You cannot delete another student’s note.'
            });
        }

        const filePath = note.file?.path;

        await note.deleteOne();

        // Delete the associated PDF, if one exists
        try {
            await deleteNoteFile(filePath);
        } catch (fileError) {
            console.error('PDF deletion failed:', fileError.message);
        }

        res.status(200).json({
            success: true,
            message: 'Note deleted successfully!'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Admin: Approve a note
router.patch('/admin/:id/approve', protect, adminOnly, async (req, res) => {
    try {
        const note = await Note.findByIdAndUpdate(
            req.params.id,
            {
                $set: {
                    status: 'approved'
                }
            },
            {
                new: true
            }
        ).populate('uploadedBy', 'name email');

        if (!note) {
            return res.status(404).json({
                success: false,
                message: 'Note not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Note approved successfully!',
            note
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Admin: Reject a note
router.patch('/admin/:id/reject', protect, adminOnly, async (req, res) => {
    try {
        const note = await Note.findByIdAndUpdate(
            req.params.id,
            {
                $set: {
                    status: 'rejected'
                }
            },
            {
                new: true
            }
        ).populate('uploadedBy', 'name email');

        if (!note) {
            return res.status(404).json({
                success: false,
                message: 'Note not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Note rejected successfully!',
            note
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});
export default router;
