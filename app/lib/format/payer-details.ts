import { maskAadhaar } from "@/app/lib/format/indian-amount";
import type { ServiceAgreementData } from "@/app/types/service-agreement";

export interface PayerDetails {
  name: string;
  aadhaarNumber: string;
  panNumber: string;
  amount: string;
  address: string;
  email: string;
  phoneNumber: string;
  relationship: string;
}

/**
 * Resolve the values shared by the payer form, review, and V11 template.
 * Customer Aadhaar is only stored as its last four digits, so keep it masked
 * when the customer is selected as payer.
 */
export function getPayerDetails(data: ServiceAgreementData): PayerDetails {
  if (data.payerType === "another") {
    return {
      name: data.payerName,
      aadhaarNumber: data.payerAadhaarNumber,
      panNumber: data.payerPANNumber.trim().toUpperCase(),
      amount: data.payerAmount,
      address: data.payerAddress,
      email: data.payerEmail,
      phoneNumber: data.payerPhoneNumber,
      relationship: data.relationship,
    };
  }

  return {
    name: data.customerName,
    aadhaarNumber: maskAadhaar(data.customerAadharLastFour),
    panNumber: data.payerPANNumber.trim().toUpperCase(),
    amount: data.payerAmount || data.totalPayable,
    address: data.fullAddressCustomer,
    email: data.customerMail,
    phoneNumber: data.customerPhone,
    relationship: data.relationship.trim() || "Self",
  };
}
