'use strict';

const express = require('express');
const {IncomingForm} = require('formidable');
const fs = require('node:fs');
const path = require('node:path');
const router = express.Router();

router.post('/files', function (req, res) {
    const uploadDir = path.join(__dirname, '..', 'public', 'files');
    const fail = (status = 500) => res.status(status).json({error: 403, message: '文件保存异常！'});
    fs.mkdir(uploadDir, {recursive: true}, err => {
        if (err) return fail();
        const form = new IncomingForm({
            uploadDir,
            maxFiles: 1,
            maxFileSize: 2 * 1024 * 1024,
            filter: part => part.name === 'filename' && Boolean(part.originalFilename)
        });
        form.parse(req, (error, fields, files) => {
            const file = !error && files.filename && files.filename[0];
            if (!file) return fail(error ? error.httpCode : 400);
            const name = path.win32.basename(file.originalFilename);
            if (!name || name === '.' || name === '..') return fail(400);
            fs.rename(file.filepath, path.join(uploadDir, name), renameError => {
                if (renameError) return fail();
                res.json({success: 'true'});
            });
        });
    });
});

module.exports = router;
