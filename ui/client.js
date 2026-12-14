export async function request(fail, event) {
  event("ui/client.js", "POST /order");
  const response = await fetch("/order", {
    method: "POST",
    headers: { "X-Demo": fail ? "duplicate" : "normal" },
  });
  if (!response.ok) throw Error("API indisponível");
  const stream = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  while (true) {
    const { done, value } = await stream.read();
    if (done) break;
    const lines = (buffer + value).split("\n");
    buffer = lines.pop();
    for (const line of lines) event(...JSON.parse(line));
  }
}
