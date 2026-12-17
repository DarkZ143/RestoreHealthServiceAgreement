import type { ServiceAgreementData } from "@/app/types/service-agreement";

export interface BeneficiaryDetails {
  name: string;
  age: string;
  dateOfBirth: string;
  address: string;
  phone: string;
  email: string;
  relationship: string;
  aadharLastFour: string;
}

export function getBeneficiaryDetails(
  data: ServiceAgreementData,
): BeneficiaryDetails {
  if (
    data.agreementTemplateVersion === "V12" &&
    data.payerType === "another"
  ) {
    return {
      name: data.customerName,
      age: data.customerAge,
      dateOfBirth: data.customerDateOfBirth,
      address: data.fullAddressCustomer,
      phone: data.customerPhone,
      email: data.customerMail,
      relationship: data.beneficiaryRelationship,
      aadharLastFour: data.customerAadharLastFour,
    };
  }

  return {
    name: data.beneficiaryName,
    age: data.beneficiaryAge,
    dateOfBirth: data.beneficiaryDateOfBirth,
    address: data.beneficiaryAddress,
    phone: data.beneficiaryPhone,
    email: data.beneficiaryEmail,
    relationship: data.beneficiaryRelationship,
    aadharLastFour: data.beneficiaryAadharLastFour,
  };
}
