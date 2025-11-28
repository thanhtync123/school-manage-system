import { Router } from "express";
const router = Router();
// Test route: GET /users
router.get("/", (req, res) => {
    res.json({ message: "User route OK" });
});
export default router;
//# sourceMappingURL=user.route.js.map