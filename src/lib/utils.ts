const KEY = "edupulse_voter_key";

export function getVoterKey(): string {
  let key = localStorage.getItem(KEY);
  if (!key) {
    key = crypto.randomUUID();
    localStorage.setItem(KEY, key);
  }
  return key;
}

export function getDisplayName(): string {
  return localStorage.getItem("edupulse_display_name") || "";
}

export function setDisplayName(name: string) {
  localStorage.setItem("edupulse_display_name", name);
}
