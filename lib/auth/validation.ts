export type ActionState = { error?: string; success?: string };
export function stringField(form: FormData, name: string) {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
}
export function normalizedEmail(form: FormData) {
  return stringField(form,"email").trim().toLowerCase();
}
export function validEmail(email: string) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
export function validPassword(password: string) {
  return password.length >= 10 && password.length <= 128;
}
export function displayName(form: FormData) {
  return stringField(form,"display_name").trim();
}
export function validDisplayName(name: string) {
  return name.length >= 2 && name.length <= 80;
}
