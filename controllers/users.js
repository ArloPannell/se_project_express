const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user");
const { JWT_SECRET } = require("../utils/config");
const { OK, CREATED } = require("../utils/config");

const createUser = (req, res, next) => {
  const { name, avatar, email, password } = req.body;
  return bcrypt
    .hash(password, 10)
    .then((hash) => User.create({ name, avatar, email, password: hash }))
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
    updates.name = name;
  }
  if (avatar !== undefined) {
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
