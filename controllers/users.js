const validator = require("validator");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user");
const { JWT_SECRET } = require("../utils/config");
const { OK, CREATED, BADREQUEST } = require("../utils/config");

const createUser = (req, res, next) => {
  const { name, avatar, email, password } = req.body;
  if (!name || !avatar || !email || !password) {
    return res.status(BADREQUEST).send({ message: "Missing user information" });
  }

  if (typeof name !== "string") {
    return res.status(BADREQUEST).send({ message: "Name must be a string" });
  }
  const trimmedName = name.trim();
  const nameOptions = User.schema.path("name").options;
  const nameMin = nameOptions.minlength || 0;
  const nameMax = nameOptions.maxlength || Infinity;
  if (trimmedName.length < nameMin || trimmedName.length > nameMax) {
    return res.status(BADREQUEST).send({
      message: `Name must be between ${nameMin} and ${nameMax} characters`,
    });
  }

  if (!validator.isURL(avatar)) {
    return res
      .status(BADREQUEST)
      .send({ message: "Avatar must be a valid URL" });
  }
  if (!validator.isEmail(email)) {
    return res.status(BADREQUEST).send({ message: "Email not valid" });
  }

  const pwdMin = User.schema.path("password").options.minlength || 0;
  if (password.length < pwdMin) {
    return res
      .status(BADREQUEST)
      .send({ message: `Password must be at least ${pwdMin} characters` });
  }

  return bcrypt
    .hash(password, 10)
    .then((hash) =>
      User.create({ name: trimmedName, avatar, email, password: hash })
    )
    .then((user) => {
      const userNoPassword = user.toObject();
      delete userNoPassword.password;
      return res.status(CREATED).send(userNoPassword);
    })
    .catch(next);
};

const getCurrentUser = (req, res, next) => {
  const { _id } = req.user;
  User.findById(_id)
    .orFail()
    .then((user) => res.status(OK).send(user))
    .catch(next);
};

const login = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res
      .status(BADREQUEST)
      .send({ message: "Missing Email or Password" });
  }

  return User.findUserByCredentials(email, password)
    .then((user) => {
      const token = jwt.sign({ _id: user._id }, JWT_SECRET, {
        expiresIn: "7d",
      });
      return res.status(OK).send({ token });
    })
    .catch(next);
};

const updateUser = (req, res, next) => {
  const { name, avatar } = req.body;
  const { _id } = req.user;

  const updates = {};

  if (name !== undefined) {
    if (typeof name !== "string") {
      return res.status(BADREQUEST).send({ message: "Name must be a string" });
    }
    const trimmedName = name.trim();
    const nameOptions = User.schema.path("name").options;
    const nameMin = nameOptions.minlength || 0;
    const nameMax = nameOptions.maxlength || Infinity;
    if (trimmedName.length < nameMin || trimmedName.length > nameMax) {
      return res.status(BADREQUEST).send({
        message: `Name must be between ${nameMin} and ${nameMax} characters`,
      });
    }
    updates.name = trimmedName;
  }

  if (avatar !== undefined) {
    if (!validator.isURL(avatar)) {
      return res
        .status(BADREQUEST)
        .send({ message: "Avatar must be a valid URL" });
    }
    updates.avatar = avatar;
  }

  return User.findByIdAndUpdate(_id, updates, {
    new: true,
    runValidators: true,
  })
    .orFail()
    .then((user) => res.status(OK).send(user))
    .catch(next);
};

module.exports = { createUser, getCurrentUser, login, updateUser };
