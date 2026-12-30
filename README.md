# Sprint 12, 13, & 15 - What to Wear Back End

## Overview

- Project Description
- Methods / Tools
- Error Handling
- GitHub
- Testing

### Project Description

The project is deployed live on Google Cloud here:

http://www.apsoftware.robot-armies.com

The front end repository is available on Git here:

http://www.github.com/ArloPannell/se_project_react

This project covers setting up the back end of the What to Wear application using Express and MongoDB. One of the largest challenges here is using Postman and GitHub to identify and correct errors before submission. Sprint 12 & 13 build and test the back end system. Sprint 15 finalizes the project with deployment to Google Cloud, along with the addition of middlewares for validation, logging, and error handling.

- Install / Configure MongoDB
- Install Express package, and set up the back end server
- Install and configure ESLint to follow Airbnb guidelines
- Create all routes as described in requirements
- Handle error conditions, assign appropriate error codes to events
- Test all routes
- Complete testing in GitHub Actions, make corrections as required
- Middleware integration
- Deployment to Google Cloud Server
- Domain name acquisition and setup

### Methods / Tools

- Back End Database is MongoDB:
  http://mongodb.com

- Mongoose object model is used to access database using JavaScript:
  http://mongoosejs.com

- Routes are tested on local machine using Postman:
  http://www.postman.com

- Express is used to set up and run the back end server:
  http://www.expressjs.com

### Error Handling

Incoming requests are validated before they reach the controllers using [celebrate](https://github.com/arb/celebrate) and Joi. The validators in `middlewares/validation.js` check request bodies (signup, signin, creating items, updating the user) and the item ID in the URL. They share one set of error messages, so every field gets a consistent message such as `The "name" field must be filled in`. Names are trimmed of extra spaces before their length is checked. The controllers do not repeat these checks. Invalid requests are rejected with a 400 response by celebrate's `errors()` middleware, registered in `app.js` after the routes.

All other errors are handled by a centralized error-handling middleware, `middlewares/error-handler.js`, registered after `errors()`. Express recognizes it as an error handler because it takes four arguments: `(err, req, res, next)`.

Errors reach the handler by being passed to `next(err)`:

- **Ownership checks** in the `deleteItem` controller create a 403 error using the helper in `utils/createError.js` when a user tries to delete someone else’s item
- **Database errors** in promise chains are forwarded with `.catch(next)`
- **Authorization failures** in `middlewares/auth.js` call `next(err)` with a 401 error
- **Unknown routes** are caught at the end of `routes/index.js` and passed on as a 404 error

The handler checks each error and sends the matching status code and message:

| Error                                   | Status |
| --------------------------------------- | ------ |
| Mongoose `ValidationError`              | 400    |
| Mongoose `CastError` (invalid ID)       | 400    |
| Missing or invalid token, bad login     | 401    |
| Deleting another user's item            | 403    |
| `DocumentNotFoundError` / unknown route | 404    |
| Duplicate email (MongoDB code 11000)    | 409    |
| Anything else                           | 500    |

Status codes are defined in `utils/config.js`.

### GitHub

Project is version controlled and deployed on GitHub:

https://github.com/ArloPannell/se_project_express

### Testing

Routes are tested on local machine with Postman during development, but tested with scripts on GitHub Actions when committed. Project can be submitted when all tests on GitHub are passed.

Before committing the code, make sure you edit the file `sprint.txt` in the root folder. The file `sprint.txt` should contain the number of the sprint you're currently submitting.

### Sprint 15 Project Pitch Video

View the recording here:
https://drive.google.com/file/d/1P0UsnasyM_C14br9yMm7_TPet109M3qR/view?usp=drive_link

### Sprint 13 Project Pitch Video

View the recording here:
https://drive.google.com/file/d/1QktIyxf1PqJYZhvAW9b8Hm_RKITC0qPJ/view?usp=sharing
