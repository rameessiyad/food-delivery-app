import orderModel from "../models/orderModel.js";
import userModel from '../models/userModel.js';
import Stripe from 'stripe';



const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Placing user order from frontend
export const placeOrder = async (req, res) => {
    const frontendUrl = 'http://localhost:5174';

    try {
        const newOrder = new orderModel({
            userId: req.body.userId,
            items: req.body.items,
            amount: req.body.amount,
            address: req.body.address
        });
        await newOrder.save();
        await userModel.findByIdAndUpdate(req.body.userId, { cart: {} });

        const line_items = req.body.items.map((item) => ({
            price_data: {
                currency: "inr",  // Fixed typo here
                product_data: {
                    name: item.name,
                },
                unit_amount: item.price * 100 * 80  // Ensure this is correct as per your pricing logic
            },
            quantity: item.quantity
        }));

        line_items.push({
            price_data: {
                currency: "inr",  // Fixed typo here
                product_data: {
                    name: "Delivery Charges",
                },
                unit_amount: 2 * 100 * 80  // Ensure this is correct as per your delivery charge logic
            },
            quantity: 1
        });

        const session = await stripe.checkout.sessions.create({
            line_items: line_items,
            mode: 'payment',
            success_url: `${frontendUrl}/verify?success=true&orderId=${newOrder._id}`,
            cancel_url: `${frontendUrl}/verify?success=false&orderId=${newOrder._id}`
        });

        res.json({ success: true, session_url: session.url });

    } catch (error) {
        console.log(error.message);
        res.status(500).json({ success: false, message: error.message });  // Set proper HTTP status code
    }
};

export const verifyOrder = async (req, res) => {
    const { orderId, success } = req.body;

    try {
        if (success == "true") {
            await orderModel.findByIdAndUpdate(orderId, { payment: true });
            res.json({ success: true, message: "Paid" })
        } else {
            await orderModel.findByIdAndDelete(orderId);
            res.json({ success: false, message: "Not paid" })
        }

    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message })
    }
}

//user orders for frontend
export const userOrders = async (req, res) => {
    try {
        const orders = await orderModel.find({ userId: req.body.userId })
        res.json({ succes: true, data: orders })
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message })
    }
}

//listing orders for admin panel
export const listOrders = async (req, res) => {
    try {
        const orders = await orderModel.find({});
        res.json({ success: true, data: orders })
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message })
    }
}

//api for updating order status
export const updateStatus = async (req, res) => {
    try {
        const { orderId, status } = req.body;
        await orderModel.findByIdAndUpdate(orderId, { status: status });
        res.json({ success: true, message: "Status updated" })
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message })
    }
}


