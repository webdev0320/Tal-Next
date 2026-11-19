"use client";

import React, { useMemo, useState } from "react";
import PageHero from "../components/PageHero";

const PERSONAL_ALLOWANCE = 12570;
const BASIC_RATE_BAND = 37700; // taxable income taxed at 20%
const ADDITIONAL_RATE_THRESHOLD = 125140; // taxable income above this is taxed at 45%
// NI thresholds on a weekly basis (£242 and £967 a week, x52), which reproduces savingtool's figures
const NI_PRIMARY_THRESHOLD = 12584;
const NI_UPPER_LIMIT = 50284;

// 2026/27 student loan repayment thresholds (annual) and rates
const STUDENT_LOAN_PLANS = {
  none: { label: "None" },
  plan1: { label: "Plan 1", threshold: 26900, rate: 0.09 },
  plan2: { label: "Plan 2", threshold: 29385, rate: 0.09 },
  plan4: { label: "Plan 4", threshold: 33795, rate: 0.09 },
  plan5: { label: "Plan 5", threshold: 25000, rate: 0.09 },
};
const POSTGRAD_LOAN = { threshold: 21000, rate: 0.06 };

const SALARY_PRESETS = [20000, 25000, 30000, 35000, 40000, 50000, 60000, 75000, 100000, 150000, 200000];

const PERIODS = [
  { key: "year", label: "Year", unit: "a year", divisor: 1 },
  { key: "month", label: "Month", unit: "a month", divisor: 12 },
  { key: "week", label: "Week", unit: "a week", divisor: 52 },
];

// Workplace pension reduces both taxable pay and the National Insurance base,
// matching savingtool's breakdown table.
export const calculateTakeHome = (salary, options = {}) => {
  const gross = Math.max(0, salary);
  const pensionPct = Math.min(100, Math.max(0, Number(options.pensionPct) || 0));
  const pension = (gross * pensionPct) / 100;
  const adjustedNet = gross - pension;

  // Personal allowance is reduced by £1 for every £2 of adjusted net income above £100,000
  const allowance =
    adjustedNet > 100000 ? Math.max(0, PERSONAL_ALLOWANCE - (adjustedNet - 100000) / 2) : PERSONAL_ALLOWANCE;
  const taxableIncome = Math.max(0, adjustedNet - allowance);

  const basicTax = Math.min(taxableIncome, BASIC_RATE_BAND) * 0.2;
  const higherTax =
    Math.max(0, Math.min(taxableIncome, ADDITIONAL_RATE_THRESHOLD) - BASIC_RATE_BAND) * 0.4;
  const additionalTax = Math.max(0, taxableIncome - ADDITIONAL_RATE_THRESHOLD) * 0.45;
  const incomeTax = basicTax + higherTax + additionalTax;

  const nic =
    Math.max(0, Math.min(adjustedNet, NI_UPPER_LIMIT) - NI_PRIMARY_THRESHOLD) * 0.08 +
    Math.max(0, adjustedNet - NI_UPPER_LIMIT) * 0.02;

  let studentLoan = 0;
  const plan = STUDENT_LOAN_PLANS[options.studentLoan];
  if (plan && plan.rate) studentLoan += Math.max(0, gross - plan.threshold) * plan.rate;
  if (options.postgrad) studentLoan += Math.max(0, gross - POSTGRAD_LOAN.threshold) * POSTGRAD_LOAN.rate;

  const takeHome = gross - pension - incomeTax - nic - studentLoan;

  return {
    salary: gross,
    pension,
    adjustedNet,
    allowance,
    taxableIncome,
    incomeTax,
    nic,
    studentLoan,
    takeHome,
  };
};

const fmt = (amount) => "£" + Math.round(amount).toLocaleString("en-GB");
const fmtSalaryK = (amount) => "£" + Number((amount / 1000).toFixed(1)) + "k";

