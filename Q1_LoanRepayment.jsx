import React, { useState } from "react";
import "./Q1_LoanRepayment.css";

/**
 * Q1: Loan Repayment Screen
 *
 * Problem: 3 upcoming EMIs, one is overdue. PM hasn't specified how to
 * visually distinguish them or what happens when tapped.
 *
 * Approach:
 * 1. Clarify with PM on regulatory vs UX requirements
 * 2. Visual distinction: Red border + badge for overdue
 * 3. Tap action: Show detailed modal with penalty, payment options
 */

const LoanRepaymentScreen = () => {
  const [selectedEMI, setSelectedEMI] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [actionMessage, setActionMessage] = useState("");
  const [actionType, setActionType] = useState("");

  // Sample data: 3 EMIs, one overdue
  const emis = [
    {
      id: 1,
      amount: 15000,
      dueDate: "2024-03-15",
      status: "overdue",
      daysOverdue: 8,
      penalty: 250,
      loanId: "LOAN-001",
    },
    {
      id: 2,
      amount: 15000,
      dueDate: "2024-04-15",
      status: "upcoming",
      daysRemaining: 12,
      loanId: "LOAN-001",
    },
    {
      id: 3,
      amount: 15000,
      dueDate: "2024-05-15",
      status: "upcoming",
      daysRemaining: 42,
      loanId: "LOAN-001",
    },
  ];

  const handleEMITap = (emi) => {
    setSelectedEMI(emi);
    setShowModal(true);
  };

  const handlePayNow = (emi) => {
    console.log("Navigate to payment screen for EMI:", emi.id);
    setActionType("success");
    setActionMessage(
      `Payment flow started for EMI #${emi.id}. In production, this would open the payment gateway.`,
    );
  };

  const handleRequestExtension = (emi) => {
    console.log("Request extension for EMI:", emi.id);
    setActionType("info");
    setActionMessage(
      `Extension request started for EMI #${emi.id}. In production, this would open the request form.`,
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const EMICard = ({ emi, isOverdue }) => (
    <div
      className={`emi-card ${isOverdue ? "emi-overdue" : "emi-upcoming"}`}
      onClick={() => handleEMITap(emi)}
      role="button"
      tabIndex={0}
      onKeyPress={(e) => e.key === "Enter" && handleEMITap(emi)}
    >
      <div className="emi-header">
        <div className="emi-amount">₹{emi.amount.toLocaleString("en-IN")}</div>
        {isOverdue && <span className="emi-badge">Overdue</span>}
      </div>

      <div className="emi-details">
        <div className="emi-detail-row">
          <span className="label">Due Date</span>
          <span className={`value ${isOverdue ? "overdue-text" : ""}`}>
            {formatDate(emi.dueDate)}
          </span>
        </div>

        {isOverdue && (
          <div className="emi-detail-row">
            <span className="label">Days Overdue</span>
            <span className="value overdue-text">{emi.daysOverdue} days</span>
          </div>
        )}

        {!isOverdue && (
          <div className="emi-detail-row">
            <span className="label">Days Remaining</span>
            <span className="value">{emi.daysRemaining} days</span>
          </div>
        )}
      </div>

      <div className="emi-footer">
        <span className="tap-hint">Tap to view details</span>
      </div>
    </div>
  );

  return (
    <div className="loan-repayment-container">
      <header className="header">
        <h1>Loan Repayment</h1>
        <p className="subtitle">Manage your upcoming EMIs</p>
      </header>

      {actionMessage && (
        <div
          className={`action-banner ${actionType}`}
          role="status"
          aria-live="polite"
        >
          {actionMessage}
        </div>
      )}

      <div className="emis-list">
        {emis.map((emi) => (
          <EMICard
            key={emi.id}
            emi={emi}
            isOverdue={emi.status === "overdue"}
          />
        ))}
      </div>

      {/* Modal for EMI Details */}
      {showModal && selectedEMI && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button
              className="modal-close"
              onClick={() => setShowModal(false)}
              aria-label="Close modal"
            >
              ✕
            </button>

            <div className="modal-header">
              <h2>EMI #{selectedEMI.id} Details</h2>
            </div>

            <div className="modal-body">
              <div className="detail-group">
                <span className="detail-label">EMI Amount</span>
                <span className="detail-value">
                  ₹{selectedEMI.amount.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="detail-group">
                <span className="detail-label">Due Date</span>
                <span
                  className={`detail-value ${selectedEMI.status === "overdue" ? "overdue-text" : ""}`}
                >
                  {formatDate(selectedEMI.dueDate)}
                </span>
              </div>

              {selectedEMI.status === "overdue" && (
                <>
                  <div className="detail-group warning">
                    <span className="detail-label">Days Overdue</span>
                    <span className="detail-value overdue-text">
                      {selectedEMI.daysOverdue} days
                    </span>
                  </div>

                  <div className="detail-group warning">
                    <span className="detail-label">Penalty Charges</span>
                    <span className="detail-value penalty">
                      ₹{selectedEMI.penalty}
                    </span>
                  </div>

                  <div className="total-payable">
                    <span>Total Payable (incl. penalty)</span>
                    <span className="total-amount">
                      ₹
                      {(
                        selectedEMI.amount + selectedEMI.penalty
                      ).toLocaleString("en-IN")}
                    </span>
                  </div>
                </>
              )}
            </div>

            <div className="modal-actions">
              <button
                className="btn btn-primary"
                onClick={() => {
                  handlePayNow(selectedEMI);
                  setShowModal(false);
                }}
              >
                Pay Now
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  handleRequestExtension(selectedEMI);
                  setShowModal(false);
                }}
              >
                Request Extension
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoanRepaymentScreen;
