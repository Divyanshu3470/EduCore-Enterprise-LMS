
import Stripe from "stripe";
import User from "../models/User.js";

export const createCheckoutSession = async (req, res) => {
    try {
        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

        const session = await stripe.checkout.sessions.create({
            allowed_payment_method_types: ["card"],

            mode: "payment",

            client_reference_id: req.user._id.toString(),

            metadata: {
                userId: req.user._id.toString(),
            },

            line_items: [
                {
                    price_data: {
                        currency: "usd",

                        product_data: {
                            name: "EduCore Pro Upgrade",
                            description: "Upgrade your EduCore account to Pro",
                        },

                        unit_amount: 999,
                    },

                    quantity: 1,
                },
            ],

            success_url:
                `${process.env.CLIENT_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}`,

            cancel_url:
                `${process.env.CLIENT_URL}/dashboard`,
        });

        res.status(200).json({
            success: true,
            url: session.url,
        });

    } catch (error) {
        console.error("Stripe Checkout Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to create checkout session.",
        });
    }
};


export const verifyCheckoutSession = async (req, res) => {
    try {
        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

        const { session_id } = req.query;

        if (!session_id) {
            return res.status(400).json({
                success: false,
                message: "Session ID is required.",
            });
        }

        // Retrieve payment session from Stripe
        const session =
            await stripe.checkout.sessions.retrieve(session_id);

        const userId = req.user._id.toString();

        // Verify session ownership
        if (
            session.client_reference_id !== userId ||
            session.metadata?.userId !== userId
        ) {
            return res.status(403).json({
                success: false,
                message: "Payment session does not belong to this user.",
            });
        }

        // Verify payment status
        if (session.payment_status !== "paid") {
            return res.status(400).json({
                success: false,
                paid: false,
                message: "Payment has not been completed.",
            });
        }

        // Verify payment amount and currency
        if (
            session.amount_total !== 999 ||
            session.currency !== "usd"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment amount or currency.",
            });
        }

        // Activate Pro membership in MongoDB
        const user = await User.findByIdAndUpdate(
            userId,
            {
                $set: {
                    plan: "Pro",
                    isPro: true,
                    proActivatedAt: new Date(),
                },
            },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        return res.status(200).json({
            success: true,
            paid: true,
            plan: user.plan,
            isPro: user.isPro,
            message: "Payment verified. Pro membership activated!",
        });

    } catch (error) {
        console.error("Payment Verification Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to verify payment.",
        });
    }
};
