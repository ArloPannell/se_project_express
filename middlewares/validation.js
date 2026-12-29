const { Joi, celebrate } = require("celebrate");
const validator = require("validator");

// One set of messages for every validator. Joi fills in the placeholders:
// {#label} = the field name (in quotes), {#limit} = the min/max/length value,
// {#valids} = the allowed values.
const messages = {
  "any.required": "The {#label} field is required",
  "string.empty": "The {#label} field must be filled in",
  "string.min": "The minimum length of the {#label} field is {#limit}",
  "string.max": "The maximum length of the {#label} field is {#limit}",
  "string.uri": "The {#label} field must be a valid URL",
  "string.email": "The {#label} field must be a valid email",
  "any.only": "The {#label} field must be one of {#valids}",
  "string.hex": "The {#label} must be a hexadecimal value",
  "string.length": "The {#label} must be {#limit} characters long",
};

const validate = (schema) => celebrate(schema, { messages });

const validateURL = (value, helpers) => {
  if (validator.isURL(value)) {
    return value;
  }
  return helpers.error("string.uri");
};

const validateEmail = (value, helpers) => {
  if (validator.isEmail(value)) {
    return value;
  }
  return helpers.error("string.email");
};

// Field rules shared between validators
const name = Joi.string().trim().min(2).max(30);
const url = Joi.string().custom(validateURL);
const email = Joi.string().required().custom(validateEmail);

module.exports.validateCardBody = validate({
  body: Joi.object().keys({
    name: name.required(),
    weather: Joi.string().required().valid("hot", "warm", "cold"),
    imageUrl: url.required(),
  }),
});

module.exports.validateUserInfoBody = validate({
  body: Joi.object().keys({
    name: name.required(),
    avatar: url.required(),
    email,
    password: Joi.string().required().min(8),
  }),
});

module.exports.validateLogin = validate({
  body: Joi.object().keys({
    email,
    password: Joi.string().required(),
  }),
});

module.exports.validateItemId = validate({
  params: Joi.object().keys({
    itemID: Joi.string().required().hex().length(24),
  }),
});

module.exports.validateUserUpdate = validate({
  body: Joi.object().keys({
    name,
    avatar: url,
  }),
});
