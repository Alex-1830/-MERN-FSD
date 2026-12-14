
const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema(
    {
        // User who submitted the loan request
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Type of loan
        loanType: {
            type: String,
            required: [true, "Loan type is required"],
            enum: {
                values: ["HOME", "PERSONAL", "EDUCATION", "VEHICLE"],
                message: "Invalid loan type"
            }
        },

        // Requested loan amount
        amount: {
            type: Number,
            required: [true, "Loan amount is required"],
            min: [10000, "Minimum loan amount is 10000"],
            max: [10000000, "Maximum loan amount is 10000000"]
        },

        // Loan repayment duration
        tenureMonths: {
            type: Number,
            required: [true, "Tenure is required"],
            min: [6, "Minimum tenure is 6 months"],
            max: [360, "Maximum tenure is 360 months"],
            validate: {
                validator: Number.isInteger,
                message: "Tenure must be an integer"
            }
        },

        // Reason for requesting the loan
        purpose: {
            type: String,
            required: [true, "Purpose is required"],
            trim: true,
            minlength: [10, "Purpose must contain at least 10 characters"],
            maxlength: [200, "Purpose cannot exceed 200 characters"]
        },

        // Current application status
        status: {
            type: String,
            enum: ["PENDING", "APPROVED", "REJECTED", "CANCELLED"],
            default: "PENDING"
        },

        // Admin who reviewed the application
        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        // Admin remarks
        remarks: {
            type: String,
            trim: true,
            maxlength: [300, "Remarks cannot exceed 300 characters"],
            default: ""
        },

        // Date when admin reviewed the application
        reviewedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Request", requestSchema);
