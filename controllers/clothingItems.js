const Item = require("../models/clothingItem");
const createError = require("../utils/createError");

const { OK, FORBIDDEN } = require("../utils/config");

const getItems = (req, res, next) => {
  Item.find({})
    .then((items) => res.send(items))
    .catch(next);
};

const createItem = (req, res, next) => {
  const { name, weather, imageUrl } = req.body;
  return Item.create({
    name,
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
        throw createError(FORBIDDEN, "Not authorized to delete this item");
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
