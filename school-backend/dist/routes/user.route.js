"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
// Test route: GET /users
router.get("/", (req, res) => {
    res.json({ message: "User route OK" });
});
exports.default = router;
//# sourceMappingURL=user.route.js.map