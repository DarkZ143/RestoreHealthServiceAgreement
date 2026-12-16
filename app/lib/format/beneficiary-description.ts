export function formatBeneficiaryDescription(
  name: string,
  relationship: string,
): string {
  const cleanName = name.trim();
  const cleanRelationship = relationship.trim();

  if (!cleanName) return "";
  if (cleanRelationship.toLocaleLowerCase() === "self") {
    return `myself (${cleanName})`;
  }
  if (!cleanRelationship) return cleanName;

  return `my ${cleanRelationship} ${cleanName}`;
}
