export interface ServiceAgreementData {
  // =========================
  // AGREEMENT
  // =========================

  agreementNumber: string;

  // =========================
  // CUSTOMER DETAILS
  // =========================

  customerName: string;
  customerAge: string;
  customerDateOfBirth: string;
  customerAadharLastFour: string;

  fullAddressCustomer: string;

  customerPhone: string;
  customerMail: string;

  customerPlace: string;
  customerDate: string;

  agreementTemplateVersion: "V11" | "V12";

  // =========================
  // BENEFICIARY DETAILS (V12)
  // =========================

  beneficiaryName: string;
  beneficiaryAge: string;
  beneficiaryDateOfBirth: string;
  beneficiaryAddress: string;
  beneficiaryPhone: string;
  beneficiaryEmail: string;
  beneficiaryRelationship: string;
  beneficiaryAadharLastFour: string;

  // =========================
  // PAYER DETAILS
  // =========================

  payerType: "customer" | "another";
  payerName: string;
  payerAadhaarNumber: string;
  payerPANNumber: string;
  payerAmount: string;
  payerAddress: string;
  payerEmail: string;
  payerPhoneNumber: string;
  relationship: string;

  // =========================
  // PLAN DETAILS
  // =========================

  planName: string;
  planNameOther: string;
  planNumber: string;

  issueDate: string;
  validityDate: string;

  feesWithoutTax: string;
  tax: string;
  totalPayable: string;

  // =========================
  // PAYMENT DETAILS
  // =========================

  utr: string;
  paymentDate: string;
  paymentTime: string;
  additionalTransactions: {
    date: string;
    time: string;
    utr: string;
    paymentMode: string;
  }[];
  paymentMode: string;
  payee: string;

  // =========================
  // VERIFICATION / AGENT
  // =========================

  language: string;
  languageOther: string;
  agentName: string;

  callDate: string;
  callTime: string;

  verifierName: string;

  // =========================
  // ACCEPTANCE
  // =========================

  acceptanceDate: string;
  acceptanceTime: string;

  // =========================
  // DOCUMENT DELIVERY
  // =========================

  documentSent: string;
  sentDate: string;
  sentTime: string;
  typeOfSendingPlatform: string;

  // =========================
  // WITNESS DETAILS (Part B - physical execution only)
  // =========================

  witness1Name: string;
  witness1Address: string;
  witness1Mobile: string;
  witness1Date: string;

  witness2Name: string;
  witness2Address: string;
  witness2Mobile: string;
  witness2Date: string;

  // =========================
  // EXECUTION
  // =========================

  effectiveDate: string;

  executionDate: string;
  executionTime: string;

  currentDate: string;
}
