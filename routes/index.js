const router = require("express").Router();

const userRouter = require("./users");
const itemRouter = require("./clothingItems");

const { createUser, login } = require("../controllers/users");
const createError = require("../utils/createError");
const { NOTFOUND } = require("../utils/config");

router.use("/users", userRouter);
router.use("/items", itemRouter);

router.post("/signin", login);
router.post("/signup", createUser);

router.use((req, res, next) =>
  next(createError(NOTFOUND, "Requested resource not found"))
);

module.exports = router;
