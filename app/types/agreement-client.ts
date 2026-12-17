export interface AgreementClient {
  id: string;
  name: string;
  age: string;
  dateOfBirth: string;
  address: string;
  phone: string;
  email: string;
  agentName: string;
  utr: string;
  netPremium: string;
  gst: string;
  grossPremium: string;
  payerSearchName: string;
  payerSearchPhone: string;
  payerSearchEmail: string;
  payerRelationship: string;
  beneficiaryName: string;
  beneficiaryAge: string;
  beneficiaryDateOfBirth: string;
  beneficiaryAddress: string;
  beneficiaryPhone: string;
  beneficiaryEmail: string;
  beneficiaryRelationship: string;
}

export type AgreementClientLoadState = "loading" | "ready" | "unavailable";
