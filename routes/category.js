'use strict'
var express = require('express'),
    router = express.Router(),
    picture = require('./picture'),
    Category = require('../models/category.js'),
    Brand = require('../models/brand.js'),
    Page = require('../models/page.js');
function checkRootLogin(req, res, next) {
    if (!req.session.employee) {
        return res.send({ "error": 400, "message": "未登录！" });
    }
    next();
}
router.get("/queryTopCategory", function (req, res) {
    Category.queryTopCategory(function (err, data) {
        if (err) return res.send({ "error": 403, "message": "数据库异常！" });

        var obj={
             total:data.length,
             rows:data
        }
        res.send(obj);
    })
});

router.get("/querySecondCategory", function (req, res) {
    Category.querySecondCategory(req.query.id, function (err, data) {
        if (err) return res.send({ "error": 403, "message": "数据库异常！" });
        var obj={
            total:data.length,
            rows:data
        }
        res.send(obj);
    })
});

router.post("/addTopCategory", checkRootLogin)
router.post("/addTopCategory", function (req, res) {
    console.log(req.body.categoryName);
    var category = new Category({
        categoryName: req.body.categoryName ? req.body.categoryName : '',
    })
    Category.addTopCategory(category, function (err, data) {
        console.log(err);
        if (err) return res.send({ "error": 403, "message": "数据库异常！" });
        res.send({ "success": true });
    })
});
router.post("/updateTopCategory", checkRootLogin);
router.post("/updateTopCategory", function (req, res) {
    var category = new Category({
        id: req.body.id ? req.body.id : '',
        categoryName: req.body.categoryName ? req.body.categoryName : '',
        isDelete: req.body.isDelete ? req.body.isDelete : ''
    })
    Category.updateTopCategory(category, function (err, data) {
        if (err) return res.send({ "error": 403, "message": "数据库异常！" });
        res.send({ "success": true });
    })
});
router.get("/queryTopCategoryPaging", checkRootLogin);
router.get("/queryTopCategoryPaging", function (req, res) {
    var page = new Page({
        page: req.query.page ? parseInt(req.query.page) : 0,
        size: req.query.pageSize ? parseInt(req.query.pageSize) : 10,
    })
    Category.queryTopCategoryPaging(page, function (err, data) {
        console.log(err);
        if (err) return res.send({ "error": 403, "message": "数据库异常！" });
        Category.countTopCategory(function (err, result) {
            if (err) return res.send({ "error": 403, "message": "数据库异常！" });
            page.total = result.count;
            page.rows = data;
            res.send(page);
        })
    })
});
router.post("/addSecondCategoryPic", checkRootLogin)
router.post("/addSecondCategoryPic", picture("brand"));
router.post("/addSecondCategory", checkRootLogin)
router.post("/addSecondCategory", function (req, res) {

    var brand = new Brand({
        brandName: req.body.brandName ? req.body.brandName : '',
        categoryId: req.body.categoryId ? parseInt(req.body.categoryId) : '',
        isDelete: req.body.isDelete ? parseInt(req.body.isDelete) : '',
        hot: req.body.hot ? parseInt(req.body.hot) : '',
        brandLogo: req.body.brandLogo ? req.body.brandLogo : ''
    })
    Brand.addSecondCategory(brand, function (err, data) {
        if (err) return res.send({ "error": 403, "message": "数据库异常！" });
        res.send({ "success": true });

    });
});
router.post("/updateSecondCategory", checkRootLogin)
router.post("/updateSecondCategory", function (req, res) {
    var brand = new Brand({
        id: fields.id ? fields.id : '',
        brandName: req.body.brandName ? req.body.brandName : '',
        categoryId: req.body.categoryId ? parseInt(req.body.categoryId) : '',
        isDelete: req.body.isDelete ? parseInt(req.body.isDelete) : '',
        hot: req.body.hot ? parseInt(req.body.hot) : '',
        brandLogo: req.body.brandLogo ? req.body.brandLogo : ''
    })
    Brand.updateSecondCategory(brand, function () {
        if (err) return res.send({ "error": 403, "message": "数据库异常！" });
        res.send({ "success": true });
    })


});
router.get("/querySecondCategoryPaging", function (req, res) {
    var page = new Page({
        page: req.query.page ? parseInt(req.query.page) : 0,
        size: req.query.pageSize ? parseInt(req.query.pageSize) : 10,
    })
    Category.querySecondCategoryPaging(page, function (err, data) {
        if (err) return res.send({ "error": 403, "message": "数据库异常！" });
        Category.countSecondCategory(function (err, result) {
            if (err) return res.send({ "error": 403, "message": "数据库异常！" });
            page.total = result.count;
            page.rows = data;
            console.log(page);
            res.send(page);
        })
    })
});
module.exports = router;