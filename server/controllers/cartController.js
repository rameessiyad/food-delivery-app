import userModel from '../models/userModel.js'

//add to cart
export const addToCart = async (req, res) => {
    try {
        const { userId, itemId } = req.body;

        // Find the user by ID
        let userData = await userModel.findOne({ _id: userId });
        if (!userData) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        // Access the cart object from userData
        let cart = userData.cart || {};

        // Update cart with itemId
        if (!cart[itemId]) {
            cart[itemId] = 1;  // If itemId not in cart, set quantity to 1
        } else {
            cart[itemId] += 1;  // If itemId already in cart, increment quantity
        }

        // Update the cart field in the user document
        userData.cart = cart;

        // Save the updated userData (including cart) to the database
        let updatedUser = await userModel.findOneAndUpdate(
            { _id: userId },
            { $set: { [`cart.${itemId}`]: (cart[itemId] || 0) } },
            { new: true }
        );

        res.json({ success: true, message: "Added to cart", updatedUser });
    } catch (error) {
        console.log(error.message);
        res.status(400).json({ message: error.message })
    }
}

//remove from cart
export const removeFromCart = async (req, res) => {
    try {
        const { userId, itemId } = req.body;
        let userData = await userModel.findById(userId);
        let cart = await userData.cart || {}
        if (cart[itemId] > 0) {
            cart[itemId] -= 1;
        }
        let updatedUser = await userModel.findByIdAndUpdate(
            { _id: userId },
            { $set: { [`cart.${itemId}`]: (cart[itemId] || 0) } },
            { new: true }
        )
        res.json({ success: true, message: "Removed from cart", updatedUser });
    } catch (error) {
        console.log(error.message);
        res.status(400).json({ message: error.message })
    }
}

//get user cart data from cart
export const getCart = async (req, res) => {
    try {
        const { userId } = req.body;

        let userData = await userModel.findById(userId);
        let cart = await userData.cart || {};
        res.json({ success: true, cart })
    } catch (error) {
        console.log(error.message);
        res.status(400).json({ message: error.message })
    }
}