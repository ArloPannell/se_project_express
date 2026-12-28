const router = require("express").Router();
const {
  getItems,
  createItem,
  deleteItem,
  likeItem,
  deleteLike,
} = require("../controllers/clothingItems");
const auth = require("../middlewares/auth");
const {
  validateCardBody,
  validateItemId,
} = require("../middlewares/validation");

router.get("/", getItems);

router.post("/", auth, validateCardBody, createItem);

router.delete("/:itemID", auth, validateItemId, deleteItem);

router.put("/:itemID/likes", auth, validateItemId, likeItem);

router.delete("/:itemID/likes", auth, validateItemId, deleteLike);

module.exports = router;
