import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/user.js';
const DEFAULT_ROLE = 'student';
const SALT_ROUNDS = 10;

class Auth {
	async login(req, res, next) {
		try {
			const userInfo = req.body;

			// Log the user by sending the token to the client and the user information
			const mail = String(userInfo.mail ?? '').toLowerCase();
			const user = await User.findOne({ mail }, '-courses');
			// Same response for unknown mail and wrong password, so accounts can't be enumerated.
			const passwordMatches = user && (await bcrypt.compare(String(userInfo.password ?? ''), user.password));
			if (!passwordMatches) return res.status(404).json({ error: 'USER_NOT_FOUND' });

			const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET);
			return res.status(200).json({ user, token });
		} catch (error) {
			next(error);
		}
	}

	async signup(req, res, next) {
		try {
			const userInfo = req.body;

			// Search for a user with the same mail
			const user = await User.findOne({ mail: userInfo.mail.toLowerCase() });
			const userAlreadyExist = user;

			if (userAlreadyExist) return res.status(409).json('USER_ALREADY_EXISTS');

			// Create the user and send the token
			const newUser = await User.create({
				...userInfo,
				mail: userInfo.mail.toLowerCase(),
				password: await bcrypt.hash(userInfo.password, SALT_ROUNDS),
				profileImage: 'default-user.svg',
				role: DEFAULT_ROLE,
				courses: [],
			});

			const token = jwt.sign({ id: newUser.id, role: newUser.role }, process.env.JWT_SECRET);
			newUser.save();
			return res.status(201).json({ user: newUser, token });
		} catch (error) {
			next(error);
		}
	}
}

const auth = new Auth();
export default auth;