const TaxCalculator = () => {
  const [salary, setSalary] = useState(37500);
  const [period, setPeriod] = useState("month");
  const [pensionPct, setPensionPct] = useState(0);
  const [studentLoan, setStudentLoan] = useState("none");
  const [postgrad, setPostgrad] = useState(false);

  const result = useMemo(
    () => calculateTakeHome(salary, { pensionPct, studentLoan, postgrad }),
    [salary, pensionPct, studentLoan, postgrad]
  );
  const active = PERIODS.find((p) => p.key === period) || PERIODS[1];

  const perPeriod = (amount) => Math.round(amount / active.divisor);
  const pctOfGross = (amount) => (salary > 0 ? Math.round((amount / salary) * 100) : 0);
  const takeHomePct = pctOfGross(result.takeHome);

  const handleSalaryChange = (e) => {
    const value = parseInt(e.target.value, 10);
    setSalary(Number.isNaN(value) ? 0 : Math.max(0, value));
  };

  const handlePensionChange = (e) => {
    const value = parseFloat(e.target.value);
    setPensionPct(Number.isNaN(value) ? 0 : Math.min(100, Math.max(0, value)));
  };

  const splitRows = [
    { label: "Take-home", amount: result.takeHome, color: "#1f7a5c" },
    { label: "Income Tax", amount: result.incomeTax, color: "#e0662b" },
    { label: "National Insurance", amount: result.nic, color: "#6c757d" },
    { label: "Pension", amount: result.pension, color: "#3b6ea5" },
    { label: "Student loan", amount: result.studentLoan, color: "#8e5ea2" },
  ].filter((row) => row.amount > 0 || row.label === "Take-home");

  const tableRows = [
    { label: "Gross income", value: result.salary },
    { label: "Your pension contribution", value: result.pension, deduction: true },
    { label: "Taxable income", value: result.adjustedNet },
    { label: "Personal allowance (tax-free)", value: result.allowance, muted: true },
    { label: "Income Tax", value: result.incomeTax, deduction: true },
    { label: "National Insurance", value: result.nic, deduction: true },
    { label: "Student loan", value: result.studentLoan, deduction: true },
    { label: "Take-home pay", value: result.takeHome, total: true },
  ];

  return (
    <div>
      <PageHero
        title="Tax Calculator"
        subtitle="Calculate your take-home pay after tax and National Insurance"
        breadcrumbs={[
          { label: "Home", link: "/" },
          { label: "Tax Calculator", active: true },
        ]}
      />

      <section className="py-5 bg-white">
        <div className="container">
          <h2 className="fw-bold mb-2" style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)" }}>
            {fmtSalaryK(salary)} after tax is {fmt(result.takeHome)}
          </h2>
          <p className="lead text-secondary mb-4">
            Take-home is {takeHomePct}% of salary, or {fmt(result.takeHome / 12)} a month and{" "}
            {fmt(result.takeHome / 52)} a week. It includes {fmt(result.incomeTax)} Income Tax and{" "}
            {fmt(result.nic)} National Insurance.
          </p>

          <div className="row g-4">
            {/* Your pay */}
            <div className="col-lg-5">
              <div className="p-4 rounded-3 shadow-sm border bg-white h-100">
                <h3 className="h5 fw-bold mb-3">Your pay</h3>

                <label htmlFor="salaryInput" className="form-label small fw-semibold mb-1">
                  Annual salary (£ per year)
                </label>
                <div className="input-group mb-3">
                  <span className="input-group-text">£</span>
                  <input
                    type="number"
                    id="salaryInput"
                    min="0"
                    step="500"
                    value={salary}
                    onChange={handleSalaryChange}
                    className="form-control"
                    placeholder="e.g. 37500"
                  />
                </div>

                <p className="small fw-semibold mb-2">Quick salaries</p>
                <div className="d-flex flex-wrap gap-2 mb-4">
                  {SALARY_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setSalary(preset)}
                      className={`btn btn-sm rounded-pill ${
                        preset === salary ? "btn-brand" : "btn-outline-secondary"
                      }`}
                    >
                      {fmtSalaryK(preset)}
                    </button>
                  ))}
                </div>

                <hr className="my-4" />

                <h4 className="h6 fw-bold mb-3">Pension and student loan</h4>

                <label htmlFor="pensionInput" className="form-label small fw-semibold mb-1">
                  Your workplace pension (% of salary)
                </label>
                <div className="input-group mb-3">
                  <input
                    type="number"
                    id="pensionInput"
                    min="0"
                    max="100"
                    step="0.5"
                    value={pensionPct}
                    onChange={handlePensionChange}
                    className="form-control"
                  />
                  <span className="input-group-text">%</span>
                </div>

                <label htmlFor="studentLoanSelect" className="form-label small fw-semibold mb-1">
                  Student loan plan
                </label>
                <select
                  id="studentLoanSelect"
                  className="form-select mb-3"
                  value={studentLoan}
                  onChange={(e) => setStudentLoan(e.target.value)}
                >
                  {Object.entries(STUDENT_LOAN_PLANS).map(([key, plan]) => (
                    <option key={key} value={key}>
                      {plan.label}
                    </option>
                  ))}
                </select>

                <div className="form-check mb-3">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="postgradCheck"
                    checked={postgrad}
                    onChange={(e) => setPostgrad(e.target.checked)}
                  />
                  <label className="form-check-label small" htmlFor="postgradCheck">
                    I also have a Postgraduate Loan (6% above £21,000)
                  </label>
                </div>

                <p className="small text-muted mb-0">
                  Other income, Scottish income tax bands and salary sacrifice are not included.
                </p>
              </div>
            </div>

            {/* Your take-home pay */}
            <div className="col-lg-7">
              <div className="p-4 rounded-3 shadow-sm border bg-light h-100">
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                  <h3 className="h5 fw-bold mb-0">Your take-home pay</h3>
                  <div className="btn-group btn-group-sm" role="group" aria-label="Period">
                    {PERIODS.map((p) => (
                      <button
                        key={p.key}
                        type="button"
                        onClick={() => setPeriod(p.key)}
                        className={`btn ${period === p.key ? "btn-dark" : "btn-outline-dark"}`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <p className="display-6 fw-bold mb-1">
                  {fmt(perPeriod(result.takeHome))}{" "}
                  <span className="fs-5 fw-normal text-secondary">{active.unit}</span>
                </p>
                <p className="text-secondary mb-1">
                  {PERIODS.filter((p) => p.key !== period)
                    .map((p) => `${fmt(Math.round(result.takeHome / p.divisor))} ${p.unit}`)
                    .join(" · ")}
                </p>
                <p className="small text-muted mb-4">
                  Out of {fmt(perPeriod(salary))} gross {active.unit}
                </p>

                {splitRows.map((row) => {
                  const pct = pctOfGross(row.amount);
                  return (
                    <div key={row.label} className="mb-3">
                      <div className="d-flex justify-content-between small mb-1">
                        <span className="fw-semibold">{row.label}</span>
                        <span>
                          {fmt(perPeriod(row.amount))} <span className="text-muted">({pct}%)</span>
                        </span>
                      </div>
                      <div className="progress" style={{ height: "8px" }} role="presentation">
                        <div
                          className="progress-bar"
                          style={{ width: `${pct}%`, backgroundColor: row.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Full breakdown */}
          <div className="mt-5">
            <h3 className="h4 fw-bold mb-3">Full breakdown</h3>
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr className="small text-uppercase text-secondary">
                    <th scope="col">Line</th>
                    <th scope="col" className="text-end">Year</th>
                    <th scope="col" className="text-end">Month</th>
                    <th scope="col" className="text-end">Week</th>
                  </tr>
                </thead>
                <tbody>
                  {tableRows.map((row) => (
                    <tr
                      key={row.label}
                      className={row.total ? "table-light fw-bold" : row.muted ? "text-muted" : ""}
                    >
                      <td>{row.label}</td>
                      {PERIODS.map((p) => (
                        <td key={p.key} className="text-end">
                          {row.deduction ? "−" : ""}
                          {fmt(Math.round(row.value / p.divisor))}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Assumptions */}
          <details className="mt-4">
            <summary className="fw-semibold" style={{ cursor: "pointer" }}>
              View assumptions
            </summary>
            <ul className="small text-secondary mt-3 mb-0">
              <li>Personal allowance: £12,570 (tax-free), reduced by £1 for every £2 of adjusted net income above £100,000.</li>
              <li>Income Tax 2026/27 (England, Wales and Northern Ireland): 20% up to £37,700 taxable, 40% up to £125,140, 45% above.</li>
              <li>Class 1 employee National Insurance: 8% between £12,584 and £50,284, 2% above, on salary after pension contributions.</li>
              <li>Pension: contributions reduce taxable pay and National Insurance, as in savingtool's breakdown. Default is 0% to match the savingtool headline; 5% matches its table.</li>
              <li>Student loan repayments: Plan 1 £26,900, Plan 2 £29,385, Plan 4 £33,795, Plan 5 £25,000 at 9%; Postgraduate Loan £21,000 at 6%, all on gross income above the threshold.</li>
            </ul>
          </details>
        </div>
      </section>

      <footer className="py-5 border-top">
        <div className="container">
          <p className="text-secondary small mb-2">
            Based on 2026/27 UK tax rates (updated 6 April 2026). Personal allowance of £12,570 is deducted first.
            This is an estimate for information only and not financial advice.
          </p>
          <p className="text-secondary small mb-0">
            See SavingTool.co.uk for more detailed financial planning tools
          </p>
        </div>
      </footer>
    </div>
  );
};

export default TaxCalculator;
