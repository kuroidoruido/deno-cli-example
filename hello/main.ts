import figlet from "figlet";

export async function hello([who = "Deno"]: string[]): Promise<string> {
  return await figlet(`Hello ${who}!`, { font: "Standard" });
}

if (import.meta.main) {
  console.log(await hello(Deno.args));
}
