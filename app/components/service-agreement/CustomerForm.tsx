"use client";

import { useState } from "react";

import FormField from "@/app/components/service-agreement/FormField";
import type { FieldErrors } from "@/app/components/service-agreement/FormField";
import type {
  AgreementClient,
  AgreementClientLoadState,
} from "@/app/types/agreement-client";
import type { ServiceAgreementData } from "@/app/types/service-agreement";
import { getPayerDetails } from "@/app/lib/format/payer-details";

interface CustomerFormProps {
  data: ServiceAgreementData;
  onChange: (field: keyof ServiceAgreementData, value: string) => void;
  errors: FieldErrors;
  clients: AgreementClient[];
  selectedClient: AgreementClient | null;
  selectedRecordType: "client" | "payer" | null;
  clientsLoadState: AgreementClientLoadState;
  clientLoadMessage: string;
  onSelectClient: (clientId: string) => void;
  onSelectPayer: (clientId: string) => void;
}

export default function CustomerForm({
  data,
  onChange,
  errors,
  clients,
  selectedClient,
  selectedRecordType,
  clientsLoadState,
  clientLoadMessage,
  onSelectClient,
  onSelectPayer,
}: CustomerFormProps) {
  const [searchText, setSearchText] = useState("");
  const [payerSearchText, setPayerSearchText] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isPayerSearchOpen, setIsPayerSearchOpen] = useState(false);
  const normalizedSearch = searchText.trim().toLocaleLowerCase();
  const normalizedPayerSearch = payerSearchText.trim().toLocaleLowerCase();
  const matchingClients = clients.filter((client) =>
    `${client.name} ${client.phone}`
      .toLocaleLowerCase()
      .includes(normalizedSearch),
  );
  const payerRecords = clients.filter((client) => client.payerSearchName);
  const matchingPayers = payerRecords.filter((client) =>
    `${client.payerSearchName} ${client.payerSearchPhone} ${client.payerSearchEmail}`
      .toLocaleLowerCase()
      .includes(normalizedPayerSearch),
  );
  const payerIsCustomer = data.payerType === "customer";
  const beneficiaryIsCustomer =
    data.agreementTemplateVersion === "V12" && data.payerType === "another";
  const payer = getPayerDetails(data);
  const payerTypeOptions =
    data.agreementTemplateVersion === "V12"
      ? [
          { value: "customer", label: "Payer is the Customer" },
          {
            value: "another",
            label: data.relationship.trim()
              ? `Payer is the ${data.relationship.trim()}`
              : "Payer is the [Relationship]",
          },
        ]
      : [
          { value: "customer", label: "Customer is the payer" },
          { value: "another", label: "Another person is the payer" },
        ];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
      <aside className="h-fit rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Search client</h3>
            <p className="mt-1 text-xs leading-5 text-slate-600">
              Search and select from all clients.
            </p>
          </div>
          <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-emerald-800 ring-1 ring-emerald-100">
            {clientsLoadState === "ready" ? clients.length : "—"}
          </span>
        </div>

        <label
          htmlFor="client-search"
          className="mb-2 block text-[13px] font-semibold text-slate-700"
        >
          Client name
        </label>
        <input
          id="client-search"
          type="search"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={isSearchOpen && matchingClients.length > 0}
          aria-controls="client-search-results"
          autoComplete="off"
          placeholder={
            clientsLoadState === "loading"
              ? "Loading clients..."
              : "Type a client name"
          }
          value={searchText}
          onFocus={() => setIsSearchOpen(true)}
          onBlur={() => window.setTimeout(() => setIsSearchOpen(false), 120)}
          onChange={(event) => {
            setSearchText(event.target.value);
            setIsSearchOpen(true);
          }}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
        />

        {selectedClient ? (
          <button
            type="button"
            onClick={() => {
              setSearchText("");
              setPayerSearchText("");
              setIsSearchOpen(true);
              onSelectClient("");
            }}
            className="mt-2 text-xs font-semibold text-emerald-800 underline underline-offset-2"
          >
            Clear selected client
          </button>
        ) : null}

        {isSearchOpen && clientsLoadState === "ready" ? (
          <div
            id="client-search-results"
            role="listbox"
            className="mt-2 max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-lg"
          >
            {matchingClients.length ? (
              matchingClients.map((client) => (
                <button
                  key={client.id}
                  type="button"
                  role="option"
                  aria-selected={selectedClient?.id === client.id}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    setSearchText(client.name);
                    setPayerSearchText("");
                    setIsSearchOpen(false);
                    onSelectClient(client.id);
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition hover:bg-emerald-50 focus:bg-emerald-50 focus:outline-none"
                >
                  <span className="min-w-0 truncate text-sm font-medium text-slate-900">
                    {client.name}
                  </span>
                  <span className="shrink-0 text-xs text-slate-500">
                    {client.phone || "No mobile number"}
                  </span>
                </button>
              ))
            ) : (
              <p className="px-3 py-3 text-sm text-slate-500">
                No matching clients.
              </p>
            )}
          </div>
        ) : null}

        <p
          aria-live="polite"
          className={`mt-3 text-xs leading-5 ${
            clientsLoadState === "unavailable" || clientLoadMessage
              ? "text-amber-800"
              : "text-slate-500"
          }`}
        >
          {clientsLoadState === "loading"
            ? "Connecting to the client list."
            : clientsLoadState === "unavailable"
              ? clientLoadMessage || "Connect Firestore to load client records."
              : selectedClient
                ? clientLoadMessage ||
                  (selectedRecordType === "payer"
                    ? data.payerType === "customer"
                      ? "The selected payer is the Customer. The linked client is the Beneficiary. Payer age, date of birth, and address are not copied from the linked client, so enter or verify them."
                      : "The linked client is the Customer and Beneficiary. The selected payor is separate. Verify the payer name, relationship, Aadhaar, PAN, and contact details."
                    : "Customer details, UTR, and premium amounts are filled from Firestore where available. You can edit any field.")
                : clients.length === 0
                  ? "No clients were found."
                  : "All client records are available. Search by name or mobile number."}
        </p>

        <div className="mt-5 border-t border-emerald-100 pt-5">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Search payer</h3>
              <p className="mt-1 text-xs leading-5 text-slate-600">
                Select a payer to use V12. The linked client record is shown as the beneficiary.
              </p>
            </div>
            <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-emerald-800 ring-1 ring-emerald-100">
              {clientsLoadState === "ready" ? payerRecords.length : "—"}
            </span>
          </div>

          <label
            htmlFor="payer-search"
            className="mb-2 block text-[13px] font-semibold text-slate-700"
          >
            Payer name
          </label>
          <input
            id="payer-search"
            type="search"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={isPayerSearchOpen && matchingPayers.length > 0}
            aria-controls="payer-search-results"
            autoComplete="off"
            placeholder={
              clientsLoadState === "loading"
                ? "Loading payers..."
                : "Type a payer name, mobile number, or email"
            }
            value={payerSearchText}
            onFocus={() => setIsPayerSearchOpen(true)}
            onBlur={() => window.setTimeout(() => setIsPayerSearchOpen(false), 120)}
            onChange={(event) => {
              setPayerSearchText(event.target.value);
              setIsPayerSearchOpen(true);
            }}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
          />

          {isPayerSearchOpen && clientsLoadState === "ready" ? (
            <div
              id="payer-search-results"
              role="listbox"
              className="mt-2 max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-lg"
            >
              {matchingPayers.length ? (
                matchingPayers.map((client) => (
                  <button
                    key={client.id}
                    type="button"
                    role="option"
                    aria-selected={
                      selectedRecordType === "payer" &&
                      selectedClient?.id === client.id
                    }
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      setPayerSearchText(client.payerSearchName);
                      setSearchText("");
                      setIsPayerSearchOpen(false);
                      onSelectPayer(client.id);
                    }}
                    className="flex w-full flex-col gap-1 rounded-lg px-3 py-2.5 text-left transition hover:bg-emerald-50 focus:bg-emerald-50 focus:outline-none"
                  >
                    <span className="flex w-full items-center justify-between gap-3">
                      <span className="min-w-0 truncate text-sm font-medium text-slate-900">
                        {client.payerSearchName}
                      </span>
                      <span className="shrink-0 text-xs text-slate-500">
                        {client.payerSearchPhone || "No mobile number"}
                      </span>
                    </span>
                    <span className="text-xs text-slate-500">
                      Beneficiary: {client.name}
                      {client.beneficiaryRelationship
                        ? " · " + client.beneficiaryRelationship
                        : ""}
                    </span>
                  </button>
                ))
              ) : (
                <p className="px-3 py-3 text-sm text-slate-500">
                  No matching payers.
                </p>
              )}
            </div>
          ) : null}
        </div>
      </aside>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <FormField
          field="agreementNumber"
          label="Agreement Number"
          value={data.agreementNumber}
          error={errors.agreementNumber}
          onChange={onChange}
          placeholder="Enter agreement number"
        />

        <FormField
          field="customerName"
          label={
            data.agreementTemplateVersion === "V12"
              ? "Customer Name (Payer)"
              : "Customer Name"
          }
          value={data.customerName}
          error={errors.customerName}
          onChange={onChange}
          placeholder="Enter customer name"
        />

        <FormField
          field="customerAge"
          label="Customer Age"
          value={data.customerAge}
          error={errors.customerAge}
          onChange={onChange}
          type="number"
          min="18"
          max="150"
          step="1"
          placeholder="Enter customer age"
        />

        <FormField
          field="customerDateOfBirth"
          label="Date of Birth"
          value={data.customerDateOfBirth}
          error={errors.customerDateOfBirth}
          onChange={onChange}
          type="date"
        />

        <FormField
          field="customerAadharLastFour"
          label="Aadhaar Last 4 Digits"
          value={data.customerAadharLastFour}
          error={errors.customerAadharLastFour}
          onChange={onChange}
          inputMode="numeric"
          maxLength={4}
          digitsOnly
          placeholder="XXXX"
        />

        <FormField
          field="customerPhone"
          label="Mobile Number"
          value={data.customerPhone}
          error={errors.customerPhone}
          onChange={onChange}
          type="tel"
          inputMode="numeric"
          maxLength={10}
          digitsOnly
          placeholder="Enter 10-digit mobile number"
        />

        <FormField
          field="customerMail"
          label="Email Address"
          value={data.customerMail}
          error={errors.customerMail}
          onChange={onChange}
          type="email"
          placeholder="customer@example.com"
          hint={
            selectedClient?.email
              ? "Loaded from the selected Firestore client; you can edit it."
              : undefined
          }
        />

        <FormField
          field="customerPlace"
          label="Customer Place"
          value={data.customerPlace}
          error={errors.customerPlace}
          onChange={onChange}
          placeholder="Enter place"
        />

        <FormField
          field="customerDate"
          label="Invoice Date / Customer Date"
          value={data.customerDate}
          error={errors.customerDate}
          onChange={onChange}
          type="date"
          hint="This invoice date is also used for Effective, Execution, and Current Document dates, and fills Document Sent Date by default."
        />

        <FormField
          field="fullAddressCustomer"
          label="Full Residential Address"
          value={data.fullAddressCustomer}
          error={errors.fullAddressCustomer}
          onChange={onChange}
          control="textarea"
          rows={3}
          placeholder="Enter complete residential address"
          wrapperClassName="md:col-span-2"
        />

        {data.agreementTemplateVersion === "V12" ? (
          <section className="md:col-span-2 rounded-2xl border border-sky-200 bg-sky-50/60 p-5">
            <div className="mb-5">
              <h3 className="text-sm font-bold text-slate-900">
                Beneficiary details
              </h3>
              <p className="mt-1 text-xs leading-5 text-slate-600">
                {beneficiaryIsCustomer
                  ? "The linked client is the Customer and Beneficiary. The Customer fields above hold the beneficiary details."
                  : "The payer is the Customer in V12. These details identify the person receiving the service."}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {!beneficiaryIsCustomer ? (
                <FormField
                  field="beneficiaryName"
                  label="Beneficiary Name"
                  value={data.beneficiaryName}
                  error={errors.beneficiaryName}
                  onChange={onChange}
                  placeholder="Enter beneficiary name"
                />
              ) : null}
              <FormField
                field="beneficiaryRelationship"
                label={
                  beneficiaryIsCustomer
                    ? "Beneficiary Relationship to Payer"
                    : "Beneficiary Relationship to Customer"
                }
                value={data.beneficiaryRelationship}
                error={errors.beneficiaryRelationship}
                onChange={onChange}
                placeholder="For example, Daughter"
                hint={
                  beneficiaryIsCustomer
                    ? "This is the Customer/Beneficiary’s relationship to the separate payer."
                    : "This is the beneficiary’s relationship to the payer/customer."
                }
              />
              {!beneficiaryIsCustomer ? (
                <>
                  <FormField
                    field="beneficiaryAadharLastFour"
                    label="Beneficiary Aadhaar Last 4 Digits"
                    value={data.beneficiaryAadharLastFour}
                    error={errors.beneficiaryAadharLastFour}
                    onChange={onChange}
                    inputMode="numeric"
                    maxLength={4}
                    digitsOnly
                    placeholder="1234"
                    hint="Enter only the last four digits. The agreement will mask the earlier digits."
                  />
                  <FormField
                    field="beneficiaryAge"
                    label="Beneficiary Age"
                    value={data.beneficiaryAge}
                    error={errors.beneficiaryAge}
                    onChange={onChange}
                    type="number"
                    min="0"
                    max="150"
                    step="1"
                    placeholder="Enter beneficiary age"
                  />
                  <FormField
                    field="beneficiaryDateOfBirth"
                    label="Beneficiary Date of Birth"
                    value={data.beneficiaryDateOfBirth}
                    error={errors.beneficiaryDateOfBirth}
                    onChange={onChange}
                    type="date"
                  />
                  <FormField
                    field="beneficiaryPhone"
                    label="Beneficiary Mobile Number"
                    value={data.beneficiaryPhone}
                    error={errors.beneficiaryPhone}
                    onChange={onChange}
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    digitsOnly
                    placeholder="Enter 10-digit mobile number"
                  />
                  <FormField
                    field="beneficiaryEmail"
                    label="Beneficiary Email Address"
                    value={data.beneficiaryEmail}
                    error={errors.beneficiaryEmail}
                    onChange={onChange}
                    type="email"
                    placeholder="beneficiary@example.com"
                  />
                  <FormField
                    field="beneficiaryAddress"
                    label="Beneficiary Address"
                    value={data.beneficiaryAddress}
                    error={errors.beneficiaryAddress}
                    onChange={onChange}
                    control="textarea"
                    rows={3}
                    placeholder="Enter beneficiary address"
                    wrapperClassName="md:col-span-2"
                  />
                </>
              ) : null}
            </div>
          </section>
        ) : null}

        <section className="md:col-span-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
          <div className="mb-5">
            <h3 className="text-sm font-bold text-slate-900">Payer details</h3>
            <p className="mt-1 text-xs leading-5 text-slate-600">
              {data.agreementTemplateVersion === "V12"
                ? payerIsCustomer
                  ? "The selected payer is the Customer. The linked client is listed separately as the beneficiary."
                  : "The linked client is the Customer and Beneficiary. The selected payer is a separate person."
                : "Choose who paid. Customer details are used automatically when the customer is the payer."}
            </p>
          </div>

          <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {payerTypeOptions.map((option) => (
              <label
                key={option.value}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border bg-white px-4 py-3 text-sm font-semibold transition ${
                  data.payerType === option.value
                    ? "border-emerald-500 ring-2 ring-emerald-100"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <input
                  type="radio"
                  name="payerType"
                  value={option.value}
                  checked={data.payerType === option.value}
                  onChange={() => onChange("payerType", option.value)}
                  className="h-4 w-4 accent-emerald-700"
                />
                {option.label}
              </label>
            ))}
          </div>

          {errors.payerType ? (
            <p className="-mt-3 mb-4 text-xs font-medium text-rose-700">
              {errors.payerType}
            </p>
          ) : null}

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <FormField
              field={payerIsCustomer ? "customerName" : "payerName"}
              label="Payer Name"
              value={payer.name}
              error={payerIsCustomer ? errors.customerName : errors.payerName}
              onChange={onChange}
              placeholder="Enter payer name"
            />

            <FormField
              field={payerIsCustomer ? "customerAadharLastFour" : "payerAadhaarNumber"}
              label={
                payerIsCustomer
                  ? "Payer Aadhaar Last 4 Digits"
                  : "Payer Aadhaar Number"
              }
              value={
                payerIsCustomer
                  ? data.customerAadharLastFour
                  : payer.aadhaarNumber
              }
              error={
                payerIsCustomer
                  ? errors.customerAadharLastFour
                  : errors.payerAadhaarNumber
              }
              onChange={onChange}
              inputMode="numeric"
              maxLength={payerIsCustomer ? 4 : 12}
              digitsOnly
              placeholder={
                payerIsCustomer
                  ? "Enter last 4 digits"
                  : "Enter 12-digit Aadhaar number"
              }
              hint={
                payerIsCustomer
                  ? "Only the last four digits are needed. Earlier digits stay masked in the agreement."
                  : undefined
              }
            />

            <FormField
              field="payerPANNumber"
              label="Payer PAN Number"
              value={payer.panNumber}
              error={errors.payerPANNumber}
              onChange={onChange}
              maxLength={10}
              placeholder="ABCDE1234F"
              hint={
                payerIsCustomer
                  ? "Enter or correct the payer's PAN if available."
                  : undefined
              }
            />

            <FormField
              field="payerAmount"
              label="Amount Paid by Payer"
              value={payer.amount}
              error={errors.payerAmount}
              onChange={onChange}
              type="number"
              min="0"
              step="0.01"
              prefix="₹"
              placeholder="Enter amount"
            />

            <FormField
              field={payerIsCustomer ? "fullAddressCustomer" : "payerAddress"}
              label="Payer Address"
              value={payer.address}
              error={payerIsCustomer ? errors.fullAddressCustomer : errors.payerAddress}
              onChange={onChange}
              control="textarea"
              rows={3}
              placeholder="Enter payer address"
              wrapperClassName="md:col-span-2"
            />

            <FormField
              field={payerIsCustomer ? "customerMail" : "payerEmail"}
              label="Payer Email Address"
              value={payer.email}
              error={payerIsCustomer ? errors.customerMail : errors.payerEmail}
              onChange={onChange}
              type="email"
              placeholder="payer@example.com"
            />

            <FormField
              field={payerIsCustomer ? "customerPhone" : "payerPhoneNumber"}
              label="Payer Phone Number"
              value={payer.phoneNumber}
              error={payerIsCustomer ? errors.customerPhone : errors.payerPhoneNumber}
              onChange={onChange}
              type="tel"
              inputMode="numeric"
              maxLength={10}
              digitsOnly
              placeholder="Enter 10-digit mobile number"
            />

            {data.agreementTemplateVersion !== "V12" ||
            data.payerType === "another" ? (
              <FormField
                field="relationship"
                label={
                  data.agreementTemplateVersion === "V12"
                    ? "Payer Relationship to Customer"
                    : "Relationship to Customer"
                }
                value={data.relationship || payer.relationship}
                error={errors.relationship}
                onChange={onChange}
                placeholder="e.g. Father, Mother, Spouse"
                hint={
                  data.agreementTemplateVersion === "V12"
                    ? "Verify the payer’s relationship to the Customer. It also labels the second payer option."
                    : undefined
                }
                wrapperClassName="md:col-span-2"
              />
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
