import { Router } from 'express';
import auth from '../controllers/auth.controller.js';
import isBodyAUser from '../dtos/isBodyAUser.js';

import User from '../models/user.js';

const authRouter = Router();

// Log the user
authRouter.post('/login', auth.login);

// Register the user
authRouter.post('/signup', isBodyAUser, auth.signup);

// Local bootstrap only: promotes a user to admin. Disabled unless ALLOW_ADMIN_BOOTSTRAP=true,
// so it can never be left open in a deployed environment.
authRouter.get('/admin', (req, res, next) => {
    if (process.env.ALLOW_ADMIN_BOOTSTRAP !== 'true') return res.status(404).end();

    const userId = req.query.user;

    User.findByIdAndUpdate({ _id: userId }, { role: 'admin' }, { new: true })
    .then(updatedUser => {
        return res.status(200).json(updatedUser);
    })
    .catch(error => next(error))
})

export default authRouter;