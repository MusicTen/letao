'use strict';

const {randomUUID} = require('node:crypto');
const path = require('node:path');
const {IncomingForm} = require('formidable');

module.exports = function picture(kind) {
    const product = kind === 'product';
    const maxFiles = product ? 3 : 1;
    const maxFileSize = 2 * 1024 * 1024;
    const fields = product ? ['pic1', 'pic2', 'pic3'] : ['pic1'];
    const url = '/upload/' + kind + '/';

    return function (req, res) {
        const form = new IncomingForm({
            uploadDir: path.join(__dirname, '..', 'public', 'upload', kind),
            maxFiles,
            maxFileSize,
            maxTotalFileSize: maxFileSize * maxFiles,
            keepExtensions: true,
            filter: part => fields.includes(part.name) &&
                /\.(?:jpe?g|png|gif|webp|avif|bmp|heic|tiff?)$/i.test(part.originalFilename),
            filename: (name, ext) => randomUUID() + ext
        });
        form.parse(req, (err, fieldsData, files) => {
            if (err) {
                const status = err.httpCode || 500;
                const message = status === 413 ? '图片不能超过 2 MB' : '图片保存异常！';
                return res.status(status).json({error: 403, message});
            }
            const pictures = fields.flatMap(field => files[field] || []).map(file => ({
                picName: file.newFilename,
                picAddr: url + file.newFilename
            }));
            if (!pictures.length) return res.status(400).json({error: 403, message: '请上传支持的图片格式'});
            if (!product) return res.send({picAddr: pictures[0].picAddr});

            // The existing clients submit one photo at a time and read the top-level fields.
            if (pictures.length === 1) return res.send(pictures[0]);
            res.send({...pictures[0], pictures});
        });
    };
};
