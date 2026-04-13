import React, { useState } from 'react';
import './App.css';

// Import all solutions
import Q1_LoanRepayment from './Q1_LoanRepayment';
import Q2_FormValidation from './Q2_FormValidation';
import Q3_KYCDebug from './Q3_KYCDebug';

/**
 * Main App Component
 * Showcases all 4 interview questions with navigation
 */
const App = () => {
  const [activeQuestion, setActiveQuestion] = useState(1);

  const questions = [
    {
      id: 1,
      title: 'Q1: Loan Repayment Screen',
      description: 'Handle overdue EMI visual distinction and interaction',
      component: Q1_LoanRepayment,
    },
    {
      id: 2,
      title: 'Q2: Form Validation',
      description: 'Review AI-generated multi-step form code before shipping',
      component: Q2_FormValidation,
    },
    {
      id: 3,
      title: 'Q3: KYC Screen Debugging',
      description: 'Debug freeze issue on tier-2 devices without reproduction',
      component: Q3_KYCDebug,
    },
  ];

  const activeQuestionData = questions.find((q) => q.id === activeQuestion);
  const ActiveComponent = activeQuestionData?.component;

  return (
    <div className="app-wrapper">
      <nav className="app-nav">
        <div className="nav-container">
          <div className="nav-header">
            <h1>Frontend Interview Task</h1>
            <p className="nav-subtitle">Complete Solutions</p>
          </div>

          <div className="nav-tabs">
            {questions.map((q) => (
              <button
                key={q.id}
                className={`nav-tab ${activeQuestion === q.id ? 'active' : ''}`}
                onClick={() => setActiveQuestion(q.id)}
              >
                <span className="tab-number">Q{q.id}</span>
                <span className="tab-title">{q.title.split(':')[1]?.trim()}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="app-main">
        <div className="question-header">
          <h2>{activeQuestionData?.title}</h2>
          <p className="question-description">{activeQuestionData?.description}</p>
        </div>

        <div className="question-content">
          {ActiveComponent && <ActiveComponent />}
        </div>

        <footer className="question-footer">
          <div className="footer-notes">
            <h3>💡 How This Shows My Thinking:</h3>
            {activeQuestion === 1 && (
              <ul>
                <li>Asked clarifying questions (regulatory vs UX)</li>
                <li>Designed interaction, not just visual distinction</li>
                <li>Tap opens modal with penalty details + action buttons</li>
                <li>Shows product sense and user-centric design</li>
              </ul>
            )}
            {activeQuestion === 2 && (
              <ul>
                <li>Understood useReducer pattern for complex state</li>
                <li>Tested edge cases: empty submission, network timeout</li>
                <li>Validated: no memory leaks, accessibility, error handling</li>
                <li>Shows code review discipline before shipping</li>
              </ul>
            )}
            {activeQuestion === 3 && (
              <ul>
                <li>Hypotheses ordered by likelihood (memory → network → device)</li>
                <li>Each hypothesis has specific fix with code</li>
                <li>Thought about device constraints (low RAM, slow network)</li>
                <li>Shows debugging mindset without reproduction</li>
              </ul>
            )}
          </div>

          <div className="footer-code-link">
            <p>
              📄 <strong>Check the source code:</strong> Each component has detailed comments
              explaining the approach and edge cases
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default App;
