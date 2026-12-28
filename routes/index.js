const router = require("express").Router();

const userRouter = require("./users");
const itemRouter = require("./clothingItems");

const { createUser, login } = require("../controllers/users");
const {
  validateUserInfoBody,
  validateLogin,
} = require("../middlewares/validation");
const createError = require("../utils/createError");
const { NOTFOUND } = require("../utils/config");

router.use("/users", userRouter);
router.use("/items", itemRouter);

router.post("/signin", validateLogin, login);
router.post("/signup", validateUserInfoBody, createUser);

router.use((req, res, next) =>
  next(createError(NOTFOUND, "Requested resource not found"))
);

module.exports = router;
