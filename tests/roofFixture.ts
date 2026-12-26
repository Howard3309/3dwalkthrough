import { readFileSync } from "node:fs";
import { GLTFLoader, MeshoptDecoder } from "three-stdlib";
import { terraceAsset } from "@/architecture/podium";

export async function roofFixture() {
  const bytes = new Uint8Array(readFileSync("public" + terraceAsset));
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder());
  return (await loader.parseAsync(bytes.buffer, "")).scene;
}
