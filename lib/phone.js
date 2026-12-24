// Keeps only what can be a 10-digit Indian mobile number while typing.
// Pasted or autofilled "+91 98765 43210" / "098765 43210" lose their prefix.
export function mobileInput(value) {
  let d = String(value || "").replace(/\D/g, "").replace(/^0+/, "");
  if (d.length >= 12 && d.startsWith("91")) d = d.slice(2);
  return d.slice(0, 10);
}
