
import multer from 'multer';
import path from 'path';
import crypto from 'crypto';

// Configure where uploaded files will be stored
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },

    filename: (req, file, cb) => {
        const uniqueName =
            crypto.randomUUID() + path.extname(file.originalname).toLowerCase();

        cb(null, uniqueName);
    }
});

// Validate uploaded files
const fileFilter = (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (
        file.mimetype === 'application/pdf' &&
        extension === '.pdf'
    ) {
        cb(null, true);
    } else {
        cb(new Error('Only PDF files are allowed.'));
    }
};

// Configure Multer
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024
    }
});

export default upload;
