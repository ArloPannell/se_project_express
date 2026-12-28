const validator = require("validator");
const Item = require("../models/clothingItem");

const { OK, FORBIDDEN, BADREQUEST } = require("../utils/config");

const getItems = (req, res, next) => {
  Item.find({})
    .then((items) => res.send(items))
    .catch(next);
};

const createItem = (req, res, next) => {
  const { name, weather, imageUrl } = req.body;
  if (!name || !weather || !imageUrl) {
    return res.status(BADREQUEST).send({ message: "Missing Item Information" });
  }

  if (typeof name !== "string") {
    return res.status(BADREQUEST).send({ message: "Name must be a string" });
  }
  const trimmedName = name.trim();
  const nameOptions = Item.schema.path("name").options;
  const min = nameOptions.minlength || 0;
  const max = nameOptions.maxlength || Infinity;
  if (trimmedName.length < min || trimmedName.length > max) {
    return res
      .status(BADREQUEST)
      .send({ message: `Name must be between ${min} and ${max} characters` });
  }

  if (!validator.isURL(imageUrl)) {
    return res.status(BADREQUEST).send({ message: "URL not valid" });
  }
  return Item.create({
    name: trimmedName,
    weather,
    imageUrl,
    owner: req.user._id,
  })
    .then((item) => res.status(OK).send(item))
    .catch(next);
};

const deleteItem = (req, res, next) => {
  const { itemID } = req.params;
  const { _id: reqOwner } = req.user;

  Item.findById(itemID)
    .orFail()
    .then((item) => {
      const ownerId = item.owner && item.owner.toString();
      if (ownerId !== reqOwner) {
        const err = new Error("Not authorized to delete this item");
        err.statusCode = FORBIDDEN;
        throw err;
      }
      return Item.findByIdAndDelete(itemID).orFail();
    })
    .then((deleted) => res.status(OK).send(deleted))
    .catch(next);
};

const likeItem = (req, res, next) => {
  Item.findByIdAndUpdate(
    req.params.itemID,
    { $addToSet: { likes: req.user._id } },
    { new: true }
  )
    .orFail()
    .then((item) => res.status(OK).send(item))
    .catch(next);
};

const deleteLike = (req, res, next) => {
  Item.findByIdAndUpdate(
    req.params.itemID,
    { $pull: { likes: req.user._id } },
    { new: true }
  )
    .orFail()
    .then((item) => res.status(OK).send(item))
    .catch(next);
};

module.exports = { getItems, createItem, deleteItem, likeItem, deleteLike };
