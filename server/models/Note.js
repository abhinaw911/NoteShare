
import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        semester: {
            type: Number,
            required: true,
            min: 1,
            max: 8
        },

        subject: {
            type: String,
            required: true,
            trim: true
        },

        unit: {
            type: Number,
            required: true,
            min: 1
        },

        description: {
            type: String,
            default: ''
        },

        file: {
            filename: {
                type: String,
                default: ''
            },

            originalName: {
                type: String,
                default: ''
            },

            path: {
                type: String,
                default: ''
            },

            mimetype: {
                type: String,
                default: ''
            },

            size: {
                type: Number,
                default: 0
            }
        },

        status: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'pending'
        }
    },
    {
        timestamps: true
    }
);

const Note = mongoose.model('Note', noteSchema);

export default Note;
