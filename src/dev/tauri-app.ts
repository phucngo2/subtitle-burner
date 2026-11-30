import packageInfo from "../../package.json";

export async function getVersion() {
  return packageInfo.version;
}
