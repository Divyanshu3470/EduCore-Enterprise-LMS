
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { apiRequest } from "../api";

const PaymentSuccess = () => {
    const [searchParams] = useSearchParams();

    const [status, setStatus] = useState("verifying");
    const [message, setMessage] = useState("Please wait while we verify your payment.");

    useEffect(() => {
        const verifyPayment = async () => {
            const sessionId = searchParams.get("session_id");

            if (!sessionId) {
                setStatus("failed");
                setMessage("Payment session ID is missing.");
                return;
            }

            try {
                const result = await apiRequest(
                    `/api/stripe/verify-session?session_id=${encodeURIComponent(sessionId)}`
                );

                if (result.success && result.paid) {
                    setStatus("success");
                    setMessage("Your payment has been verified successfully.");
                } else {
                    setStatus("failed");
                    setMessage(result.message || "Payment could not be verified.");
                }
            } catch (error) {
                console.error("Payment Verification Failed:", error);

                setStatus("failed");
                setMessage(
                    error.message || "Unknown payment verification error."
                );
            }
        };

        verifyPayment();
    }, [searchParams]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
            <div className="bg-white p-8 rounded-xl shadow-lg text-center max-w-md w-full">

                {status === "verifying" && (
                    <>
                        <h1 className="text-2xl font-bold mb-4">
                            Verifying Payment...
                        </h1>
                        <p className="text-gray-600">{message}</p>
                    </>
                )}

                {status === "success" && (
                    <>
                        <div className="text-5xl mb-4">✓</div>
                        <h1 className="text-2xl font-bold text-green-600 mb-3">
                            Payment Successful!
                        </h1>
                        <p className="text-gray-600 mb-6">{message}</p>
                        <Link
                            to="/dashboard"
                            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
                        >
                            Go to Dashboard
                        </Link>
                    </>
                )}

                {status === "failed" && (
                    <>
                        <div className="text-5xl mb-4">✕</div>
                        <h1 className="text-2xl font-bold text-red-600 mb-3">
                            Payment Verification Failed
                        </h1>
                        <p className="text-gray-600 mb-6">{message}</p>
                        <Link
                            to="/dashboard"
                            className="inline-block bg-gray-800 text-white px-6 py-3 rounded-lg hover:bg-gray-900"
                        >
                            Back to Dashboard
                        </Link>
                    </>
                )}

            </div>
        </div>
    );
};

export default PaymentSuccess;
