import type PizZip from "pizzip";

const EMPTY_BOX = String.fromCodePoint(0x2610);
const CHECKED_BOX = String.fromCodePoint(0x2612);
const BOX_MARKS = new RegExp(`[${EMPTY_BOX}${CHECKED_BOX}]`);
const CHECKBOX_STATE = /<w14:checked w14:val="[01]"\s*\/>/;
const PARAGRAPHS = /<w:p\b[^>]*>[\s\S]*?<\/w:p>/g;

function setCheckboxForParagraph(
  xml: string,
  label: string,
  isChecked: boolean,
): string {
  let matchingParagraphs = 0;

  const updatedXml = xml.replace(PARAGRAPHS, (paragraph) => {
    if (!paragraph.includes(label)) {
      return paragraph;
    }

    matchingParagraphs += 1;

    if (!BOX_MARKS.test(paragraph) || !CHECKBOX_STATE.test(paragraph)) {
      throw new Error(
        `Payer declaration checkbox state was not found for "${label}".`,
      );
    }

    const checkboxValue = isChecked ? "1" : "0";
    const updatedParagraph = paragraph.replace(
      CHECKBOX_STATE,
      `<w14:checked w14:val="${checkboxValue}"/>`,
    );

    return updatedParagraph.replace(
      BOX_MARKS,
      isChecked ? CHECKED_BOX : EMPTY_BOX,
    );
  });

  if (matchingParagraphs !== 1) {
    throw new Error(
      `Expected one payer declaration paragraph for "${label}", found ${matchingParagraphs}.`,
    );
  }

  return updatedXml;
}

/** Tick the selected payer option in the V11 template's static checkboxes. */
export function setPayerDeclarationCheckboxes(
  zip: PizZip,
  payerIsCustomer: boolean,
): void {
  const documentFile = zip.file("word/document.xml");

  if (!documentFile) {
    throw new Error("The V11 DOCX template is missing word/document.xml.");
  }

  const customerLabel = "the Customer; or";
  const familyMemberLabel = "a family member. If this option is selected";
  const customerBoxXml = setCheckboxForParagraph(
    documentFile.asText(),
    customerLabel,
    payerIsCustomer,
  );
  const updatedXml = setCheckboxForParagraph(
    customerBoxXml,
    familyMemberLabel,
    !payerIsCustomer,
  );

  zip.file("word/document.xml", updatedXml);
}
